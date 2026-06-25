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
    <Screen title="상권 분석" subtitle="공공 API가 제공하는 행정동·법정동·상권코드 기준으로 내 가게와 상권 지표를 비교합니다.">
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
          외부 상권 데이터는 일자 단위가 아닌 기준년/기준분기 또는 기준월 단위로 제공되므로, 화면도 공공 API 기준 단위만 사용합니다.
        </p>

        <div className="market-selected-period">
          <span>선택된 기준</span>
          <b>{selectedOption?.label}</b>
          <small>최신 제공 분기 {selectedOption?.latestQuarter} 기준 · 적용 시 분석 기준 기간 {selectedOption?.periodLabel}</small>
        </div>
      </section>

      <section className="card market-single-compare-hero">
        <div>
          <span className="tag green">상권분석 결과</span>
          <h2>{activeBusiness?.name || "현재 사업장"}과 동일 업종 상권을 비교합니다.</h2>
          <p className="muted">내 장부 데이터와 외부 상권 데이터를 같은 지역·업종·분기 기준으로 볼 수 있는 항목만 표시합니다.</p>
          <p className="market-basis-line">
            분석 단위: {analysis.api_area_level} · 분석 지역: {areaLabel} · 업종 기준: {analysis.category} · 데이터 기준: {analysis.data_base_year}년 {analysis.data_base_quarter}분기
          </p>
        </div>
        <div className="dashboard-kpis compact market-hero-kpis">
          {analysis.summary_json.slice(0, 3).map((card) => (
            <article className="mini-stat" key={card.summaryKey}>
              <small>{card.label}</small>
              <b>{card.displayValue}</b>
              <span>{card.caption}</span>
            </article>
          ))}
        </div>
      </section>

      <section className="market-analysis-summary-grid">
        {analysis.summary_json.map((card) => (
          <article className={`card market-analysis-summary-card ${card.tone || "neutral"}`} key={card.summaryKey}>
            <small>{card.label}</small>
            <b>{card.displayValue}</b>
            <span>{card.caption}</span>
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
            <p className="muted">Java가 market_analysis.compare_json으로 계산한 화면용 비교 데이터입니다.</p>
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
              <span className="basis">{row.basis}</span>
            </div>
          ))}
        </div>
      </section>

      <div className="grid two">
        <section className="card">
          <h3>내부 지표</h3>
          <p className="muted">우리 DB에서 계산 가능한 내부 지표만 표시합니다.</p>
          <div className="structure-list">
            {analysis.internal_json.map((item) => (
              <div key={item.metricKey}>
                <b>{item.label}</b>
                <span>{item.displayValue}</span>
                <small>{item.note} · {item.source}</small>
              </div>
            ))}
          </div>
        </section>
        <section className="card">
          <h3>요일·시간대 비교 요약</h3>
          <p className="muted">요일은 sales.order_period 기준, 시간대는 외부 API 제공 단위와 매출 시간대 집계 기준입니다.</p>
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

      <section className="card">
        <h3>사용 API 캐시</h3>
        <p className="muted">외부 API 원본은 market_api_cache.response_json에 저장하고, 이 화면은 api_ref_json으로 참조합니다.</p>
        <div className="structure-list">
          {analysis.api_ref_json.map((item) => (
            <div key={item.cacheId}>
              <b>{item.apiType}</b>
              <span>{item.apiName}</span>
              <small>cache_id: {item.cacheId}</small>
            </div>
          ))}
        </div>
      </section>
    </Screen>
  );
}
