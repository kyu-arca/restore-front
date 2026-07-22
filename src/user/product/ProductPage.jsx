import { useEffect, useMemo, useState } from "react";
import apiClient from "../../common/apiClient";
import { resolveBusinessId } from "../common/resolveBusinessId";
import Pagination from "../../common/Pagination";


export default function ProductListScreen({ ctx }) {
  const {
    Screen,
    page,
    products,
    setProducts,
    productCategories,
    productIngredients,
    setProductCategories,
    setProductIngredients,
    productCategoryFilter,
    setProductCategoryFilter,
    productKeyword,
    setProductKeyword,
    productStatusFilter,
    setProductStatusFilter,
    productPage,
    setProductPage,
    targetMarginRate,
    activeBusiness,
    selectedBusinessId,
    requestConfirm,
    showMessage,
  } = ctx;

  const searchQuery = productKeyword || "";

  const [isSelectMode, setIsSelectMode] = useState(false);
  const [selectedProductIds, setSelectedProductIds] = useState([]);

  const [editorOpen, setEditorOpen] = useState(false);
  const [editorMode, setEditorMode] = useState("create");
  const [editingProductId, setEditingProductId] = useState(null);

  const [categoryManageOpen, setCategoryManageOpen] = useState(false);
  const [ingredientManageOpen, setIngredientManageOpen] = useState(false);

  const [ingredientTargetProduct, setIngredientTargetProduct] = useState(null);
  const [newIngredientPrice, setNewIngredientPrice] = useState(0);
  const [newIngredientQuantity, setNewIngredientQuantity] = useState("");
  const [newIngredientUnit, setNewIngredientUnit] = useState("");
  const [newIngredientStockCount, setNewIngredientStockCount] = useState(0);
  const [editingIngredientId, setEditingIngredientId] = useState(null);

  const emptyForm = {
  name: "",
  category: "",
  salePrice: 0,
  costPrice: 0,
  status: "판매 중",
  ingredients: [],
  };

  const [productForm, setProductForm] = useState(emptyForm);
  const productFormCategory = productForm.category || productCategories?.[0] || "";
  const [newCategoryName, setNewCategoryName] = useState("");
  const [newIngredientName, setNewIngredientName] = useState("");

  const businessId = resolveBusinessId(
    activeBusiness?.businessId,
    activeBusiness?.id,
    selectedBusinessId,
  );
  const unwrapList = (response) => {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.result)) return response.result;
  if (Array.isArray(response?.content)) return response.content;
  return [];
};

const normalizeIngredientFromServer = (ingredient) => ({
  id: ingredient.id,
  ingredientName: ingredient.ingredientName,
  totalPrice: ingredient.totalPrice || 0,
  quantity: ingredient.quantity || 0,
  unit: ingredient.unit || "",
  unitPrice: ingredient.unitPrice || 0,
  stockCount: ingredient.stockCount || 0,
  baseUnit: ingredient.baseUnit || "",
});

  const normalizeSaleStatus = (status) => {
  if (status === "ON_SALE") return "판매 중";
  if (status === "STOPPED" || status === "OFF_SALE") return "판매 중지";
  return status || "판매 중";
};


const normalizeProductFromServer = (item) => ({
  id: item.id,
  name: item.productName,
  category: item.categoryName,
  categoryId: item.categoryId,
  salePrice: item.price || 0,
  costPrice: item.cost || 0,
  marginRate: item.marginRate || 0,
  status: normalizeSaleStatus(item.saleStatus),
  ingredients: (item.ingredients ?? []).map((ingredient) => ({
      id: ingredient.id,
      ingredientId: ingredient.ingredientId,
      ingredientName: ingredient.ingredientName,
      totalPrice: ingredient.totalPrice || 0,
      quantity: ingredient.quantity || 0,
      unit: ingredient.unit || "",
      unitPrice: ingredient.unitPrice || 0,
      baseUnit: ingredient.baseUnit || "",
    })),
});

const findCategoryIdByName = (categoryName) => {
  const found = productCategories.find((category) => {
    if (typeof category === "string") return category === categoryName;
    return category.categoryName === categoryName || category.name === categoryName;
  });

  return typeof found === "object" ? found.id : null;
};

const getCategoryName = (category) =>
  typeof category === "string" ? category : category.categoryName || category.name;

const getIngredientName = (ingredient) =>
  typeof ingredient === "string" ? ingredient : ingredient.ingredientName || ingredient.name;

const findMasterIngredient = (ingredient) => {
  const ingredientName = getIngredientName(ingredient);
  return productIngredients.find((item) =>
    (ingredient?.ingredientId != null && String(item.id) === String(ingredient.ingredientId)) ||
    (ingredient?.id != null && String(item.id) === String(ingredient.id)) ||
    (ingredientName && getIngredientName(item) === ingredientName),
  );
};

const resolveIngredientId = (ingredient) => {
  if (ingredient?.ingredientId != null) return ingredient.ingredientId;

  return findMasterIngredient(ingredient)?.id ?? ingredient?.id ?? null;
};

const resolveIngredientUnit = (ingredient) => {
  const masterIngredient = findMasterIngredient(ingredient);
  return String(
    ingredient?.unit ||
    ingredient?.baseUnit ||
    masterIngredient?.baseUnit ||
    masterIngredient?.unit ||
    "",
  ).trim();
};

const buildIngredientRequest = (ingredient) => ({
  businessId,
  ingredientId: resolveIngredientId(ingredient),
  quantity: Number(ingredient.quantity),
  unit: resolveIngredientUnit(ingredient),
});

const calculateRecipeCost = (ingredient) => {
  const quantity = Number(ingredient.quantity) || 0;
  const unit = String(ingredient.unit || "").toLowerCase();
  const baseQuantity = unit === "l" || unit === "kg" ? quantity * 1000 : quantity;
  return Math.round(baseQuantity * (Number(ingredient.unitPrice) || 0));
};

const toServerSaleStatus = (status) => {
  if (status === "판매 중") return "ON_SALE";
  if (status === "판매 중지") return "OFF_SALE";
  return status;
};

const buildProductRequest = () => ({
  businessId,
  categoryId: findCategoryIdByName(productFormCategory),
  productName: productForm.name.trim(),
  price: Number(productForm.salePrice) || 0,
  cost: Number(productForm.costPrice) || 0,
  saleStatus: toServerSaleStatus(productForm.status),
  ingredient: productForm.ingredients.map(buildIngredientRequest),
});

  const recommendedCategories = useMemo(() => {
    const categoryId = activeBusiness?.category || activeBusiness?.category__id;

    switch (categoryId) {
      case "요식":
      case "요식업":
      case "RESTAURANT":
      case 1:
        return ["메인메뉴", "사이드메뉴", "음료/주류", "세트메뉴", "디저트"];
      case "숙박":
      case "숙박업":
      case "LODGING":
      case 2:
        return ["평일객실", "주말객실", "성수기", "패키지", "부가서비스"];
      case "서비스":
      case "서비스업":
      case "SERVICE":
      case 3:
        return ["기본케어", "정기권", "옵션추가", "원데이", "출장서비스"];
      case "도소매":
      case "RETAIL":
        return ["신상품", "베스트", "기획전", "한정수량", "대량구매"];
      case "제조":
      case "MANUFACTURING":
        return ["주문제작", "대량생산", "샘플신청", "부품/자재", "반제품"];
      default:
        return [];
    }
  }, [activeBusiness]);

  const finalFilteredProducts = products.filter((product) => {
    if (
      productCategoryFilter &&
      productCategoryFilter !== "전체" &&
      product.category !== productCategoryFilter
    ) {
      return false;
    }

    if (
      productStatusFilter &&
      productStatusFilter !== "전체" &&
      product.status !== productStatusFilter
    ) {
      return false;
    }

    if (searchQuery) {
      return product.name.toLowerCase().includes(searchQuery.toLowerCase());
    }

    return true;
  });


  const fetchProductIngredients = async () => {
  if (!businessId) return [];

  try {
    const response = await apiClient.get(
      `/product/ingredients?businessId=${businessId}`,
    );

    const ingredientList = unwrapList(response).map(normalizeIngredientFromServer);
    setProductIngredients(ingredientList);

    return ingredientList;
  } catch (error) {
    console.error(error);
    showMessage?.("재료 데이터를 불러오지 못했습니다.");
    return [];
  }
};


  // 상품 목록 불러오기
  useEffect(() => {
    if (!businessId) return undefined;

    let isActive = true;

    const fetchProducts = async () => {
      try {
        const productResponse = await apiClient.get(
          `/product?businessId=${businessId}`,
        );
        const categoryResponse = await apiClient.get(
          `/product/categories?businessId=${businessId}`,
        );
        const ingredientResponse = await apiClient.get(
          `/product/ingredients?businessId=${businessId}`,
        );

        const productList = unwrapList(productResponse);
        const categoryList = unwrapList(categoryResponse);
        const ingredientList = unwrapList(ingredientResponse);

        if (!isActive) return;
        setProducts(productList.map(normalizeProductFromServer));
        setProductCategories(categoryList);
        setProductIngredients(
          ingredientList.map(normalizeIngredientFromServer),
        );
      } catch (error) {
        if (!isActive) return;
        console.error(error);
        showMessage?.("상품 관리 데이터를 불러오지 못했습니다.");
      }
    };

    void fetchProducts();

    return () => {
      isActive = false;
    };
    // 사업장 변경만 상품 관리 데이터 재조회 조건입니다.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [businessId]);

  const pagedProducts = finalFilteredProducts.slice(
    (productPage - 1) * 10,
    productPage * 10,
  );
  const totalProductPages = Math.max(
    1,
    Math.ceil(finalFilteredProducts.length / 10),
  );

  useEffect(() => {
    setProductPage((currentPage) => Math.min(currentPage, totalProductPages));
  }, [setProductPage, totalProductPages]);

  const marginRate =
    Number(productForm.salePrice) > 0
      ? (
          ((Number(productForm.salePrice) - Number(productForm.costPrice)) /
            Number(productForm.salePrice)) *
          100
        ).toFixed(1)
      : 0;

  const recommendedSalePrice =
    Number(productForm.costPrice) > 0 && Number(targetMarginRate) < 100
      ? Math.ceil(
          Number(productForm.costPrice) / (1 - Number(targetMarginRate) / 100),
        )
      : 0;

const openCreateEditor = () => {
  const firstCategory = productCategories?.[0];

  setEditorMode("create");
  setEditingProductId(null);
  setProductForm({
    ...emptyForm,
    category: firstCategory ? getCategoryName(firstCategory) : "",
  });
  setEditorOpen(true);
};

  const openEditEditor = (product, availableIngredients = productIngredients) => {
    setEditorMode("edit");
    setEditingProductId(product.id);
    setProductForm({
      name: product.name || "",
      category: product.category || productCategories?.[0] || "",
      salePrice: product.salePrice || 0,
      costPrice: product.costPrice || 0,
      status: product.status || "판매 중",
      ingredients: (product.ingredients ?? []).map((ingredient) => {
        const masterIngredient = availableIngredients.find((item) =>
          (ingredient.ingredientId != null && String(item.id) === String(ingredient.ingredientId)) ||
          getIngredientName(item) === getIngredientName(ingredient),
        );

        return {
          ...masterIngredient,
          id: masterIngredient?.id ?? ingredient.id,
          ingredientId: masterIngredient?.id ?? ingredient.ingredientId ?? ingredient.id,
          ingredientName: getIngredientName(masterIngredient || ingredient),
          totalPrice: masterIngredient?.totalPrice ?? ingredient.totalPrice ?? 0,
          quantity: ingredient.quantity || 0,
          unit:
            ingredient.unit ||
            ingredient.baseUnit ||
            masterIngredient?.baseUnit ||
            masterIngredient?.unit ||
            "",
          unitPrice: masterIngredient?.unitPrice ?? ingredient.unitPrice ?? 0,
          baseUnit: masterIngredient?.baseUnit || ingredient.baseUnit || "",
        };
      }),
    });
    setEditorOpen(true);
  };

  const closeEditor = () => {
    setEditorOpen(false);
    setEditingProductId(null);
    setProductForm(emptyForm);
  };

const saveProduct = async () => {
  if (!productForm.name.trim()) {
    showMessage?.("상품명을 입력해주세요.");
    return;
  }

  if (!productFormCategory) {
    showMessage?.("카테고리를 선택해주세요.");
    return;
  }

  if (productForm.ingredients.some((ingredient) =>
    !Number.isFinite(Number(ingredient.quantity)) || Number(ingredient.quantity) <= 0 || !ingredient.unit
  )) {
    showMessage?.("모든 사용 재료의 사용량과 단위를 입력해주세요.");
    return;
  }

  if (!businessId || productForm.ingredients.some((ingredient) => resolveIngredientId(ingredient) == null)) {
    showMessage?.("재료 정보가 올바르지 않습니다. 재료를 다시 선택해주세요.");
    return;
  }

  const categoryId = findCategoryIdByName(productFormCategory);

  if (!categoryId) {
    showMessage?.("카테고리를 찾을 수 없습니다. 저장된 카테고리를 확인해주세요.");
    return;
  }

  const payload = buildProductRequest();

  try {
    const response =
      editorMode === "create"
        ? await apiClient.post("/product", payload)
        : await apiClient.put(`/product/${editingProductId}`, payload);

    const savedProduct = normalizeProductFromServer(response);

    setProducts((prev) => {
      if (editorMode === "create") {
        return [...prev, savedProduct];
      }

      return prev.map((product) =>
        product.id === editingProductId ? savedProduct : product,
      );
    });

    showMessage?.(editorMode === "create" ? "상품이 등록되었습니다." : "상품이 수정되었습니다.");
    closeEditor();
  } catch (error) {
    console.error(error);
    showMessage?.("상품 저장에 실패했습니다.");
  }
};

const toggleProductStatus = async (product) => {
  const nextStatus =
    product.status === "판매 중" ? "판매 중지" : "판매 중";

  const categoryId =
    product.categoryId || findCategoryIdByName(product.category);

  const payload = {
    businessId,
    categoryId,
    productName: product.name,
    price: Number(product.salePrice) || 0,
    cost: Number(product.costPrice) || 0,
    saleStatus: toServerSaleStatus(nextStatus),
    ingredient: (product.ingredients || []).map(buildIngredientRequest),
  };

  if (
    !businessId ||
    payload.ingredient.some((ingredient) =>
      ingredient.ingredientId == null ||
      !Number.isFinite(ingredient.quantity) ||
      ingredient.quantity <= 0 ||
      !ingredient.unit
    )
  ) {
    showMessage?.("재료 정보가 올바르지 않습니다. 상품을 편집해 재료를 다시 선택해주세요.");
    return;
  }

  try {
    const response = await apiClient.put(
      `/product/${product.id}`,
      payload,
    );

    const updatedProduct = normalizeProductFromServer(response);

    setProducts((prev) =>
      prev.map((item) =>
        item.id === product.id ? updatedProduct : item,
      ),
    );
  } catch (error) {
    console.error(error);
    showMessage?.("판매 상태 변경에 실패했습니다.");
  }
};

const toggleProductSelection = (productId) => {
  setSelectedProductIds((previousIds) =>
    previousIds.includes(productId)
      ? previousIds.filter((id) => id !== productId)
      : [...previousIds, productId],
  );
};

const handleBulkDeleteClick = () => {
  if (!isSelectMode) {
    setIsSelectMode(true);
    setSelectedProductIds([]);
    return;
  }

  if (selectedProductIds.length === 0) {
    setIsSelectMode(false);
    return;
  }

  requestConfirm({
    title: "선택 상품 일괄 삭제",
    message: `선택하신 ${selectedProductIds.length}개의 상품을 정말로 일괄 삭제하시겠습니까?`,
    confirmLabel: "일괄 삭제",
    onConfirm: () => deleteProducts(selectedProductIds),
  });
};

  const handleResetFilters = () => {
    setProductCategoryFilter("전체");
    setProductKeyword("");
    setProductStatusFilter("전체");
    setProductPage(1);
  };

  const addCategory = async () => {
  const value = newCategoryName.trim();

  if (!value) return;

  const duplicated = productCategories.some(
    (category) => getCategoryName(category) === value,
  );

  if (duplicated) {
    showMessage?.("이미 존재하는 카테고리입니다.");
    return;
  }

  if (!businessId) {
    showMessage?.("사업장을 찾을 수 없습니다.");
    return;
  }

  try {
    const response = await apiClient.post("/product/categories", {
      businessId,
      categoryName: value,
    });

    setProductCategories((prev) => [...prev, response]);
    setNewCategoryName("");
    showMessage?.("카테고리가 추가되었습니다.");
  } catch (error) {
    console.error(error);
    showMessage?.("카테고리 추가에 실패했습니다.");
  }
};

 const deleteCategory = async (category) => {
  const categoryName = getCategoryName(category);

  const usingCategory = products.some(
    (product) => product.category === categoryName,
  );

  if (usingCategory) {
    showMessage?.("사용 중인 카테고리는 삭제할 수 없습니다.");
    return;
  }

  if (!category?.id) {
    showMessage?.("저장되지 않은 카테고리입니다.");
    return;
  }

  try {
    await apiClient.delete(`/product/categories/${category.id}`, {
      searchParams: { businessId },
    });

    setProductCategories((prev) =>
      prev.filter((item) => item.id !== category.id),
    );

    showMessage?.("카테고리가 삭제되었습니다.");
  } catch (error) {
    console.error(error);
    showMessage?.("카테고리 삭제에 실패했습니다.");
  }
};

        const addIngredient = async () => {
          const ingredientName = newIngredientName.trim();
          const ingredientUnit = newIngredientUnit.trim();
          const ingredientQuantity = Number(newIngredientQuantity);
          const ingredientPrice = Number(newIngredientPrice);
          const ingredientStockCount = Number(newIngredientStockCount);

          if (!ingredientName) {
            showMessage?.("재료명을 입력해주세요.");
            return;
          }

          if (!Number.isFinite(ingredientPrice) || ingredientPrice < 0) {
            showMessage?.("재료 가격은 0 이상의 숫자로 입력해주세요.");
            return;
          }

          if (!Number.isFinite(ingredientQuantity) || ingredientQuantity <= 0) {
            showMessage?.("재료 수량은 0보다 큰 숫자로 입력해주세요.");
            return;
          }

          if (!ingredientUnit) {
            showMessage?.("재료 단위를 입력해주세요. 예: kg, g, ml, L, 개");
            return;
          }

          if (!Number.isInteger(ingredientStockCount) || ingredientStockCount < 0) {
            showMessage?.("재고 개수는 0 이상의 정수로 입력해주세요.");
            return;
          }

          try {
            const payload = {
              businessId,
              ingredientName,
              totalPrice: ingredientPrice,
              quantity: ingredientQuantity,
              unit: ingredientUnit,
              stockCount: ingredientStockCount,
            };
            const response = editingIngredientId
              ? await apiClient.put(`/product/ingredients/${editingIngredientId}`, payload)
              : await apiClient.post("/product/ingredients", payload);

            const savedIngredient = normalizeIngredientFromServer(response);

            setProductIngredients((prev) => editingIngredientId
              ? prev.map((item) => item.id === editingIngredientId ? savedIngredient : item)
              : [...prev, savedIngredient]);
            if (editingIngredientId) {
              const productResponse = await apiClient.get(`/product?businessId=${businessId}`);
              setProducts(unwrapList(productResponse).map(normalizeProductFromServer));
            }
            setNewIngredientName("");
            setNewIngredientPrice(0);
            setNewIngredientQuantity("");
            setNewIngredientUnit("");
            setNewIngredientStockCount(0);
            setEditingIngredientId(null);
            showMessage?.(editingIngredientId ? "재료 가격과 상품 원가가 변경되었습니다." : "재료가 추가되었습니다.");
          } catch (error) {
            console.error(error);
            showMessage?.("재료 추가에 실패했습니다.");
          }
        };

        const editIngredient = (ingredient) => {
          setEditingIngredientId(ingredient.id);
          setNewIngredientName(ingredient.ingredientName || "");
          setNewIngredientPrice(ingredient.totalPrice || 0);
          setNewIngredientQuantity(ingredient.quantity || "");
          setNewIngredientUnit(ingredient.unit || "");
          setNewIngredientStockCount(ingredient.stockCount || 0);
        };

        const updateRecipeIngredient = (ingredientId, field, value) => {
          setProductForm((prev) => {
            const ingredients = prev.ingredients.map((item) =>
              (item.ingredientId || item.id) === ingredientId
                ? { ...item, [field]: value }
                : item);
            return {
              ...prev,
              ingredients,
              costPrice: ingredients.reduce((sum, item) => sum + calculateRecipeCost(item), 0),
            };
          });
        };

        const deleteProducts = async (productIds) => {
          try {
            const results = await Promise.all(
              productIds.map((id) =>
                apiClient.delete(`/product/${id}`, {
                  searchParams: { businessId },
                }),
              ),
            );

            const deletedProductIds = productIds.filter(
              (_, index) => results[index]?.deleted,
            );
            const blockedResult = results.find((result) => !result?.deleted);

            setProducts((prev) =>
              prev.filter((item) => !deletedProductIds.includes(item.id)),
            );

            setSelectedProductIds([]);
            setIsSelectMode(false);

            showMessage?.(
              blockedResult?.message || "상품이 삭제되었습니다.",
            );
          } catch (error) {
            if (error?.response?.status === 409) {
              showMessage?.(
                "판매 또는 손실 이력이 있는 상품은 삭제할 수 없습니다. 상품을 판매 중지로 변경해 주세요.",
              );
              return;
            }

            console.error(error);
            showMessage?.("상품 삭제에 실패했습니다.");
          }
        };

        const deleteIngredient = async (ingredient) => {
          if (!ingredient?.id) return;

          try {
            await apiClient.delete(`/product/ingredients/${ingredient.id}`, {
              searchParams: { businessId },
            });

            setProductIngredients((prev) =>
              prev.filter((item) => item.id !== ingredient.id),
            );

            setProducts((prev) =>
              prev.map((product) => ({
                ...product,
                ingredients:
                  product.ingredients?.filter((item) => item.id !== ingredient.id) || [],
              })),
            );

            showMessage?.("재료가 삭제되었습니다.");
          } catch (error) {
            console.error(error);
            showMessage?.("재료 삭제에 실패했습니다.");
          }
        };

const toggleIngredientInForm = (ingredient) => {
  const ingredientId = ingredient.ingredientId || ingredient.id;

  setProductForm((prev) => {
    const exists = prev.ingredients.some(
      (item) => (item.ingredientId || item.id) === ingredientId,
    );

    const nextIngredients = exists
      ? prev.ingredients.filter(
          (item) => (item.ingredientId || item.id) !== ingredientId,
        )
      : [...prev.ingredients, {
          ...ingredient,
          ingredientId,
          quantity: "",
          unit: ingredient.baseUnit || ingredient.unit,
        }];

    const nextCostPrice = nextIngredients.reduce(
      (sum, item) => sum + calculateRecipeCost(item),
      0,
    );

    return {
      ...prev,
      ingredients: nextIngredients,
      costPrice: nextCostPrice,
    };
  });
};

  if (
  page !== "product-list" &&
  page !== "product-register" &&
  page !== "product-detail" &&
  page !== "product-category"
) {
  return null;
}

  return (
    <>
      <Screen
        title="상품 관리"
        subtitle="상품 가격, 원가, 마진과 판매 상태를 한 화면에서 관리합니다."
      >
        <section className="card new-design-section ledger-detail-summary summary-card-grid five-cards">
          <div>
            <small>전체 상품</small>
            <b>{products.length}개</b>
          </div>
          <div>
            <small>판매 중</small>
            <b className="sales-color">
              {products.filter((p) => p.status === "판매 중").length}개
            </b>
          </div>
          <div>
            <small>중단 상품</small>
            <b className="loss-color">
              {products.filter((p) => p.status === "판매 중지").length}개
            </b>
          </div>
          <div>
            <small>평균 마진율</small>
            <b>
              {products.length
                ? (
                    products.reduce(
                      (sum, product) => sum + Number(product.marginRate || 0),
                      0,
                    ) / products.length
                  ).toFixed(1)
                : 0}
              %
            </b>
          </div>
          <div>
            <small>목표 마진율</small>
            <b style={{ color: "#8B4513" }}>{targetMarginRate}%</b>
          </div>
        </section>

        <section className="card new-design-section">
          <div className="section-heading-row">
            <div>
              <h3>상품 목록</h3>
              {recommendedCategories.length > 0 && (
                <div className="recommendation-row">
                  {recommendedCategories.map((category) => (
                    <span key={category}>{category}</span>
                  ))}
                </div>
              )}
            </div>

            <div className="custom-button-group">
              {isSelectMode && (
                <button
                  className="custom-btn btn-ghost"
                  onClick={() => {
                    setIsSelectMode(false);
                    setSelectedProductIds([]);
                  }}
                >
                  취소
                </button>
              )}

              <button
                className="custom-btn btn-ghost"
                onClick={() => ctx.go("ingredient-list")}
                disabled={isSelectMode}
              >
                재료 관리
              </button>

              <button
                className="custom-btn btn-ghost"
                onClick={() => setCategoryManageOpen(true)}
                disabled={isSelectMode}
              >
                카테고리 관리
              </button>

              <button
                className="custom-btn btn-primary-solid"
                onClick={async () => {
                    await fetchProductIngredients();
                    openCreateEditor();
                  }}
                disabled={isSelectMode}
              >
                상품 등록
              </button>

              <button
                className={`custom-btn ${
                  isSelectMode ? "btn-danger-solid" : "btn-danger-outline"
                }`}
                onClick={handleBulkDeleteClick}
              >
                {isSelectMode
                  ? `삭제 선택 완료 (${selectedProductIds.length})`
                  : "선택 삭제"}
              </button>
            </div>
          </div>

          <div className="ledger-detail-filters-container">
            <select
              value={productCategoryFilter || "전체"}
              onChange={(e) => {
                setProductCategoryFilter(e.target.value);
                setProductKeyword("");
                setProductPage(1);
              }}
            >
              <option value="전체">전체 카테고리</option>
              {productCategories.map((category) => {
                const categoryName = getCategoryName(category);

                return (
                  <option key={category.id || categoryName} value={categoryName}>
                    {categoryName}
                  </option>
                );
              })}
            </select>

            <select
              value={searchQuery}
              onChange={(e) => {
                const value = e.target.value;
                setProductKeyword(value);
                setProductPage(1);
              }}
            >
              <option value="">전체 상품</option>
              {products
                .filter(
                  (product) =>
                    !productCategoryFilter ||
                    productCategoryFilter === "전체" ||
                    product.category === productCategoryFilter,
                )
                .map((product) => (
                  <option key={product.id} value={product.name}>
                    {product.name}
                  </option>
                ))}
            </select>

            <input
              className="custom-filter-input"
              value={searchQuery}
              onChange={(e) => {
                const value = e.target.value;
                setProductKeyword(value);
                setProductPage(1);
              }}
              placeholder="또는 상품명 직접 입력 검색"
            />

            <select
              value={productStatusFilter}
              onChange={(e) => {
                setProductStatusFilter(e.target.value);
                setProductPage(1);
              }}
            >
              <option value="전체">전체 상태</option>
              <option value="판매 중">판매 중</option>
              <option value="판매 중지">판매 중지</option>
            </select>

            <button className="custom-btn btn-filter-reset" onClick={handleResetFilters}>
              필터 초기화
            </button>
          </div>

          <div className="modern-list-container">
            {pagedProducts.length === 0 ? (
              <div className="empty-list">조회된 상품이 없습니다.</div>
            ) : (
              pagedProducts.map((product) => {
                const isChecked = selectedProductIds.includes(product.id);

                return (
                  <div
                    key={product.id}
                    className={`modern-list-item ${
                      isSelectMode ? "clickable-mode" : ""
                    } ${isChecked ? "item-selected" : ""}`}
                    onClick={() => isSelectMode && toggleProductSelection(product.id)}
                  >
                    {isSelectMode && (
                      <div
                        className="custom-checkbox-container"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleProductSelection(product.id)}
                          className="real-hidden-checkbox"
                        />
                        <div
                          className={`custom-checkbox-ui ${
                            isChecked ? "checked" : ""
                          }`}
                        />
                      </div>
                    )}

                    <div className="item-body">
                      <div className="item-main-info">
                        <span
                          className={`badge ${
                            product.status === "판매 중"
                              ? "channel-badge"
                              : "loss-badge"
                          }`}
                        >
                          {product.category}
                        </span>

                        <div className="product-identity">
                          <strong className="item-title">{product.name}</strong>

                            <span className="item-subtext">
                              재료:{" "}
                                {product.ingredients?.length
                                  ? product.ingredients.map(getIngredientName).join(", ")
                                  : "등록된 재료 없음"}
                            </span>
                        </div>
                      </div>

                      <div className="item-metrics-info">
                        <div className="metric-group">
                          <small>판매가</small>
                          <span className="metric-val">
                            {Number(product.salePrice || 0).toLocaleString()}원
                          </span>
                        </div>

                        <div className="metric-group">
                          <small>원가</small>
                          <span className="metric-val sub-val">
                            {Number(product.costPrice || 0).toLocaleString()}원
                          </span>
                        </div>

                        <div className="metric-group">
                          <small>마진액</small>
                          <span className="metric-val">
                            {(
                              Number(product.salePrice || 0) -
                              Number(product.costPrice || 0)
                            ).toLocaleString()}
                            원
                          </span>
                        </div>

                        <div className="metric-group">
                          <small>마진율</small>
                          <span
                            className={`item-price ${
                              Number(product.marginRate || 0) < targetMarginRate
                                ? "expense-color"
                                : "sales-color"
                            }`}
                          >
                            {product.marginRate || 0}%
                          </span>
                        </div>
                      </div>

                      {!isSelectMode && (
                        <div
                          className="item-right-actions"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            className={`status-toggle-btn ${
                              product.status === "판매 중" ? "on" : ""
                            }`}
                            onClick={() => toggleProductStatus(product)}
                          >
                            {product.status}
                          </button>

                          <div className="action-button-divider" />

                          <button
                            className="custom-btn btn-small-ghost"
                            onClick={async () => {
                            const ingredientList = await fetchProductIngredients();
                            openEditEditor(product, ingredientList);
                          }}
                          >
                            수정
                          </button>

                          <button
                            className="custom-btn btn-small-danger"
                            onClick={() =>
                              requestConfirm({
                                title: "상품 삭제",
                                message: `${product.name} 상품을 삭제하시겠습니까?`,
                                confirmLabel: "삭제",
                                onConfirm: () => deleteProducts([product.id]),
                              })
                            }
                          >
                            삭제
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <Pagination
            page={productPage}
            totalPages={totalProductPages}
            onChange={setProductPage}
            ariaLabel="상품 목록 페이지 이동"
          />
        </section>
      </Screen>

      {editorOpen && (
        <div className="product-layer">
          <div className="product-panel product-editor-panel">
            <div className="product-panel-header">
              <h3>{editorMode === "create" ? "상품 등록" : "상품 수정"}</h3>
              <button onClick={closeEditor}>×</button>
            </div>

            <div className="product-editor-layout">
              <section className="product-editor-section product-details-section">
                <h4 className="product-editor-section-title">
                  {editorMode === "create" ? "상품 등록" : "상품 수정"}
                </h4>
                <div className="product-form-grid">
              <label>
                상품명
                <input
                  value={productForm.name}
                  onChange={(e) =>
                    setProductForm((prev) => ({
                      ...prev,
                      name: e.target.value,
                    }))
                  }
                  placeholder="상품명을 입력하세요"
                />
              </label>

              <label>
                카테고리
                <select
                  value={productFormCategory}
                  onChange={(e) =>
                    setProductForm((prev) => ({
                      ...prev,
                      category: e.target.value,
                    }))
                  }
                >
                 {productCategories.map((category) => {
                      const categoryName = getCategoryName(category);

                      return (
                        <option key={category.id || categoryName} value={categoryName}>
                          {categoryName}
                        </option>
                      );
                    })}
                </select>
              </label>

              <label>
                판매가
                <input
                  type="number"
                  min="0"
                  value={productForm.salePrice}
                  onChange={(e) =>
                    setProductForm((prev) => ({
                      ...prev,
                      salePrice: Number(e.target.value) || 0,
                    }))
                  }
                />
              </label>

              <label>
                원가
                <input
                  type="number"
                  min="0"
                  value={productForm.costPrice}
                  readOnly
                />
              </label>

              <label>
                판매 상태
                <select
                  value={productForm.status}
                  onChange={(e) =>
                    setProductForm((prev) => ({
                      ...prev,
                      status: e.target.value,
                    }))
                  }
                >
                  <option value="판매 중">판매 중</option>
                  <option value="판매 중지">판매 중지</option>
                </select>
              </label>
                </div>

                <div className="product-editor-summary">
              <div>
                <small>예상 마진액</small>
                <b>
                  {(
                    Number(productForm.salePrice || 0) -
                    Number(productForm.costPrice || 0)
                  ).toLocaleString()}
                  원
                </b>
              </div>
              <div>
                <small>예상 마진율</small>
                <b
                  className={
                    Number(marginRate) < targetMarginRate
                      ? "expense-color"
                      : "sales-color"
                  }
                >
                  {marginRate}%
                </b>
              </div>
              <div>
                <small>목표 기준 권장 판매가</small>
                <b>{recommendedSalePrice.toLocaleString()}원</b>
              </div>
                </div>
              </section>

              <section className="product-editor-section product-ingredient-box">
              <h4>사용 재료</h4>
              <p className="ingredient-help">
                등록된 재료를 눌러 추가하거나 선택을 해제해 제거하세요. 선택한 재료에는 상품 1개를 만드는 데 필요한 사용량과 단위를 입력합니다.
              </p>
              <div className="chip-row">
                {productIngredients.map((ingredient) => {
                      const ingredientName = getIngredientName(ingredient);
                      const selected = productForm.ingredients.some((item) =>
                        String(item.ingredientId || item.id) === String(ingredient.id) ||
                        getIngredientName(item) === ingredientName,
                      );

                      return (
                        <button
                          key={ingredient.id || ingredientName}
                          type="button"
                          className={`chip-btn ${selected ? "selected" : ""}`}
                          onClick={() => toggleIngredientInForm(ingredient)}
                        >
                          {ingredientName}
                          {ingredient.totalPrice ? ` (${Number(ingredient.totalPrice).toLocaleString()}원)` : ""}
                        </button>
                      );
                    })}
                {productIngredients.length === 0 && (
                  <span className="empty-chip">등록된 재료가 없습니다. 먼저 재료 관리에서 재료를 등록해주세요.</span>
                )}
              </div>
              {productForm.ingredients.map((ingredient) => {
                const ingredientId = ingredient.ingredientId || ingredient.id;
                return (
                  <div className="recipe-row" key={ingredientId}>
                    <div className="recipe-name"><span>재료명</span><b>{getIngredientName(ingredient)}</b></div>
                    <label><span>1개당 사용량</span><input
                      type="number" min="0" step="any" value={ingredient.quantity}
                      onChange={(e) => updateRecipeIngredient(ingredientId, "quantity", e.target.value)}
                      placeholder="예: 20"
                    /></label>
                    <label><span>사용 단위</span><select
                      value={ingredient.unit}
                      onChange={(e) => updateRecipeIngredient(ingredientId, "unit", e.target.value)}
                    >
                      {(ingredient.baseUnit === "ml" || ["L", "ml"].includes(ingredient.unit)) && <>
                        <option value="ml">ml</option><option value="L">L</option>
                      </>}
                      {(ingredient.baseUnit === "g" || ["kg", "g"].includes(ingredient.unit)) && <>
                        <option value="g">g</option><option value="kg">kg</option>
                      </>}
                      {(ingredient.baseUnit === "개" || ingredient.unit === "개") && <option value="개">개</option>}
                    </select></label>
                    <button type="button" className="recipe-remove" onClick={() => toggleIngredientInForm(ingredient)}>제거</button>
                  </div>
                );
              })}
              </section>
            </div>

            <div className="product-panel-actions">
              <button className="custom-btn btn-ghost" onClick={closeEditor}>
                취소
              </button>
              <button className="custom-btn btn-primary-solid" onClick={saveProduct}>
                {editorMode === "create" ? "등록" : "수정 완료"}
              </button>
            </div>
          </div>
        </div>
      )}

      {categoryManageOpen && (
        <div className="product-layer">
          <div className="product-panel small-panel">
            <div className="product-panel-header">
              <h3>카테고리 관리</h3>
              <button onClick={() => setCategoryManageOpen(false)}>×</button>
            </div>

            <div className="recommendation-row manage-recommendations">
              {recommendedCategories.map((category) => (
                <span key={category}>{category}</span>
              ))}
            </div>

            <div className="inline-add-row">
              <input
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                placeholder="새 카테고리 입력"
              />
              <button className="custom-btn btn-primary-solid" onClick={addCategory}>
                추가
              </button>
            </div>

            <div className="manage-list">
              {productCategories.map((category) => {
                  const categoryName = getCategoryName(category);

                  return (
                    <div className="management-row" key={category.id || categoryName}>
                      <b>{categoryName}</b>
                      <button
                        className="custom-btn btn-small-danger"
                        onClick={() => deleteCategory(category)}
                      >
                        삭제
                      </button>
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
      )}

      {ingredientManageOpen && (
        <div className="product-layer">
          <div className="product-panel small-panel">
            <div className="product-panel-header">
              <h3> 전체 재료 관리</h3>
              <button
                    onClick={() => {
                      setIngredientManageOpen(false);
                      setIngredientTargetProduct(null);
                      setNewIngredientName("");
                      setNewIngredientPrice(0);
                      setNewIngredientQuantity("");
                      setNewIngredientUnit("");
                      setNewIngredientStockCount(0);
                      setEditingIngredientId(null);
                    }}
                  >
                    ×
                  </button>
                </div>

            <div className="ingredient-add-grid">
              <label><span>재료명</span><small>구매한 재료의 이름</small><input
                value={newIngredientName}
                onChange={(e) => setNewIngredientName(e.target.value)}
                placeholder="예: 원두"
              /></label>
              <label><span>총 구매 가격</span><small>아래 구매 수량 전체의 가격</small><input
                type="number"
                min="0"
                step="1"
                value={newIngredientPrice}
                onChange={(e) => setNewIngredientPrice(e.target.value)}
                placeholder="예: 30000"
              /></label>
              <label><span>구매 수량</span><small>한 묶음에 들어 있는 총량</small><input
                type="number"
                min="0"
                step="any"
                value={newIngredientQuantity}
                onChange={(e) => setNewIngredientQuantity(e.target.value)}
                placeholder="예: 1"
              /></label>
              <label><span>구매 단위</span><small>kg, g, ml, L, 개 등</small><input
                value={newIngredientUnit}
                onChange={(e) => setNewIngredientUnit(e.target.value)}
                placeholder="예: kg"
              /></label>
              <label><span>재고 개수</span><small>현재 보유 중인 묶음 개수</small><input
                type="number"
                min="0"
                step="1"
                value={newIngredientStockCount}
                onChange={(e) => setNewIngredientStockCount(e.target.value)}
                placeholder="예: 3"
              /></label>
              <button className="custom-btn btn-primary-solid" onClick={addIngredient}>
                {editingIngredientId ? "변경" : "추가"}
              </button>
            </div>

            <div className="ingredient-list-divider" />
            <h4 className="ingredient-list-title">등록된 재료</h4>
                <div className="manage-list">
                {productIngredients.map((ingredient) => (
                  <div className="management-row" key={ingredient.id || ingredient.ingredientName}>
                    <b>{ingredient.ingredientName}</b>
                    <span>
                      {Number(ingredient.totalPrice || 0).toLocaleString()}원
                      {ingredient.quantity ? ` / ${ingredient.quantity}${ingredient.unit || ""}` : ""}
                      {` × ${ingredient.stockCount || 0}개`}
                    </span>
                    <button className="custom-btn" onClick={() => editIngredient(ingredient)}>
                      가격 변경
                    </button>
                    <button
                      className="custom-btn btn-small-danger"
                      onClick={() => deleteIngredient(ingredient)}
                    >
                      삭제
                    </button>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      <style>{`
        .section-heading-row {
          display: flex !important;
          justify-content: space-between !important;
          align-items: flex-start !important;
          margin-bottom: 20px !important;
          gap: 16px;
        }

        .recommendation-row {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
          margin-top: 6px;
          max-width: 520px;
        }

        .recommendation-row span {
          padding: 3px 8px;
          border-radius: 999px;
          background: #f1f7ef;
          color: #2f7d45;
          font-size: 11px;
          font-weight: 800;
          white-space: nowrap;
        }

        .custom-button-group {
          display: flex !important;
          gap: 8px !important;
          align-items: center !important;
          flex-wrap: wrap;
          justify-content: flex-end;
        }

        .custom-btn {
          height: 36px !important;
          padding: 0 16px !important;
          font-size: 14px !important;
          font-weight: 600 !important;
          border-radius: 6px !important;
          box-sizing: border-box !important;
          display: inline-flex !important;
          align-items: center !important;
          justify-content: center !important;
          cursor: pointer !important;
          transition: all 0.2s ease;
          border: 1px solid transparent;
        }

        .btn-ghost {
          background-color: #f7f5f0 !important;
          border: 1px solid #e1d8c5 !important;
          color: #4a3e3d !important;
        }

        .btn-ghost:disabled {
          opacity: 0.4 !important;
          cursor: not-allowed !important;
        }

        .btn-primary-solid {
          background-color: #8B4513 !important;
          color: #ffffff !important;
        }

        .btn-danger-outline {
          background-color: #ffffff !important;
          border: 1px solid #d9534f !important;
          color: #d9534f !important;
        }

        .btn-danger-solid {
          background-color: #d9534f !important;
          color: #ffffff !important;
        }

        .btn-filter-reset {
          background-color: #f5f0e6 !important;
          border: 1px solid #dcd3c1 !important;
          color: #7a6e67 !important;
          font-size: 13px !important;
          height: 38px !important;
        }

        .btn-small-ghost {
          height: 28px !important;
          padding: 0 10px !important;
          font-size: 12px !important;
          background-color: #fcfbfa !important;
          border: 1px solid #e6dec9 !important;
          color: #4a3b32 !important;
          border-radius: 4px !important;
        }

        .btn-small-danger {
          height: 28px !important;
          padding: 0 10px !important;
          font-size: 12px !important;
          background-color: transparent !important;
          color: #d9534f !important;
          border: none !important;
          font-weight: 600 !important;
        }

        .ledger-detail-summary.card {
          display: flex;
          justify-content: space-between;
          padding: 20px 24px;
          margin-bottom: 20px;
        }

        .ledger-detail-summary > div {
          display: flex;
          flex-direction: column;
          gap: 4px;
          flex: 1;
          text-align: center;
          border-right: 1px solid #f3ede4;
        }

        .ledger-detail-summary > div:last-child {
          border-right: none;
        }

        .ledger-detail-summary small {
          font-size: 12px;
          color: #8c827e;
        }

        .ledger-detail-summary b {
          font-size: 18px;
          color: #2b2524;
          font-weight: 700;
        }

        .ledger-detail-filters-container {
          display: flex;
          gap: 10px;
          padding: 4px 0 16px 0;
          align-items: center;
          background: transparent !important;
          border: none !important;
        }

        .custom-filter-input {
          flex: 2;
          height: 38px;
          padding: 0 12px;
          border: 1px solid #c8beaa;
          border-radius: 6px;
          font-size: 14px;
          background-color: #ffffff;
          box-sizing: border-box;
          color: #2b2524;
        }

        .custom-filter-input:focus {
          outline: none;
          border-color: #8B4513;
        }

        .ledger-detail-filters-container select {
          flex: 1;
          height: 38px;
          border: 1px solid #c8beaa;
          border-radius: 6px;
          padding: 0 8px;
          background-color: #ffffff;
          font-size: 13px;
          color: #2b2524;
        }

        .modern-list-container {
          display: flex;
          flex-direction: column;
          gap: 10px;
          margin-top: 4px;
          margin-bottom: 20px;
        }

        .modern-list-item {
          display: flex;
          align-items: center;
          padding: 14px 20px;
          background-color: #fdfcfb;
          border: 1px solid #f0eae1;
          border-radius: 10px;
          transition: all 0.2s ease;
          box-sizing: border-box;
        }

        .modern-list-item.clickable-mode {
          cursor: pointer;
        }

        .modern-list-item.clickable-mode:hover {
          background-color: #f7f4ee;
          border-color: #dcd3c1;
        }

        .modern-list-item.item-selected {
          background-color: #fff5f5 !important;
          border-color: #ffcccc !important;
        }

        .item-body {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex: 1;
          width: 100%;
        }

        .item-main-info {
          display: flex;
          align-items: center;
          gap: 14px;
          flex: 1.5;
        }

        .product-identity {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .item-title {
          font-size: 15px;
          color: #2b2524;
          font-weight: 600;
        }

        .item-subtext {
          font-size: 11px;
          color: #a19794;
        }

        .item-metrics-info {
          display: flex;
          align-items: center;
          gap: 24px;
          flex: 2.5;
          justify-content: flex-end;
          padding-right: 24px;
        }

        .metric-group {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 2px;
          min-width: 70px;
        }

        .metric-group small {
          font-size: 11px;
          color: #8c827e;
        }

        .metric-val {
          font-size: 13px;
          color: #2b2524;
          font-weight: 500;
        }

        .metric-val.sub-val {
          color: #8c827e;
        }

        .item-price {
          font-size: 14px;
          font-weight: 700;
        }

        .sales-color {
          color: #2e7d32 !important;
        }

        .expense-color {
          color: #c62828 !important;
        }

        .loss-color {
          color: #e65100 !important;
        }

        .badge {
          padding: 4px 8px;
          border-radius: 4px;
          font-size: 11px;
          font-weight: bold;
          white-space: nowrap;
        }

        .channel-badge {
          background-color: #e8f5e9;
          color: #2e7d32;
        }

        .loss-badge {
          background-color: #fff3e0;
          color: #e65100;
        }

        .empty-list {
          text-align: center;
          padding: 40px 0;
          color: #a19794;
          font-size: 14px;
        }

        .custom-checkbox-container {
          position: relative;
          width: 20px;
          height: 20px;
          margin-right: 14px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .real-hidden-checkbox {
          position: absolute;
          width: 100% !important;
          height: 100% !important;
          opacity: 0 !important;
          margin: 0 !important;
          z-index: 2;
          cursor: pointer;
        }

        .custom-checkbox-ui {
          width: 18px;
          height: 18px;
          border: 2px solid #c8beaa;
          border-radius: 4px;
          background-color: #ffffff;
          box-sizing: border-box;
          transition: all 0.15s ease;
          z-index: 1;
        }

        .custom-checkbox-ui.checked {
          background-color: #d9534f;
          border-color: #d9534f;
          position: relative;
        }

        .custom-checkbox-ui.checked::after {
          content: '';
          position: absolute;
          left: 4px;
          top: 1px;
          width: 4px;
          height: 7px;
          border: solid white;
          border-width: 0 2px 2px 0;
          transform: rotate(45deg);
        }

        .status-toggle-btn {
          height: 28px;
          min-width: 75px;
          border-radius: 14px;
          border: 1px solid #c8beaa;
          background-color: #ffffff;
          color: #6d625e;
          font-size: 12px;
          font-weight: bold;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .status-toggle-btn.on {
          background-color: #e8f5e9;
          color: #2e7d32;
          border-color: #a5d6a7;
        }

        .item-right-actions {
          display: flex;
          align-items: center;
          gap: 6px;
          margin-left: 12px;
        }

        .action-button-divider {
          width: 1px;
          height: 16px;
          background-color: #e6dec9;
          margin: 0 4px;
        }

        .product-layer {
          position: fixed !important;
          inset: 0 !important;
          z-index: 99999 !important;
          background: rgba(0, 0, 0, 0.45) !important;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 24px;
        }

        .product-panel {
          width: 620px;
          max-width: 100%;
          background: #fffdf9;
          border-radius: 16px;
          padding: 24px;
          box-shadow: 0 18px 50px rgba(0, 0, 0, 0.18);
          border: 1px solid #eadfca;
        }

        .product-editor-panel {
          width: min(1120px, calc(100vw - 48px));
          max-height: calc(100vh - 48px);
          box-sizing: border-box;
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }

        .product-editor-layout {
          display: grid;
          grid-template-columns: minmax(360px, 0.9fr) minmax(520px, 1.25fr);
          gap: 20px;
          min-height: 0;
          overflow-y: auto;
          padding: 2px 4px 4px 2px;
        }

        .product-editor-section {
          min-width: 0;
          padding: 20px;
          border: 1px solid #eadfca;
          border-radius: 14px;
          background: #fff;
        }

        .product-editor-section-title {
          margin: 0 0 16px;
          color: #4a3b32;
          font-size: 16px;
        }

        .small-panel {
          width: 460px;
        }

        .product-panel-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 18px;
        }

        .product-panel-header h3 {
          margin: 0;
          font-size: 20px;
          color: #8B4513;
        }

        .product-panel-header button {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          border: none;
          background: #f4eadc;
          color: #4a3b32;
          cursor: pointer;
          font-size: 20px;
          line-height: 1;
        }

        .product-form-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 14px;
        }

        .product-form-grid label {
          display: flex;
          flex-direction: column;
          gap: 6px;
          font-size: 13px;
          font-weight: 700;
          color: #6d625e;
        }

        .product-form-grid input,
        .product-form-grid select,
        .inline-add-row input {
          height: 40px;
          border: 1px solid #c8beaa;
          border-radius: 8px;
          padding: 0 12px;
          box-sizing: border-box;
          font-size: 14px;
          background: #ffffff;
          color: #2b2524;
        }

        .product-editor-summary {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 10px;
          margin-top: 18px;
        }

        .product-editor-summary > div {
          border: 1px solid #f0e5d2;
          background: #fffaf2;
          border-radius: 10px;
          padding: 12px;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .product-editor-summary small {
          color: #8c827e;
          font-size: 12px;
        }

        .product-editor-summary b {
          font-size: 16px;
          color: #2b2524;
        }

        .product-ingredient-box {
          margin: 0;
        }

        .recipe-row {
          display: grid;
          grid-template-columns: minmax(120px, 1fr) minmax(140px, 1fr) minmax(110px, .7fr) auto;
          gap: 12px;
          align-items: end;
          margin-top: 10px;
          padding: 14px;
          border: 1px solid #eee7dc;
          border-radius: 10px;
          background: #fcfbf8;
        }

        .ingredient-help { margin: -4px 0 12px; color: #81756e; font-size: 13px; line-height: 1.5; }
        .recipe-row label, .recipe-name { display: flex; flex-direction: column; gap: 6px; }
        .recipe-row label > span, .recipe-name > span { color: #81756e; font-size: 12px; font-weight: 700; }
        .recipe-row input, .recipe-row select { width: 100%; height: 40px; box-sizing: border-box; }
        .recipe-row select {
        font-size: 12px;
        padding: 0 32px 0 12px;
        }
        .recipe-remove { height: 40px; padding: 0 12px; border: 1px solid #e2b8b5; border-radius: 7px; background: #fff; color: #b64b45; cursor: pointer; }

        .product-ingredient-box h4 {
          margin: 0 0 10px 0;
          color: #4a3b32;
        }

        .chip-row {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }

        .chip-btn {
          border: 1px solid #d8ccb8;
          background: #fff;
          color: #5f534d;
          border-radius: 999px;
          padding: 7px 12px;
          font-size: 13px;
          cursor: pointer;
        }

        .chip-btn.selected {
          background: #e8f5e9;
          border-color: #a5d6a7;
          color: #2e7d32;
          font-weight: 800;
        }

        .empty-chip {
          font-size: 13px;
          color: #a19794;
        }

        .product-panel-actions {
          display: flex;
          justify-content: flex-end;
          gap: 8px;
          margin-top: 24px;
        }

        @media (max-width: 960px) {
          .product-editor-panel {
            width: min(680px, calc(100vw - 32px));
            max-height: calc(100vh - 32px);
          }

          .product-editor-layout {
            grid-template-columns: 1fr;
          }
        }

        .inline-add-row {
          display: flex;
          gap: 8px;
          margin: 16px 0;
        }

        .ingredient-add-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 16px;
          margin: 16px 0;
          align-items: end;
        }

        .ingredient-add-grid label { display: flex; flex-direction: column; gap: 5px; color: #4a3b32; font-size: 13px; font-weight: 700; }
        .ingredient-add-grid label small { min-height: 18px; color: #948983; font-size: 11px; font-weight: 400; }
        .ingredient-add-grid .custom-btn { grid-column: 1 / -1; justify-self: flex-end; min-width: 100px; }
        .ingredient-list-divider { height: 1px; background: #e8e1d6; margin: 22px 0 16px; }
        .ingredient-list-title { margin: 0 0 12px; color: #4a3b32; }

        .ingredient-add-grid input {
          width: 100%;
          min-width: 0;
          height: 40px;
          border: 1px solid #c8beaa;
          border-radius: 8px;
          padding: 0 12px;
          box-sizing: border-box;
          font-size: 14px;
          background: #ffffff;
          color: #2b2524;
        }

        @media (max-width: 760px) {
          .ingredient-add-grid {
            grid-template-columns: 1fr 1fr;
          }

          .ingredient-add-grid .custom-btn {
            grid-column: 1 / -1;
          }
          .recipe-row { grid-template-columns: 1fr 1fr; }
        }

        .inline-add-row input {
          flex: 1;
        }

        .manage-list {
          display: flex;
          flex-direction: column;
          gap: 8px;
          max-height: 360px;
          overflow-y: auto;
        }

        .management-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          border: 1px solid #f0e5d2;
          background: #fffaf2;
          padding: 10px 12px;
          border-radius: 8px;
        }

        .manage-recommendations {
          max-width: none;
          margin-bottom: 8px;
        }


        /* targeted: product list alignment and long-content safety */
        .modern-list-item { min-width: 0; }
        .modern-list-item .item-body,
        .modern-list-item .item-main-info,
        .modern-list-item .product-identity { min-width: 0; }
        .modern-list-item .product-identity { flex: 1 1 auto; }
        .modern-list-item .item-title {
          display: block;
          max-width: 100%;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .modern-list-item .item-subtext {
          display: block;
          max-width: min(520px, 48vw);
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .modern-list-item .item-right-actions {
          flex: 0 0 auto;
          white-space: nowrap;
        }
        .modern-list-item .item-right-actions button { white-space: nowrap; }
        .custom-checkbox-container {
          flex: 0 0 16px;
          width: 16px;
          height: 16px;
          margin-right: 12px;
        }
        .custom-checkbox-ui { width: 16px; height: 16px; border-width: 1.5px; }
        .custom-checkbox-ui.checked::after { left: 4px; top: 1px; width: 3px; height: 6px; }

      `}</style>
    </>
  );
}
