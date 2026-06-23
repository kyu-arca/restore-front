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
    marketPeriod,
    setMarketPeriod,
    marketLastQuery,
    marketQuarterOptions,
    marketCurrentPeriodOption,
    marketAnalysisPeriodLabel,
    marketLatestQuarterLabel,
    marketLoading,
    refreshMarketAnalysis,
    formatKoreanCurrency,
  } = ctx;

  if (page !== "market") return null;

  const quarterOptions = marketQuarterOptions || [];
  const selectedOption = marketCurrentPeriodOption || quarterOptions.find((item) => item.label === marketPeriod) || quarterOptions[0];
  const selectedQueryOption = quarterOptions.find((item) => item.label === marketLastQuery?.period) || selectedOption;
  const salesChangeText = activeBusinessPerformance?.periodLabel || marketAnalysisPeriodLabel;

  return (
    <Screen title="상권 분석" subtitle="우리 가게 주변 상권 데이터를 기준으로 매출, 유동인구, 경쟁 점포 현황을 비교합니다.">
      <section className="card market-period-card">
        <div className="section-heading-row">
          <div>
            <h3>분석 기간 선택</h3>
            <p className="muted">직접 날짜가 아닌 외부 API 최신 완료 분기 기준으로 분석합니다.</p>
          </div>
          <button className="btn primary" type="button" onClick={refreshMarketAnalysis} disabled={marketLoading}>
            {marketLoading ? "분석 중" : "분석 반영"}
          </button>
        </div>

        <div className="market-quarter-buttons" role="group" aria-label="상권 분석 기간 선택">
          {quarterOptions.map((option) => (
            <button
              key={option.id}
              type="button"
              className={marketPeriod === option.label ? "active" : ""}
              onClick={() => setMarketPeriod(option.label)}
            >
              {option.label}
            </button>
          ))}
        </div>

        <p className="market-period-notice">
          외부 상권 데이터는 일자 단위가 아닌 기준 분기 단위로 제공되어, 최신 제공 분기를 기준으로 비교합니다.
        </p>

        <div className="market-selected-period">
          <span>선택된 기준</span>
          <b>최신 제공 분기 기준 {selectedOption?.label}</b>
          <small>최신 제공 분기 {selectedOption?.latestQuarter || marketLatestQuarterLabel} 기준 · 적용 시 분석 기준 기간 {selectedOption?.periodLabel || marketAnalysisPeriodLabel}</small>
        </div>
      </section>

      <section className="card market-single-compare-hero">
        <div>
          <span className="tag green">내 가게 비교</span>
          <h2>{activeBusiness?.name || "현재 사업장"}과 동일 업종 상권을 비교합니다.</h2>
          <p className="muted">내 장부 데이터와 외부 상권 데이터를 동일한 분기 기준으로 볼 수 있는 항목만 표시합니다.</p>
          <p className="market-basis-line">분석 기준: {marketAnalysisPeriodLabel} · 최신 제공 분기 {marketLatestQuarterLabel} 기준</p>
        </div>
        <div className="dashboard-kpis compact market-hero-kpis">
          <MiniStat label="내 월평균 매출" value={formatKoreanCurrency(activeBusinessPerformance.monthlySales)} />
          <MiniStat label="상권 점포당 매출" value={formatKoreanCurrency(activeMarketBenchmark.monthlySalesPerStore)} />
          <MiniStat label="동일·유사 업종" value={`${activeMarketGroup.sameCategoryStores}개`} />
        </div>
      </section>

      <section className="market-analysis-summary-grid">
        <article className="card market-analysis-summary-card">
          <small>분석 기준 기간</small>
          <b>{marketAnalysisPeriodLabel}</b>
          <span>최신 제공 분기 {marketLatestQuarterLabel} 기준</span>
        </article>
        <article className="card market-analysis-summary-card">
          <small>내 가게 매출 변화</small>
          <b>{formatKoreanCurrency(activeBusinessPerformance.monthlySales)}</b>
          <span>{salesChangeText}</span>
        </article>
        <article className="card market-analysis-summary-card">
          <small>상권 평균 매출 변화</small>
          <b>{formatKoreanCurrency(activeMarketBenchmark.monthlySalesPerStore)}</b>
          <span>{activeMarketBenchmark.benchmarkLabel}</span>
        </article>
        <article className="card market-analysis-summary-card">
          <small>유동인구 변화</small>
          <b>주말 +7.3%</b>
          <span>동일 분기 범위 기준</span>
        </article>
        <article className="card market-analysis-summary-card">
          <small>경쟁 점포 수 변화</small>
          <b>{activeMarketGroup.sameCategoryStores}개</b>
          <span>개업 {activeMarketGroup.openingStores} · 폐업 {activeMarketGroup.closingStores}</span>
        </article>
      </section>

      <section className="card market-compare-table-card">
        <div className="section-heading-row">
          <div>
            <h3>내 가게 비교표</h3>
            <p className="muted">차이가 큰 항목은 확인 대상으로만 표시하며 원인을 단정하지 않습니다.</p>
          </div>
          <span className="tag green">{selectedQueryOption?.label || marketLastQuery.period} 적용 중</span>
        </div>
        <div className="market-compare-table">
          <div className="market-compare-row head"><span>항목</span><span>내 가게</span><span>상권 기준</span><span>차이</span><span>기준</span></div>
          {marketComparisonRows.map((row) => <div className="market-compare-row" key={row.label}><span><b>{row.label}</b></span><span>{row.mine}</span><span>{row.area}</span><span className={row.status}>{row.diff}</span><span className="basis">{row.basis}</span></div>)}
        </div>
      </section>

      <div className="grid two">
        <section className="card"><h3>내부 지표</h3><p className="muted">내 가게 데이터도 선택된 분기 범위와 같은 기준으로 비교합니다.</p><div className="structure-list">{marketInternalMetrics.map((item) => <div key={item.label}><b>{item.label}</b><span>{item.value}</span><small>{item.note} · {item.source}</small></div>)}</div></section>
        <section className="card"><h3>요일·시간대 비교 요약</h3><p className="muted">분기 단위 상권 데이터와 내 장부 비중을 비교합니다.</p><div className="structure-list">{marketDayComparison.slice(0, 4).map((item) => <div key={item.label}><b>{item.label}</b><span>내 가게 {item.mine}% / 상권 {item.area}%</span></div>)}{marketTimeOpportunity.slice(0, 3).map((item) => <div key={item.label}><b>{item.label}</b><span>매출 {item.mine}% / 생활인구 {item.population}%</span></div>)}</div></section>
      </div>
    </Screen>
  );
}
