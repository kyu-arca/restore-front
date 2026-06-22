export default function MarketScreen({ ctx }) {
  const {
    page,
    Screen,
    MiniStat,
    activeBusiness,
    activeBusinessPerformance,
    activeMarketBenchmark,
    activeMarketGroup,
    marketComparisonRows,
    marketInternalMetrics,
    marketDayComparison,
    marketTimeOpportunity,
    formatKoreanCurrency,
  } = ctx;

  if (page !== "market") return null;
  return (
    <Screen title="상권 분석" subtitle="복잡한 탭 없이 현재 사업장의 내 가게 비교만 확인합니다.">
      <section className="card market-single-compare-hero">
        <div>
          <span className="tag green">내 가게 비교</span>
          <h2>{activeBusiness?.name || "현재 사업장"}과 동일 업종 상권을 비교합니다.</h2>
          <p className="muted">내 장부 데이터와 서울 상권 추정 데이터를 같은 기준으로 볼 수 있는 항목만 표시합니다.</p>
        </div>
        <div className="dashboard-kpis compact market-hero-kpis">
          <MiniStat label="내 월평균 매출" value={formatKoreanCurrency(activeBusinessPerformance.monthlySales)} />
          <MiniStat label="상권 점포당 매출" value={formatKoreanCurrency(activeMarketBenchmark.monthlySalesPerStore)} />
          <MiniStat label="동일·유사 업종" value={`${activeMarketGroup.sameCategoryStores}개`} />
        </div>
      </section>

      <section className="card market-compare-table-card">
        <div className="section-heading-row">
          <div><h3>내 가게 비교표</h3><p className="muted">차이가 큰 항목은 확인 대상으로만 표시하며 원인을 단정하지 않습니다.</p></div>
        </div>
        <div className="market-compare-table">
          <div className="market-compare-row head"><span>항목</span><span>내 가게</span><span>상권 기준</span><span>차이</span><span>기준</span></div>
          {marketComparisonRows.map((row) => <div className="market-compare-row" key={row.label}><span><b>{row.label}</b></span><span>{row.mine}</span><span>{row.area}</span><span className={row.status}>{row.diff}</span><span className="basis">{row.basis}</span></div>)}
        </div>
      </section>

      <div className="grid two">
        <section className="card"><h3>내부 지표</h3><div className="structure-list">{marketInternalMetrics.map((item) => <div key={item.label}><b>{item.label}</b><span>{item.value}</span><small>{item.note} · {item.source}</small></div>)}</div></section>
        <section className="card"><h3>요일·시간대 비교 요약</h3><div className="structure-list">{marketDayComparison.slice(0, 4).map((item) => <div key={item.label}><b>{item.label}</b><span>내 가게 {item.mine}% / 상권 {item.area}%</span></div>)}{marketTimeOpportunity.slice(0, 3).map((item) => <div key={item.label}><b>{item.label}</b><span>매출 {item.mine}% / 생활인구 {item.population}%</span></div>)}</div></section>
      </div>
    </Screen>
  );
}
