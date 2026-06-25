import { useMemo, useState } from "react";
import { performanceHistorySummary, performanceResults } from "./performanceMockData";

const judgementLabels = {
  IMPROVED: "개선 흐름",
  PARTIAL_KEEP: "일부 유지",
  NEED_CHECK: "확인 필요",
  LACK: "데이터 부족",
};

function getPeriod(row) {
  return row.analysis_start_month === row.analysis_end_month
    ? row.analysis_start_month
    : `${row.analysis_start_month} ~ ${row.analysis_end_month}`;
}

export default function PerformanceHistoryPage({ ctx }) {
  const {
    page,
    Screen,
    MiniStat,
    go,
    setSelectedPerformanceResultId,
  } = ctx;
  const [keyword, setKeyword] = useState("");
  const [statusFilter, setStatusFilter] = useState("전체");
  const [periodFilter, setPeriodFilter] = useState("전체");
  const [sortOrder, setSortOrder] = useState("latest");

  const filteredRows = useMemo(() => {
    const rows = performanceResults.filter((item) => {
      const keywordText = `${item.performance_tracking_id} ${item.plan?.plan_name || ""} ${item.plan?.plan_goal || ""}`.toLowerCase();
      const keywordMatch = !keyword || keywordText.includes(keyword.toLowerCase());
      const statusLabel = judgementLabels[item.ai_judgement] || item.ai_judgement;
      const statusMatch = statusFilter === "전체" || statusLabel === statusFilter;
      const periodMatch = periodFilter === "전체" || getPeriod(item).includes(periodFilter);
      return keywordMatch && statusMatch && periodMatch;
    });
    return [...rows].sort((a, b) => {
      const left = a.created_at || "";
      const right = b.created_at || "";
      return sortOrder === "latest" ? right.localeCompare(left) : left.localeCompare(right);
    });
  }, [keyword, statusFilter, periodFilter, sortOrder]);

  if (page !== "performance-history") return null;

  const openDetail = (resultId) => {
    setSelectedPerformanceResultId(resultId);
    go("performance-detail");
  };

  return (
    <Screen
      className="performance-screen performance-history-screen"
      title="성과추적 이력 조회"
      subtitle="performance_tracking에 저장된 성과추적 결과를 다시 확인합니다."
    >
      <div className="dashboard-kpis performance-summary-kpis">
        <MiniStat label="전체 성과추적" value={`${performanceHistorySummary.total}건`} />
        <MiniStat label="개선 흐름" value={`${performanceHistorySummary.improved}건`} />
        <MiniStat label="확인 필요" value={`${performanceHistorySummary.needCheck}건`} />
        <MiniStat label="데이터 부족" value={`${performanceHistorySummary.dataShortage}건`} />
      </div>

      <section className="card performance-filter-card">
        <div className="performance-filter-row">
          <input value={keyword} onChange={(event) => setKeyword(event.target.value)} placeholder="계획명 또는 성과추적 ID 검색" />
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            <option>전체</option>
            <option>개선 흐름</option>
            <option>일부 유지</option>
            <option>확인 필요</option>
            <option>데이터 부족</option>
          </select>
          <select value={periodFilter} onChange={(event) => setPeriodFilter(event.target.value)}>
            <option>전체</option>
            <option>2026-04</option>
            <option>2026-05</option>
          </select>
          <select value={sortOrder} onChange={(event) => setSortOrder(event.target.value)}>
            <option value="latest">최신순</option>
            <option value="oldest">오래된순</option>
          </select>
          <button className="ghost" type="button">조회</button>
        </div>
      </section>

      <section className="card performance-history-table-card">
        <div className="section-heading-row">
          <div>
            <h3>성과추적 이력</h3>
            <p className="muted">상세보기에서 metric_result_json과 chart_json으로 렌더링된 결과를 확인합니다.</p>
          </div>
          <span className="tag">{filteredRows.length}건</span>
        </div>

        <div className="performance-history-list">
          <div className="performance-history-row head">
            <span>성과추적 ID</span>
            <span>연결 실행계획명</span>
            <span>추적 기간</span>
            <span>매출 변화율</span>
            <span>손실 변화율</span>
            <span>AI 판단</span>
            <span>생성일</span>
            <span>상세</span>
          </div>
          {filteredRows.map((row) => (
            <div className="performance-history-row" key={row.performance_tracking_id}>
              <span><b>{row.performance_tracking_id}</b><small>plan_id: {row.plan_id}</small></span>
              <span>{row.plan?.plan_name || "-"}</span>
              <span>{getPeriod(row)}</span>
              <span>{Number(row.sales_change_rate || 0).toFixed(1)}%</span>
              <span>{Number(row.loss_change_rate || 0).toFixed(1)}%</span>
              <span><em>{judgementLabels[row.ai_judgement] || row.ai_judgement}</em></span>
              <span>{row.created_at?.slice(0, 10) || "-"}</span>
              <span><button className="ghost small" type="button" onClick={() => openDetail(row.performance_tracking_id)}>상세보기</button></span>
            </div>
          ))}
        </div>
      </section>
    </Screen>
  );
}
