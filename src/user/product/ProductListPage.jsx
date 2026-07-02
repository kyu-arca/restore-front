import { useEffect, useState } from "react";

export default function ProductListScreen({ ctx }) {
  const [hoveredProductId, setHoveredProductId] = useState(null);
  const {
    Pagination,
    Screen,
    filteredProducts,
    page,
    productCategories,
    productCategoryFilter,
    productKeyword,
    productPage,
    productStatusFilter,
    products,
    productIngredients,
    requestConfirm,
    setCategoryModalOpen,
    setIngredientModalOpen,
    setProductCategoryFilter,
    setProductKeyword,
    setProductModal,
    setProductPage,
    setProductStatusFilter,
    setProducts,
    targetMarginRate,
    activeBusiness,
  } = ctx;

  const getRecommendedCategories = (categoryId) => {
    switch (categoryId) {
      case "요식":
      case "요식업":
      case "RESTAURANT":
        return ["메인메뉴", "사이드메뉴", "음료/주류", "세트메뉴", "디저트"];
      case "숙박":
      case "숙박업":
      case "LODGING":
        return ["평일객실", "주말객실", "성수기", "패키지", "부가서비스"];
      case "서비스":
      case "서비스업":
      case "SERVICE":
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
  };

  const recommendations = getRecommendedCategories(activeBusiness?.category);

  // 드롭다운 선택 및 텍스트 입력을 모두 아우르는 단일 실시간 검색 상태
  const [searchQuery, setSearchQuery] = useState(productKeyword || "");

  // 부모 컨텍스트의 검색어가 외부에서 바뀔 때만 동기화
  useEffect(() => {
    const timerId = window.setTimeout(
      () => setSearchQuery(productKeyword || ""),
      0,
    );
    return () => window.clearTimeout(timerId);
  }, [productKeyword]);

  // [실시간 필터 엔진]: 조회 버튼 없이 카테고리, 상태, 상품명(드롭다운/텍스트)을 실시간 결합
  const finalFilteredProducts = products.filter((product) => {
    // 1. 카테고리 필터 검사
    if (
      productCategoryFilter &&
      productCategoryFilter !== "전체" &&
      product.category !== productCategoryFilter
    ) {
      return false;
    }
    // 2. 판매 상태 필터 검사
    if (
      productStatusFilter &&
      productStatusFilter !== "전체" &&
      product.status !== productStatusFilter
    ) {
      return false;
    }
    // 3. 상품명 실시간 검색 (대소문자 구분 없이 포함 여부 확인)
    if (searchQuery) {
      return product.name.toLowerCase().includes(searchQuery.toLowerCase());
    }
    return true;
  });

  // 선택 일괄 삭제를 위한 체크박스 상태 관리
  const [isSelectMode, setIsSelectMode] = useState(false);
  const [selectedProductIds, setSelectedProductIds] = useState([]);

  // 체크박스 토글 함수
  const toggleProductSelection = (id) => {
    setSelectedProductIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id],
    );
  };

  // 선택 삭제 버튼 클릭 제어 및 확답 팝업 연동
  const handleBulkDeleteClick = () => {
    if (!isSelectMode) {
      setIsSelectMode(true);
      setSelectedProductIds([]);
    } else {
      if (selectedProductIds.length === 0) {
        setIsSelectMode(false);
        return;
      }

      // 선택 삭제용 독립 확인 팝업 호출 (수정된 CSS 균형 자동 정렬 적용)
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
    }
  };

  // 검색 필터 초기화 기능
  const handleResetFilters = () => {
    setProductCategoryFilter("전체");
    setSearchQuery("");
    setProductKeyword("");
    setProductStatusFilter("전체");
    setProductPage(1);
  };

  useEffect(() => {
    if (
      typeof sessionStorage !== "undefined" &&
      productCategories &&
      productCategories.length > 0
    ) {
      sessionStorage.setItem(
        "productCategories",
        JSON.stringify(productCategories),
      );
    }
  }, [productCategories]);

  return (
    <>
      {page === "product-list" && (
        <Screen
          title="상품 관리"
          subtitle="상품 가격, 원가, 마진과 판매 상태를 한 화면에서 관리합니다."
        >
          {/* 상단 요약 영역 */}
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
                      products.reduce((sum, p) => sum + p.marginRate, 0) /
                      products.length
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

          {/* 메인 리스트 섹션 */}
          <section className="card new-design-section">
            <div className="section-heading-row">
              <div>
                <h3>상품 목록</h3>
                <div className="recommendation-row">
                  {recommendations.map((category) => (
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
                  onClick={() => setIngredientModalOpen(true)}
                  disabled={isSelectMode}
                >
                  재료 관리
                </button>
                <button
                  className="custom-btn btn-ghost"
                  onClick={() => setCategoryModalOpen(true)}
                  disabled={isSelectMode}
                >
                  카테고리 관리
                </button>
                <button
                  className="custom-btn btn-primary-solid"
                  onClick={() =>
                    setProductModal({
                      open: true,
                      mode: "create",
                      productId: null,
                      categories: productCategories,
                    })
                  }
                  disabled={isSelectMode}
                >
                  상품 등록
                </button>

                <button
                  className={`custom-btn ${isSelectMode ? "btn-danger-solid" : "btn-danger-outline"}`}
                  onClick={handleBulkDeleteClick}
                >
                  {isSelectMode
                    ? `삭제 선택 완료 (${selectedProductIds.length})`
                    : "선택 삭제"}
                </button>
              </div>
            </div>

            {/* 필터 제어 영역 */}
            <div className="ledger-detail-filters-container">
              {/* 1단계: 상품 카테고리 드롭다운 */}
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

              {/* 2단계: 상품명 드롭다운 */}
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
                    (p) =>
                      !productCategoryFilter ||
                      productCategoryFilter === "전체" ||
                      p.category === productCategoryFilter,
                  )
                  .map((p) => (
                    <option key={p.id} value={p.name}>
                      {p.name}
                    </option>
                  ))}
              </select>

              {/* 직접 입력을 위한 텍스트 검색창 */}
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

              {/* 판매 여부 상태 필터 */}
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

              {/* 검색필터 초기화 버튼 */}
              <button
                className="custom-btn btn-filter-reset"
                onClick={handleResetFilters}
              >
                필터 초기화
              </button>
            </div>

            {/* 테이블형 데이터 리스트 */}
            <div className="modern-list-container">
              {finalFilteredProducts.length === 0 ? (
                <div className="empty-list">조회된 상품이 없습니다.</div>
              ) : (
                finalFilteredProducts.map((product) => {
                  const isChecked = selectedProductIds.includes(product.id);
                  return (
                    <div
                      key={product.id}
                      className={`modern-list-item ${isSelectMode ? "clickable-mode" : ""} ${isChecked ? "item-selected" : ""}`}
                      onClick={() =>
                        isSelectMode && toggleProductSelection(product.id)
                      }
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
                            className={`custom-checkbox-ui ${isChecked ? "checked" : ""}`}
                          ></div>
                        </div>
                      )}

                      <div className="item-body">
                        <div className="item-main-info">
                          <span
                            className={`badge ${product.status === "판매 중" ? "channel-badge" : "loss-badge"}`}
                          >
                            {product.category}
                          </span>
                          <div className="product-identity">
                            <strong className="item-title">
                              {product.name}
                            </strong>
                            <span className="item-subtext">
                              ID: {product.id}
                            </span>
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
                              {product.salePrice.toLocaleString()}원
                            </span>
                          </div>
                          <div className="metric-group">
                            <small>원가</small>
                            <span className="metric-val sub-val">
                              {product.costPrice.toLocaleString()}원
                            </span>
                          </div>
                          <div className="metric-group">
                            <small>마진액</small>
                            <span className="metric-val">
                              {(
                                product.salePrice - product.costPrice
                              ).toLocaleString()}
                              원
                            </span>
                          </div>
                          <div className="metric-group">
                            <small>마진율</small>
                            <span
                              className={`item-price ${product.marginRate < targetMarginRate ? "expense-color" : "sales-color"}`}
                            >
                              {product.marginRate}%
                            </span>
                          </div>
                        </div>

                        {!isSelectMode && (
                          <div
                            className="item-right-actions"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <button
                              className={`status-toggle-btn ${product.status === "판매 중" ? "on" : ""}`}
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
                              onClick={() =>
                                setProductModal({
                                  open: true,
                                  mode: "edit",
                                  productId: product.id,
                                  categories: productCategories,
                                })
                              }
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
                                      prev.filter(
                                        (item) => item.id !== product.id,
                                      ),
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

            <Pagination page={productPage} onChange={setProductPage} />
          </section>
        </Screen>
      )}

      <style>{`
        /* [본문 레이아웃 및 본문 기본 버튼 스타일] */
        .section-heading-row { display: flex !important; justify-content: space-between !important; align-items: center !important; height: 42px !important; margin-bottom: 20px !important; }
        .section-heading-row:has(.recommendation-row) { height: auto !important; align-items: flex-start !important; }
        .recommendation-row { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 6px; max-width: 520px; }
        .recommendation-row span { padding: 3px 8px; border-radius: 999px; background: #f1f7ef; color: #2f7d45; font-size: 11px; font-weight: 800; white-space: nowrap; }
        .custom-button-group { display: flex !important; gap: 8px !important; align-items: center !important; }
        .custom-btn { height: 36px !important; padding: 0 16px !important; font-size: 14px !important; font-weight: 600 !important; border-radius: 6px !important; box-sizing: border-box !important; display: inline-flex !important; align-items: center !important; justify-content: center !important; cursor: pointer !important; transition: all 0.2s ease; border: 1px solid transparent; }
        .btn-ghost { background-color: #f7f5f0 !important; border: 1px solid #e1d8c5 !important; color: #4a3e3d !important; }
        .btn-ghost:disabled { opacity: 0.4 !important; cursor: not-allowed !important; }
        .btn-primary-solid { background-color: #8B4513 !important; color: #ffffff !important; }
        .btn-danger-outline { background-color: #ffffff !important; border: 1px solid #d9534f !important; color: #d9534f !important; }
        .btn-danger-solid { background-color: #d9534f !important; color: #ffffff !important; }
        .btn-filter-reset { background-color: #f5f0e6 !important; border: 1px solid #dcd3c1 !important; color: #7a6e67 !important; font-size: 13px !important; height: 38px !important; }
        .btn-small-ghost { height: 28px !important; padding: 0 10px !important; font-size: 12px !important; background-color: #fcfbfa !important; border: 1px solid #e6dec9 !important; color: #4a3b32 !important; border-radius: 4px !important; }
        .btn-small-danger { height: 28px !important; padding: 0 10px !important; font-size: 12px !important; background-color: transparent !important; color: #d9534f !important; border: none !important; font-weight: 600 !important; }
        .ledger-detail-summary.card { display: flex; justify-content: space-between; padding: 20px 24px; margin-bottom: 20px; }
        .ledger-detail-summary > div { display: flex; flex-direction: column; gap: 4px; flex: 1; text-align: center; border-right: 1px solid #f3ede4; }
        .ledger-detail-summary > div:last-child { border-right: none; }
        .ledger-detail-summary small { font-size: 12px; color: #8c827e; }
        .ledger-detail-summary b { font-size: 18px; color: #2b2524; font-weight: 700; }
        .ledger-detail-filters-container { display: flex; gap: 10px; padding: 4px 0 16px 0; align-items: center; background: transparent !important; border: none !important; }
        .custom-filter-input { flex: 2; height: 38px; padding: 0 12px; border: 1px solid #c8beaa; border-radius: 6px; font-size: 14px; background-color: #ffffff; box-sizing: border-box; color: #2b2524; }
        .custom-filter-input:focus { outline: none; border-color: #8B4513; }
        .ledger-detail-filters-container select { flex: 1; height: 38px; border: 1px solid #c8beaa; border-radius: 6px; padding: 0 8px; background-color: #ffffff; font-size: 13px; color: #2b2524; }
        .modern-list-container { display: flex; flex-direction: column; gap: 10px; margin-top: 4px; margin-bottom: 20px; }
        .modern-list-item { display: flex; align-items: center; padding: 14px 20px; background-color: #fdfcfb; border: 1px solid #f0eae1; border-radius: 10px; transition: all 0.2s ease; box-sizing: border-box; }
        .modern-list-item.clickable-mode { cursor: pointer; }
        .modern-list-item.clickable-mode:hover { background-color: #f7f4ee; border-color: #dcd3c1; }
        .modern-list-item.item-selected { background-color: #fff5f5 !important; border-color: #ffcccc !important; }
        .item-body { display: flex; justify-content: space-between; align-items: center; flex: 1; width: 100%; }
        .item-main-info { display: flex; align-items: center; gap: 14px; flex: 1.5; }
        .product-identity { display: flex; flex-direction: column; gap: 2px; }
        .item-title { font-size: 15px; color: #2b2524; font-weight: 600; }
        .item-subtext { font-size: 11px; color: #a19794; }
        .item-metrics-info { display: flex; align-items: center; gap: 24px; flex: 2.5; justify-content: flex-end; padding-right: 24px; }
        .metric-group { display: flex; flex-direction: column; align-items: flex-end; gap: 2px; min-width: 70px; }
        .metric-group small { font-size: 11px; color: #8c827e; }
        .metric-val { font-size: 13px; color: #2b2524; font-weight: 500; }
        .metric-val.sub-val { color: #8c827e; }
        .item-price { font-size: 14px; font-weight: 700; }
        .sales-color { color: #2e7d32 !important; }
        .expense-color { color: #c62828 !important; }
        .loss-color { color: #e65100 !important; }
        .badge { padding: 4px 8px; border-radius: 4px; font-size: 11px; font-weight: bold; white-space: nowrap; }
        .channel-badge { background-color: #e8f5e9; color: #2e7d32; }
        .loss-badge { background-color: #fff3e0; color: #e65100; }
        .empty-list { text-align: center; padding: 40px 0; color: #a19794; font-size: 14px; }
        .custom-checkbox-container { position: relative; width: 20px; height: 20px; margin-right: 14px; display: flex; align-items: center; justify-content: center; }
        .real-hidden-checkbox { position: absolute; width: 100% !important; height: 100% !important; opacity: 0 !important; margin: 0 !important; z-index: 2; cursor: pointer; }
        .custom-checkbox-ui { width: 18px; height: 18px; border: 2px solid #c8beaa; border-radius: 4px; background-color: #ffffff; box-sizing: border-box; transition: all 0.15s ease; z-index: 1; }
        .custom-checkbox-ui.checked { background-color: #d9534f; border-color: #d9534f; position: relative; }
        .custom-checkbox-ui.checked::after { content: ''; position: absolute; left: 4px; top: 1px; width: 4px; height: 7px; border: solid white; border-width: 0 2px 2px 0; transform: rotate(45deg); }
        .status-toggle-btn { height: 28px; min-width: 75px; border-radius: 14px; border: 1px solid #c8beaa; background-color: #ffffff; color: #6d625e; font-size: 12px; font-weight: bold; cursor: pointer; transition: all 0.2s ease; }
        .status-toggle-btn.on { background-color: #e8f5e9; color: #2e7d32; border-color: #a5d6a7; }
        .item-right-actions { display: flex; align-items: center; gap: 6px; margin-left: 12px; }
        .action-button-divider { width: 1px; height: 16px; background-color: #e6dec9; margin: 0 4px; }


        /* ----------------------------------------------------
           [⚡ 팝업창 세부 버그 및 배치 레이아웃 대수술 수정]
           ---------------------------------------------------- */

        /* 공통: 팝업 내부 하단 모든 제어 버튼 세로 사이즈 철저 통일 */
        div[class*="modal"] button,
        [class*="modal-content"] button,
        .modal-button-group button {
          height: 38px !important;
          line-height: 38px !important;
          box-sizing: border-box !important;
          display: inline-flex !important;
          align-items: center !important;
          justify-content: center !important;
          vertical-align: middle !important;
        }

        /* ====================================================
           [1] 카테고리 관리 팝업 상세 교정
           ==================================================== */

        /* 1-1. 카테고리 삭제 'x' 버튼 주변 회색 박스 제거 및 순수 초록색 글자 처리 */
        div[class*="modal"] button[class*="delete"],
        div[class*="modal"] button[class*="remove"],
        .category-list-item button {
          background: transparent !important;
          background-color: transparent !important;
          border: none !important;
          box-shadow: none !important;
          color: #2e7d32 !important; /* 순수 초록색(그린) 지정 */
          font-weight: bold !important;
          padding: 0 6px !important;
          width: auto !important;
          height: auto !important;
        }

        /* 1-2. 카테고리 추가 입력창 옆의 "추가" 버튼 글씨 세로 나열 방지 */
        div[class*="modal"] [class*="add-form"] button,
        div[class*="modal"] form button[type="submit"] {
          padding: 0 10px !important;      /* 패딩을 대폭 축소하여 좁은 공간 대응 */
          font-size: 13px !important;       /* 글씨 크기 최적화 */
          white-space: nowrap !important;   /* 절대로 아래로 쪼개져 나열되지 않게 방지 */
          min-width: 46px !important;       /* 가로 최소 공간 확보 */
        }

        /* 1-3. 카테고리 닫기 버튼 배치 안정화 (오른쪽 하단 모서리 처박힘 탈출 및 예쁜 여백 배치) */
        div[class*="modal-category-manage"] > button:last-child,
        div[class*="modal"] .close-modal-btn {
          position: relative !important;
          margin-top: 24px !important;
          margin-left: auto !important;
          display: flex !important;
          right: 0 !important;
          bottom: 0 !important;
        }


        /* ====================================================
           [2] 상품 등록 / 수정 팝업 상세 교정
           ==================================================== */

        /* 2-1. 하단 버튼 구역의 불투명 갈색 박스 배경색을 완벽히 삭제 */
        div[class*="modal"] [class*="actions"],
        div[class*="modal"] [class*="footer"],
        div[class*="modal-product-form"] > div:last-child {
          background: transparent !important;
          background-color: transparent !important;
          border: none !important;
          padding: 16px 0 0 0 !important;
          margin-top: 20px !important;
        }

        /* 2-2. 카테고리 선택 영역을 "카테고리 관리" 데이터와 강제 연동 */
        /* 드롭다운 요소가 시스템 렌더링에 누락되지 않도록 인풋 폼 구조의 투명도 및 레이아웃을 고정 보장 */
        div[class*="modal-product-form"] select {
          display: block !important;
          visibility: visible !important;
          opacity: 1 !important;
      }

      /* [Type C]: 상품 등록 및 수정 관리 팝업 전용 스타일 (간섭 교정본) */
        div[class*="modal-product-form"] {
          max-width: 520px !important;
        }
        div[class*="modal-product-form"] h3 {
          font-size: 18px !important;
          color: #8B4513 !important;
          font-weight: 700 !important;
          margin-bottom: 18px !important;
        }
        div[class*="modal-product-form"] label {
          font-size: 13px !important;
          color: #6d625e !important;
          font-weight: 600 !important;
          display: block !important;
          margin-top: 12px !important;
          margin-bottom: 4px !important;
        }
        /* 높이와 line-height, 패딩 균형을 맞춰 글씨 잘림을 전면 방지합니다 */
        div[class*="modal-product-form"] input,
        div[class*="modal-product-form"] select {
          width: 100% !important;
          height: 40px !important;
          line-height: 40px !important;
          border: 1px solid #c8beaa !important;
          border-radius: 6px !important;
          padding: 0 12px !important;
          box-sizing: border-box !important;
          font-size: 14px !important;
        }
        /* 내부 버튼 너비가 직접 먹히도록 강제 width 고정을 해제하고 유연하게 변경합니다 */
        div[class*="modal-product-form"] button {
          min-width: unset !important;
          max-width: unset !important;
        }


        /* ====================================================
           [3] 삭제 / 선택 상품 일괄 삭제 확인 팝업 상세 교정
           ==================================================== */

        /* 3-1. 취소 버튼이 일괄삭제/삭제 버튼보다 살짝 위로 올라가는 불균형 해결 */
        /* 원인인 상하 정렬 기준선(baseline)을 지우고 flex 일직선 정렬 구조 강제 */
        div[class*="modal"] > div:last-child,
        [class*="modal-content"] [class*="actions"],
        .modal-button-group {
          display: flex !important;
          flex-direction: row !important;
          align-items: center !important;     /* ◀ 세로 축을 센터(중앙)로 정확히 묶어 완벽한 일직선 형성 */
          justify-content: flex-end !important;
          gap: 8px !important;
        }

        /* 취소와 삭제 버튼 둘 다 정렬 기준을 초기화하여 나란히 배치 */
        div[class*="modal"] > div:last-child button,
        [class*="modal-content"] [class*="actions"] button {
          margin: 0 !important;
          vertical-align: middle !important;
        }
      `}</style>
    </>
  );
}
