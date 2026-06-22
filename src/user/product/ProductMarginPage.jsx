export default function ProductMarginScreen({ ctx }) {
  const {
    Screen,
    page,
    products,
    setTargetMarginRate,
    showMessage,
    targetMarginRate,
  } = ctx;

  return (
    <>
        {page === "product-margin" && (
          <Screen title="목표 마진 관리" subtitle="목표 마진율과 상품별 권장 판매가를 확인합니다.">
            <section className="card margin-setting-card">
              <div><h3>사업장 목표 마진율</h3><p>AI 진단과 적정 판매가 계산 기준입니다.</p></div>
              <div className="margin-input-row"><input type="number" min="0" max="90" value={targetMarginRate} onChange={e=>setTargetMarginRate(Math.min(90, Math.max(0, Number(e.target.value) || 0)))}/><span>%</span><button className="primary" onClick={() => {
                if (targetMarginRate < 0 || targetMarginRate > 90) {
                  showMessage("목표 마진율은 0% 이상 90% 이하로 입력하세요.");
                  return;
                }
                showMessage("목표 마진율이 저장되었습니다.");
              }}>저장</button></div>
              <small className="field-help">현실적인 판매가 계산을 위해 목표 마진율은 최대 90%까지만 설정할 수 있습니다.</small>
            </section>
            <section className="card responsive-data-table">
              <div className="data-row data-head five"><span>상품</span><span>원가</span><span>현재 판매가</span><span>현재 마진율</span><span>권장 판매가</span></div>
              {products.map(p => {
                const recommend = Math.ceil(p.costPrice/(1-targetMarginRate/100)/100)*100;
                return <div className="data-row five" key={p.id}><span>{p.name}</span><span>{p.costPrice.toLocaleString()}원</span><span>{p.salePrice.toLocaleString()}원</span><span>{p.marginRate}%</span><span><b>{recommend.toLocaleString()}원</b></span></div>
              })}
            </section>
          </Screen>
        )}

    </>
  );
}
