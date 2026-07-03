import { useEffect, useMemo, useState } from "react";
import { getPerformanceTrackingHistory } from "./performanceApi";
import { performanceResults as performanceResultMock } from "./performanceMockData";
import { resolveBusinessId } from "../common/resolveBusinessId";

const judgementLabels = {
  IMPROVED: "좋아지는 흐름",
  IMPROVED_WITH_CAUTION: "좋아지는 중 · 주의 필요",
  MIXED: "일부 개선",
  PARTIAL_KEEP: "일부 유지",
  NEED_CHECK: "확인 필요",
  NEEDS_ADJUSTMENT: "조정 필요",
  NOT_IMPROVED: "개선 미흡",
  LACK: "데이터 부족",
  INSUFFICIENT_DATA: "데이터 부족",
};

function getPlanName(row = {}) {
  return row.plan_name || row.planName || row.plan?.plan_name || row.plan?.planName || "실행계획";
}

function getPlanGoal(row = {}) {
  return row.plan_goal || row.planGoal || row.plan?.plan_goal || row.plan?.planGoal || "";
}

function getPeriod(row = {}) {
  const start = row.analysis_start_month || row.analysisStartMonth || row.start_month || row.startMonth;
  const end = row.analysis_end_month || row.analysisEndMonth || row.end_month || row.endMonth;
  if (!start && !end) return "-";
  if (start === end || !end) return start || end;
  return `${start} ~ ${end}`;
}

function getCreatedDate(row = {}) {
  return row.created_at?.slice(0, 10) || row.createdAt?.slice(0, 10) || "-";
}

function formatRate(value) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return "-";
  return `${numeric > 0 ? "+" : ""}${numeric.toFixed(1)}%`;
}

export default function PerformanceHistoryPage({ ctx }) {
  const {
    page,
    Screen,
    go,
    selectedBusinessId,
    setSelectedPerformanceResultId,
  } = ctx;
  const [keyword, setKeyword] = useState("");
  const [statusFilter, setStatusFilter] = useState("전체");
  const [periodFilter, setPeriodFilter] = useState("전체");
  const [sortOrder, setSortOrder] = useState("latest");
  const [rows, setRows] = useState(performanceResultMock);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const businessId = resolveBusinessId(selectedBusinessId);

  useEffect(() => {
    if (page !== "performance-history" || !businessId) return undefined;

    let stopped = false;
    const timer = window.setTimeout(() => {
      if (stopped) return;
      setLoading(true);
      setErrorMessage("");

      getPerformanceTrackingHistory(businessId)
        .then((response) => {
          if (stopped) return;
          setRows(Array.isArray(response) ? response : []);
        })
        .catch((error) => {
          if (stopped) return;
          console.error("[re:store] performance history fetch failed", error);
          setRows(performanceResultMock);
          setErrorMessage("성과 확인 이력을 불러오지 못해 임시 데이터를 표시합니다.");
        })
        .finally(() => {
          if (!stopped) setLoading(false);
        });
    }, 0);

    return () => {
      stopped = true;
      window.clearTimeout(timer);
    };
  }, [businessId, page]);

  const filteredRows = useMemo(() => {
    const nextRows = rows.filter((item) => {
      const statusLabel = judgementLabels[item.ai_judgement] || item.ai_judgement || "";
      const keywordText = `${getPlanName(item)} ${getPlanGoal(item)} ${statusLabel}`.toLowerCase();
      const keywordMatch = !keyword || keywordText.includes(keyword.toLowerCase());
      const statusMatch = statusFilter === "전체" || statusLabel === statusFilter;
      const periodMatch = periodFilter === "전체" || getPeriod(item).includes(periodFilter);
      return keywordMatch && statusMatch && periodMatch;
    });

    return [...nextRows].sort((a, b) => {
      const left = a.created_at || a.createdAt || "";
      const right = b.created_at || b.createdAt || "";
      return sortOrder === "latest" ? right.localeCompare(left) : left.localeCompare(right);
    });
  }, [keyword, periodFilter, rows, sortOrder, statusFilter]);

  if (page !== "performance-history") return null;

  const openDetail = (resultId) => {
    setSelectedPerformanceResultId(resultId);
    go("performance-detail");
  };

  return (
    <Screen
      className="performance-screen performance-history-screen"
      title="성과 확인 이력"
      subtitle="이전에 확인한 실행계획 성과를 다시 볼 수 있습니다."
    >
      <section className="card performance-filter-card">
        <div className="performance-filter-row">
          <input value={keyword} onChange={(event) => setKeyword(event.target.value)} placeholder="계획명 또는 결과 상태 검색" />
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            <option>전체</option>
            <option>좋아지는 흐름</option>
            <option>좋아지는 중 · 주의 필요</option>
            <option>일부 개선</option>
            <option>일부 유지</option>
            <option>확인 필요</option>
            <option>데이터 부족</option>
          </select>
          <select value={periodFilter} onChange={(event) => setPeriodFilter(event.target.value)}>
            <option>전체</option>
            <option>2026-03</option>
            <option>2026-04</option>
            <option>2026-05</option>
            <option>2026-06</option>
          </select>
          <select value={sortOrder} onChange={(event) => setSortOrder(event.target.value)}>
            <option value="latest">최신순</option>
            <option value="oldest">오래된순</option>
          </select>
          <button className="ghost" type="button">조회</button>
        </div>
        {errorMessage && <p className="form-error-message">{errorMessage}</p>}
      </section>

      <section className="card performance-history-table-card owner-performance-history-card">
        <div className="section-heading-row">
          <div>
            <h3>성과 확인 이력</h3>
            <p className="muted">상세보기에서 실행계획 이후 매출, 손실, 연결 지표 흐름을 확인합니다.</p>
          </div>
          <span className="tag">{loading ? "불러오는 중" : `${filteredRows.length}건`}</span>
        </div>

        <div className="performance-history-list owner-performance-history-list">
          <div className="performance-history-row head owner-history-row">
            <span>실행계획</span>
            <span>확인 기간</span>
            <span>매출 변화</span>
            <span>손실 변화</span>
            <span>결과</span>
            <span>확인일</span>
            <span>상세</span>
          </div>
          {filteredRows.map((row) => (
            <div className="performance-history-row owner-history-row" key={row.performance_tracking_id || row.performanceTrackingId}>
              <span><b>{getPlanName(row)}</b><small>{getPlanGoal(row)}</small></span>
              <span>{getPeriod(row)}</span>
              <span>{formatRate(row.sales_change_rate ?? row.salesChangeRate)}</span>
              <span>{formatRate(row.loss_change_rate ?? row.lossChangeRate)}</span>
              <span><em>{judgementLabels[row.ai_judgement] || row.ai_judgement || "확인 필요"}</em></span>
              <span>{getCreatedDate(row)}</span>
              <span><button className="ghost small" type="button" onClick={() => openDetail(row.performance_tracking_id || row.performanceTrackingId)}>상세보기</button></span>
            </div>
          ))}
        </div>
      </section>
    </Screen>
  );
}
