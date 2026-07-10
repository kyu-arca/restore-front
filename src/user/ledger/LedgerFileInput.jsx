import { useEffect, useState } from "react";
import { apiClient } from "../../common/apiClient.js";
import "./LedgerSectionCommon.css";

const MAPPING_GRID_COLUMNS =
  "minmax(112px, 1.05fr) " + // 주문번호
  "minmax(142px, 1.2fr) " +  // 주문일시
  "minmax(142px, 1.2fr) " +  // 환불일시
  "minmax(120px, 1.05fr) " + // 명세서 원본 데이터
  "minmax(105px, 0.95fr) " + // 카테고리
  "minmax(125px, 1.05fr) " + // 상품명
  "64px " +                  // 수량
  "88px " +                  // 정산금액
  "104px";                   // 매칭 상태

const MAPPING_GRID_MIN_WIDTH = "1080px";
const MAPPING_GRID_GAP = "5px";
const MAPPING_GRID_PADDING = "9px 7px";

const formatWon = (value) => `${Number(value || 0).toLocaleString()}원`;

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

const getProductPrice = (product) =>
  Math.max(0, Number(product?.price ?? product?.productPrice ?? 0) || 0);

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

const toSeoulInstant = (value) => {
  if (!value) return null;
  return new Date(`${value}:00+09:00`).toISOString();
};

export default function SalesMappingReviewScreen({
  ctx,
  uploadedFile: uploadedFileProp,
  initialMappedData = [],
  onSaveToLedger,
}) {
  const {
    go,
    showMessage,
    uploadedFile: contextUploadedFile,
    parsedSalesData,
  } = ctx;
  const uploadedFile = uploadedFileProp || contextUploadedFile;
  const businessId = ctx.businessId || ctx.selectedBusinessId || 1;

  const [isAnalyzing, setIsAnalyzing] = useState(true);
  const [mappedData, setMappedData] = useState(() =>
    getInitialRows(initialMappedData, parsedSalesData),
  );
  const [saving, setSaving] = useState(false);

  const [productCategories, setProductCategories] = useState([]);
const [registeredProducts, setRegisteredProducts] = useState([]);

const [registering, setRegistering] = useState(false);

const [productRegisterForm, setProductRegisterForm] = useState({
  sourceRowId: null,
  productName: "",
  categoryId: "",
  price: 0,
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

useEffect(() => {
  if (!businessId) {
    const resetTimerId = window.setTimeout(() => {
      setProductCategories([]);
      setRegisteredProducts([]);
    }, 0);

    return () => window.clearTimeout(resetTimerId);
  }

  const fetchProductReferenceData = async () => {
    try {
      const [categoryResponse, productResponse] = await Promise.all([
        apiClient.get(`/product/categories?businessId=${businessId}`),
        apiClient.get(`/product?businessId=${businessId}`),
      ]);

      setProductCategories(unwrapList(categoryResponse));
      setRegisteredProducts(unwrapList(productResponse));
    } catch (error) {
      console.error("상품 기준정보 조회 실패", error);
      showMessage?.("상품과 카테고리 정보를 불러오지 못했습니다.");
    }
  };

  fetchProductReferenceData();
}, [businessId, showMessage]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setMappedData(getInitialRows(initialMappedData, parsedSalesData));
      setIsAnalyzing(false);
    }, 3000);

    return () => clearTimeout(timer);
  }, [initialMappedData, parsedSalesData, showMessage]);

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
        const nextUnitPrice = matchedProduct
          ? getProductPrice(matchedProduct)
          : Math.max(0, Number(item.unitPrice) || 0);

        return {
          ...item,
          mappedProduct: newProductName,
          mappedCategory: matchedProduct
            ? getRegisteredProductCategoryName(matchedProduct)
            : item.mappedCategory,
          unitPrice: nextUnitPrice,
          amount: matchedProduct
            ? nextUnitPrice * nextQty
            : item.amount,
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

        const unitPrice = matchedProduct
          ? getProductPrice(matchedProduct)
          : Math.max(
              0,
              Number(item.unitPrice) ||
                Math.round(Number(item.amount || 0) / Math.max(1, Number(item.qty) || 1)),
            );

        return {
          ...item,
          qty: nextQty,
          unitPrice,
          amount: unitPrice * nextQty,
        };
      }),
    );
  };

  const handleDateChange = (id, field, value) => {
    setMappedData((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              [field]: toSeoulInstant(value),
            }
          : item,
      ),
    );
  };

  const handleConfirmSave = async () => {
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
      showMessage?.("장부 저장에 실패하였습니다.");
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
    saleStatus: "ON_SALE",
  });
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
    saleStatus: productRegisterForm.saleStatus,
    ingredient: [],
  };

  try {
    setRegistering(true);

    const response = await apiClient.post("/product", payload);

    const savedProduct = response?.data ?? response;

    setRegisteredProducts((prev) => [
      ...prev,
      savedProduct || {
        productName,
        categoryName: getCategoryName(selectedCategory),
        price: payload.price,
      },
    ]);

    setMappedData((prev) =>
      prev.map((item) => {
        const sameProductName =
          String(item.mappedProduct || item.originalText || "")
            .trim()
            .toLowerCase() === productName.toLowerCase();

        if (!sameProductName) {
          return item;
        }

        return {
          ...item,
          mappedProduct: productName,
          mappedCategory: getCategoryName(selectedCategory),
          status: "success",
        };
      }),
    );

    showMessage?.(`${productName} 상품이 등록되었습니다.`);

    setProductRegisterForm({
      sourceRowId: null,
      productName: "",
      categoryId: "",
      price: 0,
      saleStatus: "ON_SALE",
    });
  } catch (error) {
    console.error("상품 등록 실패", error);
    showMessage?.(
      error?.message || "상품 등록에 실패했습니다.",
    );
  } finally {
    setRegistering(false);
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
              minWidth: MAPPING_GRID_MIN_WIDTH,
              maxHeight: "450px",
              overflowY: "auto",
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
                textAlign: "center",
                backgroundColor: "#f9f6f2",
                borderBottom: "2px solid #eaddcf",
                color: "#5c4d3c",
              }}
            >
              <span>주문번호</span>
              <span>주문일시</span>
              <span>환불일시</span>
              <span>원본 상품</span>
              <span>카테고리</span>
              <span>상품명</span>
              <span>수량</span>
              <span>정산금액</span>
              <span>매칭 상태</span>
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
                    <span
                      title={item.sourceTransactionId || ""}
                      style={{
                        minWidth: 0,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                        textAlign: "center",
                        fontSize: "11px",
                        color: "#6b5c4c",
                        fontWeight: "600",
                      }}
                    >
                      {item.sourceTransactionId || "-"}
                    </span>

                    <input
                      type="datetime-local"
                      value={toDateTimeLocalValue(item.orderPeriod)}
                      onChange={(event) =>
                        handleDateChange(
                          item.id,
                          "orderPeriod",
                          event.target.value,
                        )
                      }
                      style={{
                        width: "100%",
                        minWidth: 0,
                        height: "32px",
                        padding: "0 4px",
                        boxSizing: "border-box",
                        border: "1px solid #d8cfc4",
                        borderRadius: "6px",
                        backgroundColor: "#ffffff",
                        fontSize: "10px",
                      }}
                    />

                    <input
                      type="datetime-local"
                      value={toDateTimeLocalValue(item.canceledAt)}
                      onChange={(event) =>
                        handleDateChange(
                          item.id,
                          "canceledAt",
                          event.target.value,
                        )
                      }
                      style={{
                        width: "100%",
                        minWidth: 0,
                        height: "32px",
                        padding: "0 4px",
                        boxSizing: "border-box",
                        border: "1px solid #d8cfc4",
                        borderRadius: "6px",
                        backgroundColor: "#ffffff",
                        fontSize: "10px",
                      }}
                    />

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
                        )}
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
          등록합니다.
        </p>
      </div>

      <span
        style={{
          padding: "6px 10px",
          borderRadius: "999px",
          backgroundColor: "#fef3c7",
          color: "#b45309",
          fontSize: "12px",
          fontWeight: "700",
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
              "minmax(180px, 2fr) minmax(160px, 1.3fr) minmax(120px, 1fr) minmax(130px, 1fr)",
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
                height: "40px",
                border: "1px solid #c8beaa",
                borderRadius: "8px",
                padding: "0 10px",
                boxSizing: "border-box",
                backgroundColor: "#ffffff",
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
                height: "40px",
                border: "1px solid #c8beaa",
                borderRadius: "8px",
                padding: "0 10px",
                boxSizing: "border-box",
                backgroundColor: "#ffffff",
              }}
            >
              <option value="ON_SALE">판매 중</option>
              <option value="OFF_SALE">판매 중지</option>
            </select>
          </label>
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
            className="custom-btn btn-ghost"
            onClick={() =>
              setProductRegisterForm({
                sourceRowId: null,
                productName: "",
                categoryId: "",
                price: 0,
                saleStatus: "ON_SALE",
              })
            }
            disabled={registering}
          >
            선택 취소
          </button>

          <button
            type="button"
            className="custom-btn btn-primary-solid"
            onClick={handleRegisterProduct}
            disabled={registering}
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
            onClick={() => go?.("ledger-sales")}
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
