import { marketAnalysisDummy, marketQuarterOptions as dbMarketQuarterOptions } from "./marketMockData";

function getPeriodLabel(analysis) {
  return `${analysis.start_year}년 ${analysis.start_quarter}분기 ~ ${analysis.end_year}년 ${analysis.end_quarter}분기`;
}

function formatStatus(status) {
  if (status === "DONE") return "완료";
  if (status === "READY") return "대기";
  if (status === "FAIL") return "실패";
  return status || "-";
}

function cleanMarketText(text = "") {
  return text
    .replaceAll("sales.amount", "매출")
    .replaceAll("sales.order_count", "주문 건수")
    .replaceAll("외부 상권 API", "상권 데이터");
}

export default function MarketScreen({ ctx }) {
  const {
    page,
    Screen,
    activeBusiness,
    marketPeriod,
    setMarketPeriod,
    marketLoading,
    refreshMarketAnalysis,
  } = ctx;

  if (page !== "market") return null;

  const analysis = marketAnalysisDummy;
  const quarterOptions = dbMarketQuarterOptions;
  const selectedOption = quarterOptions.find((item) => item.label === marketPeriod) || quarterOptions[1];
  const areaLabel = [analysis.sido, analysis.sigungu, analysis.dong].filter(Boolean).join(" ");

  return (
    <Screen title="상권 분석" subtitle="우리 가게 주변 상권 데이터를 기준으로 매출, 유동인구, 경쟁 점포 현황을 비교합니다.">
      <section className="card market-period-card">
        <div className="section-heading-row">
          <div>
            <h3>분석 기간 선택</h3>
            <p className="muted">직접 날짜가 아니라 외부 API의 최신 완료 분기 기준으로 분석합니다.</p>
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
          <b>{selectedOption?.label}</b>
          <small>최신 제공 분기 {selectedOption?.latestQuarter} 기준 · 적용 시 분석 기준 기간 {selectedOption?.periodLabel}</small>
        </div>
      </section>

      <section className="card market-single-compare-hero">
        <div>
          <span className="tag green">내 가게 비교</span>
          <h2>{activeBusiness?.name || "현재 사업장"}과 동일 업종 상권을 비교합니다.</h2>
          <p className="muted">내 장부 데이터와 외부 상권 데이터를 같은 지역·업종·분기 기준으로 볼 수 있는 항목만 표시합니다.</p>
          <p className="market-basis-line">
            분석 지역: {areaLabel} · 업종 기준: {analysis.category} · 데이터 기준: {analysis.data_base_year}년 {analysis.data_base_quarter}분기
          </p>
        </div>
        <div className="dashboard-kpis compact market-hero-kpis">
          {analysis.summary_json.slice(0, 3).map((card) => (
            <article className="mini-stat" key={card.summaryKey}>
              <small>{card.label}</small>
              <b>{card.displayValue}</b>
              <span>{cleanMarketText(card.caption)}</span>
            </article>
          ))}
        </div>
      </section>

      <section className="market-analysis-summary-grid">
        {analysis.summary_json.map((card) => (
          <article className={`card market-analysis-summary-card ${card.tone || "neutral"}`} key={card.summaryKey}>
            <small>{card.label}</small>
            <b>{card.displayValue}</b>
            <span>{cleanMarketText(card.caption)}</span>
          </article>
        ))}
        <article className="card market-analysis-summary-card">
          <small>분석 기준 기간</small>
          <b>{getPeriodLabel(analysis)}</b>
          <span>{analysis.start_date} ~ {analysis.end_date}</span>
        </article>
        <article className="card market-analysis-summary-card">
          <small>처리 상태</small>
          <b>{formatStatus(analysis.status)}</b>
          <span>{analysis.created_at?.slice(0, 10)} 저장</span>
        </article>
      </section>

      <section className="card market-compare-table-card">
        <div className="section-heading-row">
          <div>
            <h3>내 가게 비교표</h3>
            <p className="muted">차이가 큰 항목은 확인 대상으로만 표시하며 원인을 단정하지 않습니다.</p>
          </div>
          <span className="tag green">{analysis.period_label}</span>
        </div>
        <div className="market-compare-table">
          <div className="market-compare-row head"><span>항목</span><span>내 가게</span><span>상권 기준</span><span>차이</span><span>기준</span></div>
          {analysis.compare_json.map((row) => (
            <div className="market-compare-row" key={row.metricKey}>
              <span><b>{row.label}</b></span>
              <span>{row.displayMyValue}</span>
              <span>{row.displayAreaValue}</span>
              <span className={row.tone}>{row.displayDiff}</span>
              <span className="basis">{cleanMarketText(row.basis)}</span>
            </div>
          ))}
        </div>
      </section>

      <div className="grid two">
        <section className="card">
          <h3>내부 지표</h3>
          <p className="muted">내 가게 데이터도 선택된 분기 범위와 같은 기준으로 비교합니다.</p>
          <div className="structure-list">
            {analysis.internal_json.map((item) => (
              <div key={item.metricKey}>
                <b>{item.label}</b>
                <span>{item.displayValue}</span>
                <small>{item.note}</small>
              </div>
            ))}
          </div>
        </section>
        <section className="card">
          <h3>요일·시간대 비교 요약</h3>
          <p className="muted">분기 단위 상권 데이터와 내 장부 비중을 비교합니다.</p>
          <div className="structure-list">
            {analysis.day_json.rows.slice(0, 4).map((item) => (
              <div key={item.day}>
                <b>{item.day}</b>
                <span>내 가게 {item.mySalesShare}% / 상권 {item.areaSalesShare}%</span>
              </div>
            ))}
            {analysis.time_json.rows.slice(0, 4).map((item) => (
              <div key={item.timeRange}>
                <b>{item.timeRange}</b>
                <span>매출 {item.mySalesShare}% / 생활인구 {item.floatingPopulationShare}%</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </Screen>
  );
}
