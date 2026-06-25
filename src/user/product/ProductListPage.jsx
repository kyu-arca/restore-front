export default function ProductListScreen({ ctx }) {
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
    requestConfirm,
    setCategoryModalOpen,
    setProductCategoryFilter,
    setProductKeyword,
    setProductModal,
    setProductPage,
    setProductStatusFilter,
    setProducts,
    targetMarginRate,
  } = ctx;

  return (
    <>
        {page === "product-list" && (
          <Screen title="상품 관리" subtitle="상품 가격, 원가, 마진과 판매 상태를 한 화면에서 관리합니다.">
            <div className="page-action-header">
              <div />
              <div className="button-row">
                <button className="ghost" onClick={() => setCategoryModalOpen(true)}>카테고리 관리</button>
                <button className="primary" onClick={() => setProductModal({ open: true, mode: "create", productId: null })}>상품 등록</button>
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
                <div className="management-table product-management-table" key={product.id}>
                  <span><b>{product.name}</b><small>{product.id}</small></span>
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
