export default function ProductCategoryScreen({ ctx }) {
  const { Screen, page, showMessage,
  } = ctx;

  return (
    <>
        {page === "product-category" && (
          <Screen title="카테고리·옵션 관리" subtitle="업종별 상품 카테고리와 추가 옵션을 관리합니다.">
            <div className="grid two">
              <section className="card">
                <h3>카테고리</h3>
                {["커피","논커피","디저트","시즌 메뉴"].map(c => <div className="management-row" key={c}><b>{c}</b><button className="ghost small" onClick={() => showMessage("사용 중인 카테고리는 삭제할 수 없습니다.")}>삭제</button></div>)}
              </section>
              <section className="card">
                <h3>상품 옵션</h3>
                {[["샷 추가","500원"],["디카페인 변경","700원"],["두유 변경","800원"]].map(([n,p]) => <div className="management-row" key={n}><div><b>{n}</b><small>추가 금액 {p}</small></div><button className="ghost small" onClick={() => showMessage("옵션 수정 입력창을 엽니다.")}>수정</button></div>)}
              </section>
            </div>
          </Screen>
        )}

    </>
  );
}
