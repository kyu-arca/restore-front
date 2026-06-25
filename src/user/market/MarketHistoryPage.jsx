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

function getSummaryValue(row, key) {
  return row.summary_json.find((item) => item.summaryKey === key)?.displayValue || "-";
}

function cleanCaption(caption = "") {
  return caption
    .replace("sales.amount 기준", "내 장부 기준")
    .replace("외부 상권 API 기준", "상권 데이터 기준");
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
    <Screen title="상권분석 이력 조회" subtitle="이전에 실행한 상권 분석 기준 기간과 주요 비교 결과를 확인합니다.">
      <section className="card market-history-summary-card">
        <div>
          <span className="tag green">이력 조회</span>
          <h3>{activeBusiness?.name || "현재 사업장"} 상권 분석 이력</h3>
          <p className="muted">외부 상권 데이터는 최신 완료 분기 기준으로 저장되며, 분석 당시 기준 기간을 함께 보관합니다.</p>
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
            <p className="muted">상세보기를 눌러 분석 당시 기준, 비교 결과, 주요 확인 포인트를 함께 확인합니다.</p>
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
            <span>매출 차이</span>
            <span>객단가 차이</span>
            <span>상태</span>
            <span>상세</span>
          </div>
          {marketHistoryRows.map((row) => (
            <div className="market-history-row" key={row.market_analysis_id}>
              <span>
                <b>{row.created_at?.replace("T", " ").slice(0, 16)}</b>
                <small>분석 ID {row.market_analysis_id}</small>
              </span>
              <span>{row.period_label}</span>
              <span>{getPeriodLabel(row)}</span>
              <span>{getSummaryValue(row, "my_sales")}</span>
              <span>{getSummaryValue(row, "area_sales")}</span>
              <span>{getSummaryValue(row, "sales_gap")}</span>
              <span>{getSummaryValue(row, "ticket_gap")}</span>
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
              <p className="muted">분석 당시 저장된 기준 기간과 주요 비교 지표입니다.</p>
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
              <small>분석 지역</small>
              <b>{selectedHistory.sido} {selectedHistory.sigungu} {selectedHistory.dong}</b>
              <span>동일 업종 상권 기준</span>
            </article>
            <article>
              <small>업종 기준</small>
              <b>{selectedHistory.category}</b>
              <span>동일 업종 비교</span>
            </article>
          </div>

          <div className="market-history-detail-metrics">
            {selectedHistory.summary_json.map((card) => (
              <article key={card.summaryKey}>
                <small>{card.label}</small>
                <b>{card.displayValue}</b>
                <span>{cleanCaption(card.caption)}</span>
              </article>
            ))}
          </div>

          <div className="market-history-detail-columns">
            <div>
              <h4>주요 해석</h4>
              <p>상권 평균과 내 가게 지표의 차이가 큰 항목을 우선 확인합니다.</p>
            </div>
            <div>
              <h4>비교 포인트</h4>
              <ul>
                {selectedHistory.compare_json.map((item) => <li key={item.metricKey}>{item.label}: {item.displayMyValue} / 상권 {item.displayAreaValue} / 차이 {item.displayDiff}</li>)}
              </ul>
            </div>
            <div>
              <h4>확인 필요 항목</h4>
              <ul>
                {selectedHistory.internal_json.map((item) => <li key={item.metricKey}>{item.label}: {item.displayValue} ({item.note})</li>)}
              </ul>
            </div>
          </div>
        </section>
      )}

      <section className="card market-history-guide-card">
        <h3>이력 저장 기준</h3>
        <div className="structure-list">
          <div>
            <b>분석 기준 기간</b>
            <span>선택한 최근 N개 분기와 분석 당시 최신 제공 분기를 함께 저장합니다.</span>
          </div>
          <div>
            <b>비교 기준</b>
            <span>내 가게 장부 데이터와 외부 상권 데이터를 동일한 분기 범위 기준으로 비교합니다.</span>
          </div>
          <div>
            <b>활용 방식</b>
            <span>추후 같은 사업장에서 재분석할 때 이전 결과와 비교하거나 AI 진단 근거로 활용할 수 있습니다.</span>
          </div>
        </div>
      </section>
    </Screen>
  );
}
