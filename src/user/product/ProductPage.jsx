import { useEffect, useMemo, useState } from "react";

export default function ProductListScreen({ ctx }) {
  const {
    Pagination,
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
    requestConfirm,
    showMessage,
  } = ctx;

  const [hoveredProductId, setHoveredProductId] = useState(null);
  const [searchQuery, setSearchQuery] = useState(productKeyword || "");

  const [isSelectMode, setIsSelectMode] = useState(false);
  const [selectedProductIds, setSelectedProductIds] = useState([]);

  const [editorOpen, setEditorOpen] = useState(false);
  const [editorMode, setEditorMode] = useState("create");
  const [editingProductId, setEditingProductId] = useState(null);

  const [categoryManageOpen, setCategoryManageOpen] = useState(false);
  const [ingredientManageOpen, setIngredientManageOpen] = useState(false);

  const emptyForm = {
    name: "",
    category: productCategories?.[0] || "",
    salePrice: 0,
    costPrice: 0,
    status: "판매 중",
    ingredients: [],
  };

  const [productForm, setProductForm] = useState(emptyForm);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [newIngredientName, setNewIngredientName] = useState("");

  useEffect(() => {
    setSearchQuery(productKeyword || "");
  }, [productKeyword]);

  useEffect(() => {
    if (!productForm.category && productCategories?.length > 0) {
      setProductForm((prev) => ({
        ...prev,
        category: productCategories[0],
      }));
    }
  }, [productCategories]);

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
        return ["추천1", "추천2", "추천3", "추천4", "추천5"];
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

  const pagedProducts = finalFilteredProducts.slice(
    (productPage - 1) * 10,
    productPage * 10,
  );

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
    setEditorMode("create");
    setEditingProductId(null);
    setProductForm({
      ...emptyForm,
      category: productCategories?.[0] || "",
    });
    setEditorOpen(true);
  };

  const openEditEditor = (product) => {
    setEditorMode("edit");
    setEditingProductId(product.id);
    setProductForm({
      name: product.name || "",
      category: product.category || productCategories?.[0] || "",
      salePrice: product.salePrice || 0,
      costPrice: product.costPrice || 0,
      status: product.status || "판매 중",
      ingredients: product.ingredients || [],
    });
    setEditorOpen(true);
  };

  const closeEditor = () => {
    setEditorOpen(false);
    setEditingProductId(null);
    setProductForm(emptyForm);
  };

  const saveProduct = () => {
    if (!productForm.name.trim()) {
      showMessage?.("상품명을 입력해주세요.");
      return;
    }

    if (!productForm.category) {
      showMessage?.("카테고리를 선택해주세요.");
      return;
    }

    const normalizedItem = {
      ...productForm,
      name: productForm.name.trim(),
      salePrice: Number(productForm.salePrice) || 0,
      costPrice: Number(productForm.costPrice) || 0,
      marginRate: Number(marginRate),
    };

    if (editorMode === "create") {
      setProducts((prev) => [
        ...prev,
        {
          ...normalizedItem,
          id: `PROD-${String(prev.length + 1).padStart(3, "0")}`,
        },
      ]);
    } else {
      setProducts((prev) =>
        prev.map((product) =>
          product.id === editingProductId
            ? {
                ...product,
                ...normalizedItem,
              }
            : product,
        ),
      );
    }

    closeEditor();
  };

  const toggleProductSelection = (id) => {
    setSelectedProductIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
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
      onConfirm: () => {
        setProducts((prev) =>
          prev.filter((item) => !selectedProductIds.includes(item.id)),
        );
        setIsSelectMode(false);
        setSelectedProductIds([]);
      },
    });
  };

  const handleResetFilters = () => {
    setProductCategoryFilter("전체");
    setSearchQuery("");
    setProductKeyword("");
    setProductStatusFilter("전체");
    setProductPage(1);
  };

  const addCategory = () => {
    const value = newCategoryName.trim();

    if (!value) return;

    if (productCategories.includes(value)) {
      showMessage?.("이미 존재하는 카테고리입니다.");
      return;
    }

    setProductCategories?.((prev) => [...prev, value]);
    setNewCategoryName("");
  };

  const deleteCategory = (category) => {
    const usingCategory = products.some((product) => product.category === category);

    if (usingCategory) {
      showMessage?.("사용 중인 카테고리는 삭제할 수 없습니다.");
      return;
    }

    setProductCategories?.((prev) => prev.filter((item) => item !== category));
  };

  const addIngredient = () => {
    const value = newIngredientName.trim();

    if (!value) return;

    if (productIngredients.includes(value)) {
      showMessage?.("이미 존재하는 재료입니다.");
      return;
    }

    setProductIngredients?.((prev) => [...prev, value]);
    setNewIngredientName("");
  };

  const deleteIngredient = (ingredient) => {
    setProductIngredients?.((prev) => prev.filter((item) => item !== ingredient));

    setProducts((prev) =>
      prev.map((product) => ({
        ...product,
        ingredients: product.ingredients?.filter((item) => item !== ingredient) || [],
      })),
    );
  };

  const toggleIngredientInForm = (ingredient) => {
    setProductForm((prev) => {
      const exists = prev.ingredients.includes(ingredient);

      return {
        ...prev,
        ingredients: exists
          ? prev.ingredients.filter((item) => item !== ingredient)
          : [...prev.ingredients, ingredient],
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
              <div className="recommendation-row">
                {recommendedCategories.map((category) => (
                  <span key={category}>{category}</span>
                ))}
              </div>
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
                onClick={() => setIngredientManageOpen(true)}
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
                onClick={openCreateEditor}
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
                setSearchQuery("");
                setProductKeyword("");
                setProductPage(1);
              }}
            >
              <option value="전체">전체 카테고리</option>
              {productCategories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>

            <select
              value={searchQuery}
              onChange={(e) => {
                const value = e.target.value;
                setSearchQuery(value);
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
                setSearchQuery(value);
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
                    onMouseEnter={() => setHoveredProductId(product.id)}
                    onMouseLeave={() => setHoveredProductId(null)}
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
                          <span className="item-subtext">ID: {product.id}</span>

                          {hoveredProductId === product.id && (
                            <span className="item-subtext">
                              재료:{" "}
                              {product.ingredients?.length
                                ? product.ingredients.join(", ")
                                : "등록된 재료 없음"}
                            </span>
                          )}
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
                            onClick={() =>
                              setProducts((prev) =>
                                prev.map((item) =>
                                  item.id === product.id
                                    ? {
                                        ...item,
                                        status:
                                          item.status === "판매 중"
                                            ? "판매 중지"
                                            : "판매 중",
                                      }
                                    : item,
                                ),
                              )
                            }
                          >
                            {product.status}
                          </button>

                          <div className="action-button-divider" />

                          <button
                            className="custom-btn btn-small-ghost"
                            onClick={() => openEditEditor(product)}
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
                                onConfirm: () =>
                                  setProducts((prev) =>
                                    prev.filter((item) => item.id !== product.id),
                                  ),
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
            totalCount={finalFilteredProducts.length}
            pageSize={10}
            onChange={setProductPage}
          />
        </section>
      </Screen>

      {editorOpen && (
        <div className="product-layer">
          <div className="product-panel">
            <div className="product-panel-header">
              <h3>{editorMode === "create" ? "상품 등록" : "상품 수정"}</h3>
              <button onClick={closeEditor}>×</button>
            </div>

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
                  value={productForm.category}
                  onChange={(e) =>
                    setProductForm((prev) => ({
                      ...prev,
                      category: e.target.value,
                    }))
                  }
                >
                  {productCategories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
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
                  onChange={(e) =>
                    setProductForm((prev) => ({
                      ...prev,
                      costPrice: Number(e.target.value) || 0,
                    }))
                  }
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

            <div className="product-ingredient-box">
              <h4>사용 재료</h4>
              <div className="chip-row">
                {productIngredients.length === 0 ? (
                  <span className="empty-chip">등록된 재료가 없습니다.</span>
                ) : (
                  productIngredients.map((ingredient) => (
                    <button
                      key={ingredient}
                      type="button"
                      className={`chip-btn ${
                        productForm.ingredients.includes(ingredient) ? "selected" : ""
                      }`}
                      onClick={() => toggleIngredientInForm(ingredient)}
                    >
                      {ingredient}
                    </button>
                  ))
                )}
              </div>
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
              {productCategories.map((category) => (
                <div className="management-row" key={category}>
                  <b>{category}</b>
                  <button
                    className="custom-btn btn-small-danger"
                    onClick={() => deleteCategory(category)}
                  >
                    삭제
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {ingredientManageOpen && (
        <div className="product-layer">
          <div className="product-panel small-panel">
            <div className="product-panel-header">
              <h3>재료 관리</h3>
              <button onClick={() => setIngredientManageOpen(false)}>×</button>
            </div>

            <div className="inline-add-row">
              <input
                value={newIngredientName}
                onChange={(e) => setNewIngredientName(e.target.value)}
                placeholder="새 재료 입력"
              />
              <button className="custom-btn btn-primary-solid" onClick={addIngredient}>
                추가
              </button>
            </div>

            <div className="manage-list">
              {productIngredients.map((ingredient) => (
                <div className="management-row" key={ingredient}>
                  <b>{ingredient}</b>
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
          position: fixed;
          inset: 0;
          z-index: 9999;
          background: rgba(0, 0, 0, 0.35);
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
          margin-top: 18px;
        }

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

        .inline-add-row {
          display: flex;
          gap: 8px;
          margin: 16px 0;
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
      `}</style>
    </>
  );
}