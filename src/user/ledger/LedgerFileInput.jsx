import { useEffect, useState } from "react";
import { apiClient } from "../../common/apiClient.js";
import "./LedgerSectionCommon.css";
import { resolveSalesBusinessId } from "./salesInputApi.js";

const EMPTY_MAPPED_DATA = [];

const MAPPING_GRID_COLUMNS =
  "128px " +   // 주문일시 + 환불 버튼
  "150px " +   // 원본상품
  "118px " +   // 카테고리
  "minmax(100px, 1fr) " + // 상품명
  "55px " +    // 수량
  "88px " +    // 금액
  "88px";      // 상태

const MAPPING_GRID_MIN_WIDTH = "820px";
const MAPPING_GRID_GAP = "5px";
const MAPPING_GRID_PADDING = "7px 6px";

const formatWon = (value) => `${Number(value || 0).toLocaleString()}원`;

const readResponseText = async (response) => {
  try {
    return (await response?.text()) || "";
  } catch {
    return "";
  }
};

const getInitialRows = (initialMappedData, parsedSalesData) => {
  if (Array.isArray(initialMappedData) && initialMappedData.length > 0) {
    return initialMappedData;
  }
  if (Array.isArray(parsedSalesData)) {
    return parsedSalesData;
  }
  return [];
};

const isOptionRow = (item) =>
  Boolean(item?.isOption ?? item?.option);

const getDisplayOriginalText = (item) => {
  const originalText = String(item?.originalText || "");
  if (!isOptionRow(item)) {
    return originalText;
  }
  return originalText.replace(/^\s*↳\s*\[추가\]\s*/, "");
};

const toDateTimeLocalValue = (value) => {
  if (!value) return "";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return String(value).slice(0, 16);
  }

  const parts = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(date);

  const values = Object.fromEntries(
    parts.map((part) => [part.type, part.value]),
  );

  return `${values.year}-${values.month}-${values.day}T${values.hour}:${values.minute}`;
};

const formatOrderDateTime = (value) => {
  if (!value) return "-";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return String(value).replace("T", " ").slice(0, 16);
  }

  return new Intl.DateTimeFormat("ko-KR", {
    timeZone: "Asia/Seoul",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
};

const formatCompactOrderDateTime = (value) => {
  if (!value) return { date: "-", time: "" };

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    const normalized = String(value).replace("T", " ");
    return {
      date: normalized.slice(5, 10).replace("-", "."),
      time: normalized.slice(11, 16),
    };
  }

  const parts = new Intl.DateTimeFormat("ko-KR", {
    timeZone: "Asia/Seoul",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(date);

  const values = Object.fromEntries(
    parts.map((part) => [part.type, part.value]),
  );

  return {
    date: `${values.month}.${values.day}`,
    time: `${values.hour}:${values.minute}`,
  };
};

export default function SalesMappingReviewScreen({
  ctx,
  uploadedFile: uploadedFileProp,
  initialMappedData = EMPTY_MAPPED_DATA,
  onSaveToLedger,
}) {
  const {
    go,
    showMessage,
    uploadedFile: contextUploadedFile,
    parsedSalesData,
  } = ctx;
  const uploadedFile = uploadedFileProp || contextUploadedFile;
  const businessId = resolveSalesBusinessId(ctx);

  const [isAnalyzing, setIsAnalyzing] = useState(true);
  const [mappedData, setMappedData] = useState(() =>
    getInitialRows(initialMappedData, parsedSalesData),
  );
  const [saving, setSaving] = useState(false);

  const [productCategories, setProductCategories] = useState([]);
const [registeredProducts, setRegisteredProducts] = useState([]);
const [productIngredients, setProductIngredients] = useState([]);

const [registering, setRegistering] = useState(false);
const [creatingIngredient, setCreatingIngredient] = useState(false);
const [ingredientUsageEditor, setIngredientUsageEditor] = useState(null);
const [ingredientRegisterForm, setIngredientRegisterForm] = useState({
  ingredientName: "",
  totalPrice: 0,
  quantity: 1,
  unit: "",
});

const [productRegisterForm, setProductRegisterForm] = useState({
  sourceRowId: null,
  productName: "",
  categoryId: "",
  price: 0,
  costPrice: 0,
  ingredientIds: [],
  ingredientUsages: {},
  saleStatus: "ON_SALE",
});

const unwrapList = (response) => {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.result)) return response.result;
  if (Array.isArray(response?.content)) return response.content;
  return [];
};

const getCategoryId = (category) =>
  category?.id ?? category?.categoryId ?? null;

const getCategoryName = (category) =>
  category?.categoryName ?? category?.name ?? "";

const getRegisteredProductName = (product) =>
  product?.productName ?? product?.name ?? "";

const getIngredientId = (ingredient) =>
  ingredient?.id ?? ingredient?.ingredientId ?? null;

const getIngredientName = (ingredient) =>
  ingredient?.ingredientName ?? ingredient?.name ?? "";

const getIngredientBaseUnit = (ingredient) => {
  if (ingredient?.baseUnit) return ingredient.baseUnit;
  const unit = String(ingredient?.unit || "").toLowerCase();
  if (unit === "kg") return "g";
  if (unit === "l") return "ml";
  return ingredient?.unit || "개";
};

const toBaseQuantity = (quantity, unit) => {
  const value = Math.max(0, Number(quantity) || 0);
  const normalizedUnit = String(unit || "").toLowerCase();
  return normalizedUnit === "kg" || normalizedUnit === "l"
    ? value * 1000
    : value;
};

const calculateRecipeCost = (ingredientIds, ingredientUsages, ingredients) =>
  Math.round(
    ingredients
      .filter((ingredient) => ingredientIds.some(
        (id) => String(id) === String(getIngredientId(ingredient)),
      ))
      .reduce((sum, ingredient) => {
        const ingredientId = getIngredientId(ingredient);
        const usage = ingredientUsages[String(ingredientId)] || {};
        const baseQuantity = toBaseQuantity(usage.quantity, usage.unit);
        return sum + baseQuantity * Number(ingredient.unitPrice || 0);
      }, 0),
  );

useEffect(() => {
  if (!businessId) {
    const timer = window.setTimeout(() => {
      setProductCategories([]);
      setRegisteredProducts([]);
      setProductIngredients([]);
    }, 0);
    return () => window.clearTimeout(timer);
  }

  const fetchProductReferenceData = async () => {
    try {
      const [categoryResponse, productResponse, ingredientResponse] = await Promise.all([
        apiClient.get(`/product/categories?businessId=${businessId}`),
        apiClient.get(`/product?businessId=${businessId}`),
        apiClient.get(`/product/ingredients?businessId=${businessId}`),
      ]);

      setProductCategories(unwrapList(categoryResponse));
      setRegisteredProducts(unwrapList(productResponse));
      setProductIngredients(unwrapList(ingredientResponse));
    } catch (error) {
      console.error("상품 기준정보 조회 실패", error);
      showMessage?.("상품과 카테고리 정보를 불러오지 못했습니다.");
    }
  };

  fetchProductReferenceData();
}, [businessId, showMessage]);

  useEffect(() => {
    const timerId = window.setTimeout(() => {
      setMappedData(getInitialRows(initialMappedData, parsedSalesData));
      setIsAnalyzing(false);
    }, 0);

    return () => window.clearTimeout(timerId);
  }, [initialMappedData, parsedSalesData]);

  const getRegisteredProductCategoryName = (product) =>
    product?.categoryName ??
    product?.productCategoryName ??
    product?.category ??
    "";

  const getProductsByCategory = (categoryName) =>
    registeredProducts.filter(
      (product) =>
        !categoryName ||
        getRegisteredProductCategoryName(product) === categoryName,
    );

  const handleCategoryChange = (id, newCategory) => {
    setMappedData((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;

        const currentProduct = registeredProducts.find(
          (product) =>
            getRegisteredProductName(product) === item.mappedProduct,
        );

        const productStillMatches =
          currentProduct &&
          getRegisteredProductCategoryName(currentProduct) === newCategory;

        return {
          ...item,
          mappedCategory: newCategory,
          mappedProduct: productStillMatches ? item.mappedProduct : "",
          status: productStillMatches ? "success" : "warning",
        };
      }),
    );

    setProductRegisterForm((prev) =>
      prev.sourceRowId === id
        ? {
            ...prev,
            categoryId:
              productCategories.find(
                (category) => getCategoryName(category) === newCategory,
              )?.id ?? "",
          }
        : prev,
    );
  };

  const handleProductChange = (id, newProductName) => {
    const matchedProduct = registeredProducts.find(
      (product) =>
        getRegisteredProductName(product) === newProductName,
    );

    setMappedData((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;

        const nextQty = Math.max(1, Number(item.qty) || 1);
        const originalAmount = Math.max(0, Number(item.amount) || 0);
        const nextUnitPrice = Math.max(
          0,
          Number(item.unitPrice) || Math.round(originalAmount / nextQty),
        );

        return {
          ...item,
          mappedProduct: newProductName,
          mappedCategory: matchedProduct
            ? getRegisteredProductCategoryName(matchedProduct)
            : item.mappedCategory,
          unitPrice: nextUnitPrice,
          amount: originalAmount,
          status: matchedProduct ? "success" : "warning",
        };
      }),
    );
  };

  const handleQuantityChange = (id, nextValue) => {
    const nextQty = Math.max(1, Number(nextValue) || 1);

    setMappedData((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;

        const matchedProduct = registeredProducts.find(
          (product) =>
            getRegisteredProductName(product) === item.mappedProduct,
        );

        const amount = Math.max(0, Number(item.amount) || 0);
        const unitPrice = Math.max(0, Math.round(amount / nextQty));

        return {
          ...item,
          qty: nextQty,
          unitPrice,
          amount,
        };
      }),
    );
  };

  const handleRefundToggle = (id) => {
    setMappedData((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;

        return {
          ...item,
          canceledAt: item.canceledAt ? null : new Date().toISOString(),
        };
      }),
    );
  };

  const handleConfirmSave = async () => {
    if (!businessId) {
      showMessage?.("사업장을 먼저 선택해주세요.");
      return;
    }
    if (mappedData.length === 0) {
      showMessage?.("저장할 정산 데이터가 없습니다.");
      return;
    }

    const unresolvedItems = mappedData.filter(
  (item) => item.status !== "success" && !isOptionRow(item),
);

if (unresolvedItems.length > 0) {
  showMessage?.(
    `미등록 상품 ${unresolvedItems.length}건이 남아 있습니다. 상품을 등록하거나 등록된 상품명으로 변경해주세요.`,
  );
  return;
}

    try {
      setSaving(true);

      if (typeof onSaveToLedger === "function") {
        await onSaveToLedger(mappedData);
      } else {
        await apiClient.post("confirm", {
          searchParams: { businessId },
          json: mappedData,
        });
      }

      ctx.setParsedSalesData?.([]);
      ctx.setUploadedFile?.(null);
      showMessage?.("검토 완료된 매출 데이터가 장부에 저장되었습니다.");
      go?.("ledger-sales");
    } catch (error) {
      console.error("장부 저장 실패", error);
      const serverMessage = await readResponseText(error?.response);
      showMessage?.(
        serverMessage?.trim() ||
          error?.message ||
          "장부 저장에 실패하였습니다.",
      );
    } finally {
      setSaving(false);
    }
  };

  const totalItemsCount = mappedData.length;
  const totalAmount = mappedData.reduce(
    (sum, item) => sum + Number(item.amount || 0),
    0,
  );
  const successCount = mappedData.filter(
    (item) => item.status === "success",
  ).length;
  const matchRate =
    totalItemsCount > 0
      ? ((successCount / totalItemsCount) * 100).toFixed(1)
      : 0;

  if (isAnalyzing) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "70vh",
          padding: "20px",
        }}
      >
        <div
          className="card"
          style={{
            maxWidth: "480px",
            width: "100%",
            textAlign: "center",
            padding: "40px 30px",
            boxShadow: "0 8px 24px rgba(0,0,0,0.06)",
            borderRadius: "16px",
            backgroundColor: "#ffffff",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              marginBottom: "24px",
            }}
          >
            <div
              style={{
                width: "50px",
                height: "50px",
                border: "4px solid #f3ece4",
                borderTop: "4px solid #8c7355",
                borderRadius: "50%",
                animation: "spin 1s linear infinite",
              }}
            />
          </div>
          <style>{`
            @keyframes spin {
              0% { transform: rotate(0deg); }
              100% { transform: rotate(360deg); }
            }
          `}</style>

          <h3
            style={{
              fontSize: "20px",
              fontWeight: "700",
              color: "#4a3b2c",
              marginBottom: "12px",
            }}
          >
            AI가 명세서 파일을 분석하고 있습니다
          </h3>
          <p
            style={{
              fontSize: "14px",
              backgroundColor: "#fbf9f6",
              padding: "10px 15px",
              borderRadius: "8px",
              display: "inline-block",
              color: "#7a6650",
              fontWeight: "600",
              marginBottom: "16px",
            }}
          >
            📄 {uploadedFile?.name || "업로드된 명세서 파일"}
          </p>
          <p
            style={{
              fontSize: "14px",
              color: "#8a8073",
              lineHeight: "1.5",
              margin: 0,
            }}
          >
            텍스트 추출 및 내부 표준 데이터 카테고리 맵을
            <br />
            정밀하게 대조하는 중입니다. 잠시만 기다려주세요.
          </p>
        </div>
      </div>
    );
  }


  // 미등록 상품 존재여부 계산
  const unregisteredItems = mappedData.filter(
  (item) => item.status !== "success" && !isOptionRow(item),
);

const uniqueUnregisteredItems = Array.from(
  new Map(
    unregisteredItems.map((item) => [
      String(item.mappedProduct || item.originalText || "")
        .trim()
        .toLowerCase(),
      item,
    ]),
  ).values(),
);

  // 미등록 상품 등록을 위한 섹션 함수
  const openProductRegisterSection = (item) => {
  const selectedCategory = productCategories.find(
    (category) =>
      getCategoryName(category) === item.mappedCategory,
  );

  setProductRegisterForm({
    sourceRowId: item.id,
    productName:
      item.mappedProduct || item.originalText || "",
    categoryId:
      getCategoryId(selectedCategory) ||
      getCategoryId(productCategories[0]) ||
      "",
    price: 0,
    costPrice: 0,
    ingredientIds: [],
    ingredientUsages: {},
    saleStatus: "ON_SALE",
  });
};

const toggleRegisterIngredient = (ingredient) => {
  const ingredientId = getIngredientId(ingredient);
  if (ingredientId == null) return;
  const savedUsage = productRegisterForm.ingredientUsages[String(ingredientId)];
  setIngredientUsageEditor({
    ingredientId,
    ingredientName: getIngredientName(ingredient),
    quantity: savedUsage?.quantity ?? 1,
    unit: savedUsage?.unit || getIngredientBaseUnit(ingredient),
  });
};

const saveIngredientUsage = () => {
  if (!ingredientUsageEditor) return;
  if (Number(ingredientUsageEditor.quantity) <= 0 || !ingredientUsageEditor.unit) {
    showMessage?.("상품 1개당 재료 사용량과 단위를 입력해주세요.");
    return;
  }
  setProductRegisterForm((prev) => {
    const ingredientId = ingredientUsageEditor.ingredientId;
    const ingredientIds = prev.ingredientIds.some(
      (id) => String(id) === String(ingredientId),
    )
      ? prev.ingredientIds
      : [...prev.ingredientIds, ingredientId];
    const ingredientUsages = {
      ...prev.ingredientUsages,
      [String(ingredientId)]: {
        quantity: Number(ingredientUsageEditor.quantity),
        unit: ingredientUsageEditor.unit,
      },
    };
    return {
      ...prev,
      ingredientIds,
      ingredientUsages,
      costPrice: calculateRecipeCost(
        ingredientIds,
        ingredientUsages,
        productIngredients,
      ),
    };
  });
  setIngredientUsageEditor(null);
};

const removeRecipeIngredient = (ingredientId) => {
  setProductRegisterForm((prev) => {
    const ingredientIds = prev.ingredientIds.filter(
      (id) => String(id) !== String(ingredientId),
    );
    const ingredientUsages = { ...prev.ingredientUsages };
    delete ingredientUsages[String(ingredientId)];
    return {
      ...prev,
      ingredientIds,
      ingredientUsages,
      costPrice: calculateRecipeCost(
        ingredientIds,
        ingredientUsages,
        productIngredients,
      ),
    };
  });
  setIngredientUsageEditor((current) =>
    String(current?.ingredientId) === String(ingredientId) ? null : current,
  );
};

const handleRegisterProduct = async () => {
  const productName = productRegisterForm.productName.trim();

  if (!productName) {
    showMessage?.("상품명을 입력해주세요.");
    return;
  }

  if (!productRegisterForm.categoryId) {
    showMessage?.("카테고리를 선택해주세요.");
    return;
  }

  if (Number(productRegisterForm.price) <= 0) {
    showMessage?.("상품 판매가는 1원 이상 입력해주세요.");
    return;
  }

  if (productRegisterForm.ingredientIds.length === 0) {
    showMessage?.("상품에 사용할 재료를 하나 이상 선택해주세요.");
    return;
  }

  const invalidUsage = productRegisterForm.ingredientIds.some((id) => {
    const usage = productRegisterForm.ingredientUsages[String(id)];
    return !usage || Number(usage.quantity) <= 0 || !usage.unit;
  });
  if (invalidUsage) {
    showMessage?.("선택한 재료의 상품 1개당 사용량과 단위를 입력해주세요.");
    return;
  }

  const duplicateProduct = registeredProducts.some(
    (product) =>
      getRegisteredProductName(product).trim().toLowerCase() ===
      productName.toLowerCase(),
  );

  if (duplicateProduct) {
    showMessage?.("이미 등록된 상품명입니다.");
    return;
  }

  const selectedCategory = productCategories.find(
    (category) =>
      String(getCategoryId(category)) ===
      String(productRegisterForm.categoryId),
  );

  const payload = {
    businessId,
    categoryId: Number(productRegisterForm.categoryId),
    productName,
    price: Number(productRegisterForm.price) || 0,
    cost: Number(productRegisterForm.costPrice) || 0,
    saleStatus: productRegisterForm.saleStatus,
    ingredient: productIngredients
      .filter((item) => productRegisterForm.ingredientIds.some(
        (id) => String(id) === String(getIngredientId(item)),
      ))
      .map((item) => ({
        ...productRegisterForm.ingredientUsages[String(getIngredientId(item))],
        ingredientId: getIngredientId(item),
        ingredientName: getIngredientName(item),
        quantity: Number(
          productRegisterForm.ingredientUsages[String(getIngredientId(item))]?.quantity,
        ) || 0,
        unit:
          productRegisterForm.ingredientUsages[String(getIngredientId(item))]?.unit ||
          getIngredientBaseUnit(item),
      })),
  };

  try {
    setRegistering(true);

    await apiClient.post("/product", payload);

    // DB 저장 직후 상품 목록을 다시 조회하여 실제 저장된 데이터를 반영합니다.
    const productResponse = await apiClient.get(
      `/product?businessId=${businessId}`,
    );
    const refreshedProducts = unwrapList(productResponse);
    const savedProduct = refreshedProducts.find(
      (product) =>
        getRegisteredProductName(product).trim().toLowerCase() ===
        productName.toLowerCase(),
    );

    if (!savedProduct) {
      throw new Error(
        "상품 저장 요청은 완료되었지만 새 상품을 다시 조회하지 못했습니다.",
      );
    }

    setRegisteredProducts(refreshedProducts);

    const savedCategoryName =
      getRegisteredProductCategoryName(savedProduct) ||
      getCategoryName(selectedCategory);

    setMappedData((prev) =>
      prev.map((item) => {
        const sourceProductName = String(
          item.mappedProduct || item.originalText || "",
        )
          .trim()
          .toLowerCase();

        if (sourceProductName !== productName.toLowerCase()) {
          return item;
        }

        const nextQty = Math.max(1, Number(item.qty) || 1);
        const originalAmount = Math.max(0, Number(item.amount) || 0);

        return {
          ...item,
          mappedProduct: getRegisteredProductName(savedProduct),
          mappedCategory: savedCategoryName,
          unitPrice: Math.max(0, Math.round(originalAmount / nextQty)),
          amount: originalAmount,
          status: "success",
        };
      }),
    );

    showMessage?.(
      `${productName} 상품이 등록되었고 상태가  등록 상품으로 갱신되었습니다.`,
    );

    setProductRegisterForm({
      sourceRowId: null,
      productName: "",
      categoryId: "",
      price: 0,
      costPrice: 0,
      ingredientIds: [],
      ingredientUsages: {},
      saleStatus: "ON_SALE",
    });
  } catch (error) {
    console.error("상품 등록 실패", error);
    let serverMessage;
    try {
      const errorBody = await error?.response?.json();
      serverMessage = errorBody?.message || errorBody?.error || "";
    } catch {
      serverMessage = await readResponseText(error?.response);
    }
    showMessage?.(
      serverMessage?.trim() || error?.message || "상품 등록에 실패했습니다.",
    );
  } finally {
    setRegistering(false);
  }
};

const handleCreateIngredient = async () => {
  const ingredientName = ingredientRegisterForm.ingredientName.trim();
  const totalPrice = Number(ingredientRegisterForm.totalPrice);
  const quantity = Number(ingredientRegisterForm.quantity);
  const unit = ingredientRegisterForm.unit.trim();

  if (!ingredientName || totalPrice < 0 || quantity <= 0 || !unit) {
    showMessage?.("재료명, 총 구매 가격, 구매수량, 구매 단위를 올바르게 입력해주세요.");
    return;
  }

  try {
    setCreatingIngredient(true);
    await apiClient.post("/product/ingredients", {
      businessId,
      ingredientName,
      totalPrice,
      quantity,
      unit,
    });

    const ingredientResponse = await apiClient.get(
      `/product/ingredients?businessId=${businessId}`,
    );
    const ingredients = unwrapList(ingredientResponse);
    setProductIngredients(ingredients);

    const createdIngredient = ingredients.find(
      (item) =>
        getIngredientName(item).trim().toLowerCase() ===
        ingredientName.toLowerCase(),
    );
    const createdIngredientId = getIngredientId(createdIngredient);
    if (createdIngredientId != null) {
      setIngredientUsageEditor({
        ingredientId: createdIngredientId,
        ingredientName: getIngredientName(createdIngredient),
        quantity: 1,
        unit: getIngredientBaseUnit(createdIngredient),
      });
    }

    setIngredientRegisterForm({
      ingredientName: "",
      totalPrice: 0,
      quantity: 1,
      unit: "",
    });
    showMessage?.(`${ingredientName} 재료를 사업장에 등록했습니다. 상품 1개당 사용량을 입력해주세요.`);
  } catch (error) {
    console.error("재료 등록 실패", error);
    showMessage?.(error?.message || "재료 등록에 실패했습니다.");
  } finally {
    setCreatingIngredient(false);
  }
};

  return (
    <div style={{ maxWidth: "1024px", margin: "0 auto", padding: "20px 10px" }}>
      <div
        className="card mapping-review-container"
        style={{
          borderRadius: "16px",
          padding: "30px",
          boxShadow: "0 6px 20px rgba(0,0,0,0.04)",
        }}
      >
        <div
          className="review-header"
          style={{
            marginBottom: "24px",
            borderBottom: "1px solid #f0e7dd",
            paddingBottom: "16px",
          }}
        >
          <h3
            className="section-title"
            style={{
              fontSize: "22px",
              fontWeight: "700",
              color: "#4a3b2c",
              display: "flex",
              alignItems: "center",
              gap: "8px",
            }}
          >
            📂 정산 내역 매핑 가상 검토
          </h3>
          <p
            className="section-desc"
            style={{
              fontSize: "14px",
              color: "#7a6e61",
              marginTop: "6px",
              lineHeight: "1.4",
            }}
          >
            사장님이 사전 등록하신 상품명과 정산서 내역을 대조했습니다.
            <span
              className="warning-color"
              style={{ fontWeight: "600", color: "#d97706" }}
            >
              {" "}
              [미등록 상품(확인)]
            </span>{" "}
            상태인 항목은 알맞은 카테고리와 상품명을 확인해 주세요.
          </p>

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: "8px 12px",
              marginTop: "14px",
              padding: "12px 14px",
              borderRadius: "10px",
              backgroundColor: "#fbfaf8",
              border: "1px solid #eee5dc",
              fontSize: "12px",
              color: "#6f6255",
            }}
          >
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                fontWeight: "700",
              }}
            >
              <span
                style={{
                  width: "9px",
                  height: "9px",
                  borderRadius: "50%",
                  backgroundColor: "#22c55e",
                }}
              />
              초록색: 등록된 상품
            </span>

            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                fontWeight: "700",
              }}
            >
              <span
                style={{
                  width: "9px",
                  height: "9px",
                  borderRadius: "50%",
                  backgroundColor: "#f59e0b",
                }}
              />
              노란색: 미등록 상품
            </span>

            <span style={{ color: "#8a6a47" }}>
              미등록 상품은 표의 ‘등록하기’를 누르거나 아래 상품 등록
              섹션에서 등록해 주세요. 등록이 완료되면 표 상태가 즉시
              초록색으로 변경됩니다.
            </span>
          </div>
        </div>

        <div
          className="review-summary-kpis"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: "16px",
            marginBottom: "30px",
          }}
        >
          <div
            className="kpi-chip"
            style={{
              background: "#fcfbf9",
              border: "1px solid #ebdccb",
              padding: "16px",
              borderRadius: "12px",
            }}
          >
            <span
              style={{
                fontSize: "13px",
                color: "#8a7e72",
                display: "block",
                marginBottom: "4px",
              }}
            >
              추출된 총 항목 수
            </span>
            <strong style={{ fontSize: "20px", color: "#4a3b2c" }}>
              {totalItemsCount}건
            </strong>
          </div>
          <div
            className="kpi-chip"
            style={{
              background: "#fcfbf9",
              border: "1px solid #ebdccb",
              padding: "16px",
              borderRadius: "12px",
            }}
          >
            <span
              style={{
                fontSize: "13px",
                color: "#8a7e72",
                display: "block",
                marginBottom: "4px",
              }}
            >
              정산 총 금액
            </span>
            <strong
              className="sales-color"
              style={{ fontSize: "20px", color: "#b45309" }}
            >
              {formatWon(totalAmount)}
            </strong>
          </div>
          <div
            className="kpi-chip success-rate"
            style={{
              background: "#f4f9f4",
              border: "1px solid #cce3cc",
              padding: "16px",
              borderRadius: "12px",
            }}
          >
            <span
              style={{
                fontSize: "13px",
                color: "#557a55",
                display: "block",
                marginBottom: "4px",
              }}
            >
              상품 정보 일치율
            </span>
            <strong style={{ fontSize: "20px", color: "#15803d" }}>
              {matchRate}%
            </strong>
          </div>
        </div>

        <datalist id="ledger-category-options">
          {productCategories.map((category) => {
            const categoryName = getCategoryName(category);

            return (
              <option
                key={getCategoryId(category) || categoryName}
                value={categoryName}
              />
            );
          })}
        </datalist>

        <div
          className="responsive-data-table mapping-table"
          style={{
            border: "1px solid #eaddcf",
            borderRadius: "12px",
            overflowX: "auto",
            overflowY: "hidden",
          }}
        >
          <div
            style={{
              width: "100%",
              minWidth: MAPPING_GRID_MIN_WIDTH,
              maxHeight: "450px",
              overflowY: "auto",
              overflowX: "hidden",
            }}
          >
            <div
              className="table-header mapping-grid-layout"
              style={{
                display: "grid",
                gridTemplateColumns: MAPPING_GRID_COLUMNS,
                alignItems: "center",
                columnGap: MAPPING_GRID_GAP,
                padding: MAPPING_GRID_PADDING,
                boxSizing: "border-box",
                position: "sticky",
                top: 0,
                zIndex: 2,
                fontWeight: "700",
                fontSize: "12px",
                backgroundColor: "#f9f6f2",
                borderBottom: "2px solid #eaddcf",
                color: "#5c4d3c",
              }}
            >
              <span style={{ textAlign: "center" }}>주문일시</span>
              <span style={{ textAlign: "left", paddingLeft: "6px" }}>원본 상품</span>
              <span style={{ textAlign: "center" }}>카테고리</span>
              <span style={{ textAlign: "center" }}>상품명</span>
              <span style={{ textAlign: "right", paddingRight: "50px" }}>수량</span>
              <span  style={{ textAlign: "right", paddingRight: "4px" }}>정산금액</span>
              <span style={{ textAlign: "center" }}>매칭 상태</span>
            </div>

            {mappedData.length === 0 ? (
              <div className="empty-management-state">
                분석된 정산 데이터가 없습니다.
              </div>
            ) : (
              mappedData.map((item, index) => {
                const productsForRow = getProductsByCategory(
                  item.mappedCategory,
                );
                const currentProductIsRegistered = registeredProducts.some(
                  (product) =>
                    getRegisteredProductName(product) === item.mappedProduct,
                );

                return (
                  <div
                    className={`data-row mapping-grid-layout item-status-${item.status}`}
                    key={item.id || index}
                    style={{
                      display: "grid",
                      gridTemplateColumns: MAPPING_GRID_COLUMNS,
                      columnGap: MAPPING_GRID_GAP,
                      padding: MAPPING_GRID_PADDING,
                      borderBottom: "1px solid #f4ece4",
                      alignItems: "center",
                      backgroundColor: isOptionRow(item)
                        ? "#fdfcfb"
                        : "#ffffff",
                      boxSizing: "border-box",
                      minWidth: 0,
                    }}
                  >
                    <div
                      title={[
                        `주문번호: ${item.sourceTransactionId || "-"}`,
                        `주문일시: ${formatOrderDateTime(item.orderPeriod)}`,
                        item.canceledAt
                          ? `환불일시: ${formatOrderDateTime(item.canceledAt)}`
                          : "환불되지 않은 주문",
                      ].join("\n")}
                      style={{
                        minWidth: 0,
                        display: "grid",
                        gridTemplateColumns: "1fr auto",
                        alignItems: "center",
                        gap: "5px",
                      }}
                    >
                      <span
                        style={{
                          minWidth: 0,
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          lineHeight: "1.15",
                          color: "#6b5c4c",
                          fontWeight: "700",
                        }}
                      >
                        <span style={{ fontSize: "11px", whiteSpace: "nowrap" }}>
                          {formatCompactOrderDateTime(item.orderPeriod).date}
                        </span>
                        <span style={{ fontSize: "10px", color: "#8a8073" }}>
                          {formatCompactOrderDateTime(item.orderPeriod).time}
                        </span>
                      </span>

                      <button
                        type="button"
                        onClick={() => handleRefundToggle(item.id)}
                        style={{
                          width: "45px",
                          height: "27px",
                          padding: 0,
                          borderRadius: "6px",
                          border: item.canceledAt
                            ? "1px solid #fca5a5"
                            : "1px solid #d8cfc4",
                          backgroundColor: item.canceledAt
                            ? "#fee2e2"
                            : "#ffffff",
                          color: item.canceledAt ? "#b91c1c" : "#7a6e61",
                          fontSize: "9px",
                          fontWeight: "700",
                          cursor: "pointer",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {item.canceledAt ? "환불됨" : "환불"}
                      </button>
                    </div>

                    <span
                      title={item.originalText}
                      style={{
                        minWidth: 0,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                        fontSize: "12px",
                        color: isOptionRow(item) ? "#8a8073" : "#33291e",
                      }}
                    >
                      {isOptionRow(item) ? "↳ [추가] " : ""}
                      {getDisplayOriginalText(item)}
                    </span>

                    <select
                      value={item.mappedCategory || ""}
                      onChange={(event) =>
                        handleCategoryChange(item.id, event.target.value)
                      }
                      style={{
                        width: "100%",
                        minWidth: 0,
                        height: "32px",
                        boxSizing: "border-box",
                        padding: "0 5px",
                        borderRadius: "6px",
                        border:
                          item.status === "success"
                            ? "1px solid #cbd5e1"
                            : "1px solid #f59e0b",
                        fontSize: "11px",
                        backgroundColor: "#ffffff",
                      }}
                    >
                      <option value="">카테고리 선택</option>
                      {productCategories.map((category) => {
                        const categoryName = getCategoryName(category);

                        return (
                          <option
                            key={getCategoryId(category) || categoryName}
                            value={categoryName}
                          >
                            {categoryName}
                          </option>
                        );
                      })}
                    </select>

                    <select
                      title={item.mappedProduct || "상품 선택"}
                      value={
                        currentProductIsRegistered
                          ? item.mappedProduct
                          : ""
                      }
                      onChange={(event) =>
                        handleProductChange(item.id, event.target.value)
                      }
                      style={{
                        width: "100%",
                        minWidth: 0,
                        height: "32px",
                        boxSizing: "border-box",
                        padding: "0 5px",
                        borderRadius: "6px",
                        border:
                          item.status === "success"
                            ? "1px solid #cbd5e1"
                            : "1px solid #f59e0b",
                        fontSize: "11px",
                        backgroundColor: "#ffffff",
                      }}
                    >
                      <option value="">
                        {item.mappedProduct
                          ? `미등록: ${item.mappedProduct}`
                          : "상품 선택"}
                      </option>
                      {productsForRow.map((product) => {
                        const productName =
                          getRegisteredProductName(product);

                        return (
                          <option
                            key={product.id || productName}
                            value={productName}
                          >
                            {productName}
                          </option>
                        );
                      })}
                    </select>

                    <input
                      type="number"
                      min="1"
                      value={Math.max(1, Number(item.qty) || 1)}
                      onChange={(event) =>
                        handleQuantityChange(item.id, event.target.value)
                      }
                      style={{
                        width: "100%",
                        minWidth: 0,
                        height: "32px",
                        boxSizing: "border-box",
                        padding: "0 4px",
                        textAlign: "center",
                        border: "1px solid #d8cfc4",
                        borderRadius: "6px",
                        fontSize: "11px",
                        backgroundColor: "#ffffff",
                      }}
                    />

                    <span
                      style={{
                        textAlign: "right",
                        paddingRight: "2px",
                        fontSize: "11px",
                        color: "#334155",
                        fontWeight: "700",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {Number(item.amount || 0) > 0
                        ? formatWon(item.amount)
                        : "-"}
                    </span>

                    <span
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        gap: "4px",
                      }}
                    >
                      <span
                        className={`status-tag ${item.status}`}
                        style={{
                          padding: "3px 6px",
                          borderRadius: "6px",
                          fontSize: "10px",
                          fontWeight: "600",
                          whiteSpace: "nowrap",
                          backgroundColor:
                            item.status === "success"
                              ? "#e6f4ea"
                              : "#fef3c7",
                          color:
                            item.status === "success"
                              ? "#137333"
                              : "#d97706",
                        }}
                      >
                        {item.status === "success"
                          ? "상품 일치"
                          : "미등록 상품"}
                      </span>
{/* 
                      {item.status !== "success" &&
                        !isOptionRow(item) && (
                          <button
                            type="button"
                            className="custom-btn btn-small-ghost"
                            onClick={() =>
                              openProductRegisterSection(item)
                            }
                            style={{
                              height: "24px",
                              padding: "0 6px",
                              fontSize: "10px",
                            }}
                          >
                            등록하기
                          </button>
                        )} */}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>

{/* =============   미등록 상품 ==========================================================*/}

{uniqueUnregisteredItems.length > 0 && (
  <section
    className="card unregistered-product-section"
    style={{
      marginTop: "24px",
      padding: "24px",
      borderRadius: "14px",
      border: "1px solid #f0d4a6",
      backgroundColor: "#fffcf5",
      boxShadow: "none",
    }}
  >
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "flex-start",
        gap: "16px",
        marginBottom: "18px",
      }}
    >
      <div>
        <h3
          style={{
            margin: 0,
            fontSize: "18px",
            color: "#7c4a16",
          }}
        >
          미등록 상품 등록
        </h3>

        <p
          style={{
            margin: "6px 0 0",
            fontSize: "13px",
            color: "#8a6a47",
          }}
        >
          정산 명세서에서 확인된 미등록 상품을 현재 사업장의 상품으로
          등록합니다. <br/> <strong>'상품 등록'</strong> 버튼을 누르면 즉시 매장 데이터로 저장되며,  위 표에도
          자동으로 등록 상태로 변경됩니다.
        </p>
      </div>

      <span
        style={{
          minWidth: "92px",
          minHeight: "30px",
          padding: "6px 14px",
          borderRadius: "999px",
          backgroundColor: "#fef3c7",
          color: "#b45309",
          fontSize: "12px",
          fontWeight: "700",
          lineHeight: "18px",
          textAlign: "center",
          whiteSpace: "nowrap",
          flexShrink: 0,
          boxSizing: "border-box",
        }}
      >
        {uniqueUnregisteredItems.length}개 미등록
      </span>
    </div>

    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        gap: "8px",
        marginBottom: "20px",
      }}
    >
      {uniqueUnregisteredItems.map((item) => {
        const itemName =
          item.mappedProduct || item.originalText || "이름 없음";

        const selected =
          productRegisterForm.sourceRowId === item.id;

        return (
          <button
            key={item.id}
            type="button"
            onClick={() => openProductRegisterSection(item)}
            style={{
              border: selected
                ? "1px solid #8b4513"
                : "1px solid #e5c99d",
              backgroundColor: selected ? "#f8ead8" : "#ffffff",
              color: "#6b4423",
              borderRadius: "999px",
              padding: "7px 12px",
              cursor: "pointer",
              fontSize: "13px",
              fontWeight: selected ? "700" : "500",
            }}
          >
            {itemName}
          </button>
        );
      })}
    </div>

    {productRegisterForm.sourceRowId ? (
      <>
        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "minmax(170px, 1.7fr) minmax(140px, 1.2fr) minmax(110px, 0.9fr) minmax(110px, 0.9fr) minmax(120px, 1fr)",
            gap: "14px",
          }}
        >
          <label
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "6px",
              fontSize: "13px",
              fontWeight: "700",
              color: "#6d625e",
            }}
          >
            상품명
            <input
              value={productRegisterForm.productName}
              onChange={(event) =>
                setProductRegisterForm((prev) => ({
                  ...prev,
                  productName: event.target.value,
                }))
              }
              placeholder="등록할 상품명"
              style={{
                height: "40px",
                border: "1px solid #c8beaa",
                borderRadius: "8px",
                padding: "0 12px",
                boxSizing: "border-box",
              }}
            />
          </label>

          <label
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "6px",
              fontSize: "13px",
              fontWeight: "700",
              color: "#6d625e",
            }}
          >
            원가
            <input
              type="number"
              min="0"
              value={productRegisterForm.costPrice}
              onChange={(event) =>
                setProductRegisterForm((prev) => ({
                  ...prev,
                  costPrice: Math.max(0, Number(event.target.value) || 0),
                }))
              }
              title="재료 선택 시 자동 계산되며, 상품 1개 기준 원가로 직접 수정할 수 있습니다."
              style={{
                height: "40px",
                border: "1px solid #d8d1c5",
                borderRadius: "8px",
                padding: "0 12px",
                boxSizing: "border-box",
                backgroundColor: "#ffffff",
                color: "#2b2524",
              }}
            />
          </label>

          <label
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "6px",
              fontSize: "13px",
              fontWeight: "700",
              color: "#6d625e",
            }}
          >
            카테고리
            <select
              value={productRegisterForm.categoryId}
              onChange={(event) =>
                setProductRegisterForm((prev) => ({
                  ...prev,
                  categoryId: event.target.value,
                }))
              }
              style={{
                height: "44px",
                border: "1px solid #c8beaa",
                borderRadius: "8px",
                padding: "8px 36px 8px 12px",
                boxSizing: "border-box",
                backgroundColor: "#ffffff",
                fontSize: "14px",
                lineHeight: "1.5",
              }}
            >
              <option value="">카테고리 선택</option>

              {productCategories.map((category) => (
                <option
                  key={
                    getCategoryId(category) ||
                    getCategoryName(category)
                  }
                  value={getCategoryId(category)}
                >
                  {getCategoryName(category)}
                </option>
              ))}
            </select>
          </label>

          <label
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "6px",
              fontSize: "13px",
              fontWeight: "700",
              color: "#6d625e",
            }}
          >
            판매가
            <input
              type="number"
              min="0"
              value={productRegisterForm.price}
              onChange={(event) =>
                setProductRegisterForm((prev) => ({
                  ...prev,
                  price: Math.max(
                    0,
                    Number(event.target.value) || 0,
                  ),
                }))
              }
              style={{
                height: "40px",
                border: "1px solid #c8beaa",
                borderRadius: "8px",
                padding: "0 12px",
                boxSizing: "border-box",
              }}
            />
          </label>

          <label
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "6px",
              fontSize: "13px",
              fontWeight: "700",
              color: "#6d625e",
            }}
          >
            판매 상태
            <select
              value={productRegisterForm.saleStatus}
              onChange={(event) =>
                setProductRegisterForm((prev) => ({
                  ...prev,
                  saleStatus: event.target.value,
                }))
              }
              style={{
                height: "44px",
                border: "1px solid #c8beaa",
                borderRadius: "8px",
                padding: "8px 36px 8px 12px",
                boxSizing: "border-box",
                backgroundColor: "#ffffff",
                fontSize: "14px",
                lineHeight: "1.5",
              }}
            >
              <option value="ON_SALE">판매 중</option>
              <option value="OFF_SALE">판매 중지</option>
            </select>
          </label>
        </div>

        <div
          style={{
            marginTop: "18px",
            padding: "16px",
            border: "1px solid #eadfce",
            borderRadius: "10px",
            backgroundColor: "#ffffff",
          }}
        >
          <div style={{ marginBottom: "10px", color: "#6d625e", fontSize: "13px", fontWeight: "700" }}>
            사용 재료 <span style={{ color: "#b45309", fontWeight: "600" }}>(필수 선택)</span>
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "minmax(150px, 1.4fr) repeat(3, minmax(110px, 1fr)) auto",
              gap: "8px",
              marginBottom: "12px",
            }}
          >
            <label style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
              <span style={{ fontSize: "12px", fontWeight: "700", color: "#625a52" }}>
                재료명
              </span>
              <input
                value={ingredientRegisterForm.ingredientName}
                onChange={(event) => setIngredientRegisterForm((prev) => ({
                  ...prev,
                  ingredientName: event.target.value,
                }))}
                placeholder="예: 원두, 우유"
                aria-label="새 재료명"
              />
            </label>
            <label style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
              <span style={{ fontSize: "12px", fontWeight: "700", color: "#625a52" }}>
                총 구매가격 (원)
              </span>
              <input
                type="number"
                min="0"
                value={ingredientRegisterForm.totalPrice}
                onChange={(event) => setIngredientRegisterForm((prev) => ({
                  ...prev,
                  totalPrice: event.target.value,
                }))}
                placeholder="예: 18000"
                aria-label="재료 총 구매 가격"
              />
            </label>
            <label style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
              <span style={{ fontSize: "12px", fontWeight: "700", color: "#625a52" }}>
                구매수량
              </span>
              <input
                type="number"
                min="0.001"
                step="any"
                value={ingredientRegisterForm.quantity}
                onChange={(event) => setIngredientRegisterForm((prev) => ({
                  ...prev,
                  quantity: event.target.value,
                }))}
                placeholder="예: 1, 500"
                aria-label="재료 구매수량"
              />
            </label>
            <label style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
              <span style={{ fontSize: "12px", fontWeight: "700", color: "#625a52" }}>
                구매단위
              </span>
              <select
                value={ingredientRegisterForm.unit}
                onChange={(event) => setIngredientRegisterForm((prev) => ({
                  ...prev,
                  unit: event.target.value,
                }))}
                aria-label="재료 구매 단위"
              >
                <option value="">단위 선택</option>
                <option value="g">g</option>
                <option value="kg">kg</option>
                <option value="ml">ml</option>
                <option value="L">L</option>
                <option value="개">개</option>
              </select>
            </label>
            <button
              type="button"
              onClick={handleCreateIngredient}
              disabled={creatingIngredient}
              style={{
                minHeight: "36px",
                alignSelf: "flex-end",
                padding: "0 14px",
                border: "1px solid #8b4513",
                borderRadius: "8px",
                backgroundColor: "#ffffff",
                color: "#7c4a16",
                fontWeight: "700",
                cursor: creatingIngredient ? "not-allowed" : "pointer",
              }}
            >
              {creatingIngredient ? "등록 중" : "새 재료 등록"}
            </button>
          </div>
          <p style={{ margin: "-2px 0 12px", color: "#81766c", fontSize: "12px", lineHeight: "1.5" }}>
            한 번 구매한 묶음의 전체 가격과 수량을 입력해주세요. 예: 원두 1kg을
            18,000원에 구매했다면 가격 18,000 / 수량 1 / 단위 kg입니다.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
            {productIngredients.map((ingredient) => {
              const ingredientId = getIngredientId(ingredient);
              const selected = productRegisterForm.ingredientIds.some(
                (id) => String(id) === String(ingredientId),
              );
              return (
                <button
                  key={ingredientId || getIngredientName(ingredient)}
                  type="button"
                  onClick={() => toggleRegisterIngredient(ingredient)}
                  style={{
                    minHeight: "34px",
                    padding: "6px 12px",
                    border: selected ? "1px solid #2e5a44" : "1px solid #ddd5ca",
                    borderRadius: "999px",
                    backgroundColor: selected ? "#e7f0eb" : "#ffffff",
                    color: selected ? "#234936" : "#645d55",
                    fontSize: "12px",
                    fontWeight: selected ? "700" : "600",
                    cursor: "pointer",
                  }}
                >
                  {getIngredientName(ingredient)}
                </button>
              );
            })}
            {productIngredients.length === 0 && (
              <span style={{ color: "#9a8f84", fontSize: "13px" }}>
                현재 사업장에 등록된 재료가 없습니다.
              </span>
            )}
          </div>
          {productRegisterForm.ingredientIds.length > 0 && (
            <div style={{ marginTop: "14px" }}>
              <div style={{ marginBottom: "7px", color: "#625a52", fontSize: "12px", fontWeight: "700" }}>
                이 상품에 연결된 재료
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "5px" }}>
                {productIngredients
                  .filter((ingredient) => productRegisterForm.ingredientIds.some(
                    (id) => String(id) === String(getIngredientId(ingredient)),
                  ))
                  .map((ingredient, index) => {
                    const ingredientId = getIngredientId(ingredient);
                    const usage = productRegisterForm.ingredientUsages[String(ingredientId)] || {};
                    return (
                      <div key={`recipe-tail-${ingredientId}`} style={{ display: "flex", alignItems: "center", gap: "5px" }}>
                        {index > 0 && <span style={{ color: "#b8aa9b" }}>›</span>}
                        <span
                          className="recipe-ingredient-tail"
                          role="button"
                          tabIndex={0}
                          onClick={() => toggleRegisterIngredient(ingredient)}
                          onKeyDown={(event) => event.key === "Enter" && toggleRegisterIngredient(ingredient)}
                          style={{
                            position: "relative",
                            display: "inline-flex",
                            alignItems: "center",
                            minHeight: "28px",
                            padding: "3px 25px 3px 10px",
                            border: "1px solid #b9ccbf",
                            borderRadius: "999px",
                            backgroundColor: "#eef5f0",
                            color: "#31513d",
                            fontSize: "12px",
                            fontWeight: "700",
                            cursor: "pointer",
                          }}
                          title="클릭하여 사용량 수정"
                        >
                          {getIngredientName(ingredient)}({usage.quantity}{usage.unit})
                          <button
                            type="button"
                            className="recipe-ingredient-remove"
                            onClick={(event) => {
                              event.stopPropagation();
                              removeRecipeIngredient(ingredientId);
                            }}
                            aria-label={`${getIngredientName(ingredient)} 연결 삭제`}
                            title="상품에서 재료 연결 삭제"
                            style={{
                              position: "absolute",
                              right: "5px",
                              width: "17px",
                              height: "17px",
                              padding: 0,
                              border: 0,
                              borderRadius: "50%",
                              backgroundColor: "#dce8df",
                              color: "#31513d",
                              fontSize: "11px",
                              lineHeight: "17px",
                              cursor: "pointer",
                            }}
                          >
                            ×
                          </button>
                        </span>
                      </div>
                    );
                  })}
              </div>
            </div>
          )}
          {ingredientUsageEditor && (
            <div
              style={{
                marginTop: "12px",
                padding: "12px",
                border: "1px solid #cbbda9",
                borderRadius: "10px",
                backgroundColor: "#fffdf9",
                boxShadow: "0 8px 22px rgba(74, 58, 42, 0.12)",
              }}
            >
              <div style={{ marginBottom: "9px", color: "#4c433b", fontSize: "13px", fontWeight: "700" }}>
                {ingredientUsageEditor.ingredientName} — 상품 1개당 사용량
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "minmax(130px, 1fr) 100px auto auto", gap: "8px" }}>
                <input
                  type="number"
                  min="0.001"
                  step="any"
                  value={ingredientUsageEditor.quantity}
                  onChange={(event) => setIngredientUsageEditor((current) => ({
                    ...current,
                    quantity: event.target.value,
                  }))}
                  placeholder="사용량"
                  aria-label="상품 1개당 재료 사용량"
                />
                <select
                  value={ingredientUsageEditor.unit}
                  onChange={(event) => setIngredientUsageEditor((current) => ({
                    ...current,
                    unit: event.target.value,
                  }))}
                >
                  {(ingredientUsageEditor.unit === "g" || ingredientUsageEditor.unit === "kg"
                    ? ["g", "kg"]
                    : ingredientUsageEditor.unit === "ml" || ingredientUsageEditor.unit === "L"
                      ? ["ml", "L"]
                      : ["개"]
                  ).map((unit) => <option key={unit} value={unit}>{unit}</option>)}
                </select>
                <button
                  type="button"
                  onClick={saveIngredientUsage}
                  style={{
                    minHeight: "36px",
                    padding: "0 14px",
                    border: "1px solid #6b5343",
                    borderRadius: "8px",
                    backgroundColor: "#6b5343",
                    color: "#ffffff",
                    fontSize: "13px",
                    fontWeight: "700",
                    cursor: "pointer",
                  }}
                >
                  저장
                </button>
                <button
                  type="button"
                  onClick={() => setIngredientUsageEditor(null)}
                  style={{
                    minHeight: "36px",
                    padding: "0 14px",
                    border: "1px solid #d8d1c5",
                    borderRadius: "8px",
                    backgroundColor: "#ffffff",
                    color: "#645d55",
                    fontSize: "13px",
                    fontWeight: "700",
                    cursor: "pointer",
                  }}
                >
                  취소
                </button>
              </div>
            </div>
          )}
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            gap: "8px",
            marginTop: "18px",
          }}
        >
          <button
            type="button"
            className="unregistered-form-button unregistered-cancel-button"
            onClick={() =>
              setProductRegisterForm({
                sourceRowId: null,
                productName: "",
                categoryId: "",
                price: 0,
                costPrice: 0,
                ingredientIds: [],
                ingredientUsages: {},
                saleStatus: "ON_SALE",
              })
            }
            disabled={registering}
            style={{
              minWidth: "96px",
              height: "40px",
              padding: "0 18px",
              border: "1px solid #d8d1c5",
              borderRadius: "8px",
              backgroundColor: "#ffffff",
              color: "#645d55",
              fontSize: "13px",
              fontWeight: "700",
              cursor: registering ? "not-allowed" : "pointer",
              opacity: registering ? 0.55 : 1,
            }}
          >
            선택 취소
          </button>

          <button
            type="button"
            className="unregistered-form-button unregistered-submit-button"
            onClick={handleRegisterProduct}
            disabled={registering || productRegisterForm.ingredientIds.length === 0}
            style={{
              minWidth: "104px",
              height: "40px",
              padding: "0 18px",
              border: "1px solid #2e5a44",
              borderRadius: "8px",
              backgroundColor: "#2e5a44",
              color: "#ffffff",
              fontSize: "13px",
              fontWeight: "700",
              cursor:
                registering || productRegisterForm.ingredientIds.length === 0
                  ? "not-allowed"
                  : "pointer",
              opacity:
                registering || productRegisterForm.ingredientIds.length === 0
                  ? 0.55
                  : 1,
              boxShadow: "none",
            }}
          >
            {registering ? "등록 중" : "상품 등록"}
          </button>
        </div>
      </>
    ) : (
      <div
        style={{
          padding: "22px",
          borderRadius: "10px",
          backgroundColor: "#ffffff",
          border: "1px dashed #e5c99d",
          textAlign: "center",
          color: "#9a7651",
          fontSize: "13px",
        }}
      >
        위 미등록 상품 중 하나를 선택하면 등록 양식이 표시됩니다.
      </div>
    )}
  </section>
)}

{/* =====================================================================================*/}

        <div
          className="review-action-row"
          style={{
            display: "flex",
            justifyContent: "flex-end",
            gap: "12px",
            marginTop: "28px",
          }}
        >
          <button
            className="btn-unified btn-brown-secondary"
            onClick={() => {
              ctx.setParsedSalesData?.([]);
              ctx.setUploadedFile?.(null);
              go?.("ledger-sales");
            }}
            style={{ padding: "10px 20px", borderRadius: "8px" }}
            disabled={saving}
          >
            취소하고 돌아가기
          </button>
          <button
            className="btn-unified btn-brown-primary"
            onClick={handleConfirmSave}
            style={{
              padding: "10px 24px",
              borderRadius: "8px",
              fontWeight: "600",
            }}
            disabled={saving || mappedData.length === 0}
          >
            {saving ? "저장 중" : "검토 완료 후 저장"}
          </button>
        </div>
      </div>
    </div>
  );
}
