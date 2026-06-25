import { useState } from "react";
import { marketHistoryRows } from "./marketMockData";

function getPeriodLabel(analysis) {
  return `${analysis.start_year}년 ${analysis.start_quarter}분기 ~ ${analysis.end_year}년 ${analysis.end_quarter}분기`;
}

function formatStatus(status) {
  if (status === "DONE") return "완료";
  if (status === "READY") return "대기";
  if (status === "FAIL") return "실패";
  return status || "-";
}

export default function MarketHistoryScreen({ ctx }) {
  const {
    page,
    Screen,
    activeBusiness,
  } = ctx;

  const [selectedHistoryId, setSelectedHistoryId] = useState(null);

  if (page !== "market-history") return null;

  const selectedHistory = marketHistoryRows.find((row) => row.market_analysis_id === selectedHistoryId);
  const summary = {
    total: marketHistoryRows.length,
    latest: marketHistoryRows[0],
    lastPeriod: getPeriodLabel(marketHistoryRows[0]),
  };

  const toggleDetail = (rowId) => {
    setSelectedHistoryId((current) => (current === rowId ? null : rowId));
  };

  return (
    <Screen title="상권분석 이력 조회" subtitle="market_analysis에 저장된 상권분석 결과 스냅샷을 조회합니다.">
      <section className="card market-history-summary-card">
        <div>
          <span className="tag green">이력 조회</span>
          <h3>{activeBusiness?.name || "현재 사업장"} 상권 분석 이력</h3>
          <p className="muted">분석 당시 지역·업종·분기 기준과 Java 계산 결과 JSON을 함께 보관합니다.</p>
        </div>
        <div className="market-history-summary-stats">
          <article>
            <small>전체 분석 이력</small>
            <b>{summary.total}건</b>
          </article>
          <article>
            <small>최근 분석 기준</small>
            <b>{summary.lastPeriod}</b>
          </article>
          <article>
            <small>최신 제공 분기</small>
            <b>{summary.latest.data_base_year}년 {summary.latest.data_base_quarter}분기</b>
          </article>
        </div>
      </section>

      <section className="card market-history-table-card">
        <div className="section-heading-row">
          <div>
            <h3>상권 분석 이력</h3>
            <p className="muted">상세보기를 눌러 summary_json, compare_json, internal_json 기준 결과를 확인합니다.</p>
          </div>
          <span className="tag">최근 분석순</span>
        </div>

        <div className="market-history-list">
          <div className="market-history-row head">
            <span>분석일</span>
            <span>선택 기간</span>
            <span>분석 기준 기간</span>
            <span>내 가게 매출</span>
            <span>상권 평균</span>
            <span>분석 단위</span>
            <span>업종</span>
            <span>상태</span>
            <span>상세</span>
          </div>
          {marketHistoryRows.map((row) => (
            <div className="market-history-row" key={row.market_analysis_id}>
              <span>
                <b>{row.created_at?.replace("T", " ").slice(0, 16)}</b>
                <small>market_analysis_id: {row.market_analysis_id}</small>
              </span>
              <span>{row.period_label}</span>
              <span>{getPeriodLabel(row)}</span>
              <span>{row.summary_json.find((item) => item.summaryKey === "my_sales")?.displayValue}</span>
              <span>{row.summary_json.find((item) => item.summaryKey === "area_sales")?.displayValue}</span>
              <span>{row.api_area_level}</span>
              <span>{row.category}</span>
              <span><em>{formatStatus(row.status)}</em></span>
              <span>
                <button className="btn ghost tiny" type="button" onClick={() => toggleDetail(row.market_analysis_id)}>
                  {selectedHistoryId === row.market_analysis_id ? "닫기" : "상세보기"}
                </button>
              </span>
            </div>
          ))}
        </div>
      </section>

      {selectedHistory && (
        <section className="card market-history-detail-card">
          <div className="section-heading-row">
            <div>
              <span className="tag green">상세 분석</span>
              <h3>{selectedHistory.period_label} 상권 분석 상세</h3>
              <p className="muted">공공 API 제공 지역 단위 기준으로 저장된 결과입니다.</p>
            </div>
            <button className="btn ghost" type="button" onClick={() => setSelectedHistoryId(null)}>상세 닫기</button>
          </div>

          <div className="market-history-detail-grid">
            <article>
              <small>사업장</small>
              <b>{activeBusiness?.name || "현재 사업장"}</b>
              <span>{selectedHistory.sido} {selectedHistory.sigungu} {selectedHistory.dong}</span>
            </article>
            <article>
              <small>분석 기준 기간</small>
              <b>{getPeriodLabel(selectedHistory)}</b>
              <span>{selectedHistory.start_date} ~ {selectedHistory.end_date}</span>
            </article>
            <article>
              <small>분석 단위</small>
              <b>{selectedHistory.api_area_level}</b>
              <span>행정코드 {selectedHistory.admin_code}</span>
            </article>
            <article>
              <small>업종 기준</small>
              <b>{selectedHistory.category}</b>
              <span>업종코드 {selectedHistory.category_code}</span>
            </article>
          </div>

          <div className="market-history-detail-metrics">
            {selectedHistory.summary_json.map((card) => (
              <article key={card.summaryKey}>
                <small>{card.label}</small>
                <b>{card.displayValue}</b>
                <span>{card.caption}</span>
              </article>
            ))}
          </div>

          <div className="market-history-detail-columns">
            <div>
              <h4>비교표</h4>
              <ul>
                {selectedHistory.compare_json.map((item) => <li key={item.metricKey}>{item.label}: {item.displayMyValue} / 상권 {item.displayAreaValue} / 차이 {item.displayDiff}</li>)}
              </ul>
            </div>
            <div>
              <h4>내부 지표</h4>
              <ul>
                {selectedHistory.internal_json.map((item) => <li key={item.metricKey}>{item.label}: {item.displayValue} ({item.source})</li>)}
              </ul>
            </div>
            <div>
              <h4>사용 API 캐시</h4>
              <ul>
                {selectedHistory.api_ref_json.map((item) => <li key={item.cacheId}>{item.apiType}: cache_id {item.cacheId}</li>)}
              </ul>
            </div>
          </div>
        </section>
      )}
    </Screen>
  );
}
