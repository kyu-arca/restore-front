import { useState } from "react";

export default function ProductListScreen({ ctx }) {
  const [hoveredProductId, setHoveredProductId] = useState(null);
  const {
    MiniStat,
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

  // ★ business.category_id에 따른 5대 업종별 추천 카테고리 매핑 (예시 키워드 5개씩 설정)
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

  return (
    <>
        {page === "product-list" && (
          <Screen title="상품 관리" subtitle="상품 가격, 원가, 마진과 판매 상태를 한 화면에서 관리합니다.">
            <div className="page-action-header">
              <div />
              {/* ★ 한 줄에 5개씩 배치하기 위해 flex-wrap 구조 및 스타일 추가 */}
              <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "8px" }}>
                <div className="button-row">
                  <button className="ghost" onClick={() => setIngredientModalOpen(true)}>재료 관리</button>
                  <button className="ghost" onClick={() => setCategoryModalOpen(true)}>카테고리 관리</button>
                  <button className="primary" onClick={() => setProductModal({ open: true, mode: "create", productId: null })}>상품 등록</button>
                </div>
                {/* ★ 추천 카테고리 표시 영역: 5개가 넘어가면 flex-wrap에 의해 자연스럽게 다음 줄로 정렬 (너비 조절용 스타일 추가 가능) */}
              </div>
            </div>

            <section className="summary-card-grid five-cards">
              <MiniStat label="전체 상품" value={`${products.length}개`} />
              <MiniStat label="판매 중인 상품" value={`${products.filter((p) => p.status === "판매 중").length}개`} />
              <MiniStat label="중단 상품" value={`${products.filter((p) => p.status === "판매 중지").length}개`} />
              <MiniStat label="평균 마진율" value={`${products.length ? (products.reduce((sum, p) => sum + p.marginRate, 0) / products.length).toFixed(1) : 0}%`} />
              <MiniStat label="목표 마진율" value={`${targetMarginRate}%`} />
            </section>

            <section className="card management-filter-row">
              <input value={productKeyword} onChange={(e) => { setProductKeyword(e.target.value); setProductPage(1); }} placeholder="상품명 검색" />
              <select value={productCategoryFilter} onChange={(e) => { setProductCategoryFilter(e.target.value); setProductPage(1); }}>
                <option>전체</option>
                {productCategories.map((category) => <option key={category}>{category}</option>)}
              </select>
              <select value={productStatusFilter} onChange={(e) => { setProductStatusFilter(e.target.value); setProductPage(1); }}>
                <option>전체</option><option>판매 중</option><option>판매 중지</option>
              </select>
            </section>

            <section className="card responsive-data-table">
              <div className="management-table product-management-table table-head">
                <span>상품명</span><span>카테고리</span><span>판매가</span><span>원가</span><span>마진율</span><span>마진액</span><span>상태</span><span>관리</span>
              </div>
              {filteredProducts.length === 0 ? (
                <div className="empty-management-state">조회된 상품이 없습니다.</div>
              ) : filteredProducts.map((product) => (
                <div
                  className="management-table product-management-table"
                  key={product.id}
                  onMouseEnter={() => setHoveredProductId(product.id)}
                  onMouseLeave={() => setHoveredProductId(null)}
                >
                  <span>
                    <b>{product.name}</b><small>{product.id}</small>
                    {hoveredProductId === product.id && (
                      <div style={{ marginTop: "6px", fontSize: "12px", color: "var(--color-text-muted, #666)" }}>
                        재료: {product.ingredients?.length ? product.ingredients.join(", ") : "등록된 재료 없음"}
                      </div>
                    )}
                  </span>
                  <span>{product.category}</span>
                  <span>{product.salePrice.toLocaleString()}원</span>
                  <span>{product.costPrice.toLocaleString()}원</span>
                  <span className={product.marginRate < targetMarginRate ? "negative-text" : "positive-text"}>{product.marginRate}%</span>
                  <span>{(product.salePrice - product.costPrice).toLocaleString()}원</span>
                  <span><button className={`status-toggle ${product.status === "판매 중" ? "on" : ""}`} onClick={() => setProducts((prev) => prev.map((item) => item.id === product.id ? { ...item, status: item.status === "판매 중" ? "판매 중지" : "판매 중" } : item))}>{product.status}</button></span>
                  <span className="table-actions"><button className="ghost small" onClick={() => setProductModal({ open: true, mode: "edit", productId: product.id })}>수정</button><button className="danger-text-button" onClick={() => requestConfirm({ title: "상품 삭제", message: `${product.name} 상품을 삭제하시겠습니까?`, confirmLabel: "삭제", onConfirm: () => setProducts((prev) => prev.filter((item) => item.id !== product.id)) })}>삭제</button></span>
                </div>
              ))}
              <Pagination page={productPage} onChange={setProductPage} />
            </section>
          </Screen>
        )}

    </>
  );
}
