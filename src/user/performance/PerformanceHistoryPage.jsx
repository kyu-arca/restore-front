import { useEffect, useMemo, useState } from "react";
import { toContentArray } from "../../common/apiResponseMapper";
import { getPerformanceTrackingHistory } from "./performanceApi";
import { resolveBusinessId } from "../common/resolveBusinessId";
import { getJudgementLabel } from "./performanceConstants";
import {
  getCreatedDate,
  getNestedPlanGoal,
  getNestedPlanName,
  getPerformancePeriod,
} from "./performanceApiMapper";

function formatRate(value) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return "-";
  return `${numeric > 0 ? "+" : ""}${numeric.toFixed(1)}%`;
}

function extractPeriodMonths(periodText = "") {
  return (
    String(periodText || "")
      .match(/\d{4}[-.]\d{2}/g)
      ?.map((value) => value.replace(".", "-")) || []
  );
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
  const [rows, setRows] = useState([]);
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
          setRows(toContentArray(response));
        })
        .catch((error) => {
          if (stopped) return;
          console.error("[re:store] performance history fetch failed", error);
          setRows([]);
          setErrorMessage(
            "성과 확인 이력을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.",
          );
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
      const rawJudgement = item.ai_judgement || item.aiJudgement;
      const statusLabel = getJudgementLabel(rawJudgement, "");
      const keywordText =
        `${getNestedPlanName(item)} ${getNestedPlanGoal(item)} ${statusLabel}`.toLowerCase();
      const keywordMatch =
        !keyword || keywordText.includes(keyword.toLowerCase());
      const statusMatch =
        statusFilter === "전체" || statusLabel === statusFilter;
      const periodMatch =
        periodFilter === "전체" ||
        getPerformancePeriod(item).includes(periodFilter);
      return keywordMatch && statusMatch && periodMatch;
    });

    return [...nextRows].sort((a, b) => {
      const left = a.created_at || a.createdAt || "";
      const right = b.created_at || b.createdAt || "";
      return sortOrder === "latest"
        ? right.localeCompare(left)
        : left.localeCompare(right);
    });
  }, [keyword, periodFilter, rows, sortOrder, statusFilter]);

  const periodOptions = useMemo(() => {
    const months = new Set();
    rows.forEach((item) => {
      extractPeriodMonths(getPerformancePeriod(item)).forEach((month) =>
        months.add(month),
      );
    });
    return [...months].sort((a, b) => b.localeCompare(a));
  }, [rows]);

  if (page !== "performance-history") return null;

  const openDetail = (resultId) => {
    setSelectedPerformanceResultId(resultId);
    go("performance-history-detail");
  };

  return (
    <Screen
      className="performance-screen performance-history-screen"
      title="성과 확인 이력"
      subtitle="이전에 확인한 실행계획 성과를 다시 볼 수 있습니다."
    >
      <section className="card performance-filter-card">
        <div className="performance-filter-row">
          <input
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            placeholder="계획명 또는 결과 상태 검색"
          />
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option>전체</option>
            <option>좋아지는 흐름</option>
            <option>개선 관찰 · 주의 필요</option>
            <option>혼합</option>
            <option>일부 유지</option>
            <option>확인 필요</option>
            <option>데이터 부족</option>
          </select>
          <select
            value={periodFilter}
            onChange={(event) => setPeriodFilter(event.target.value)}
          >
            <option>전체</option>
            {periodOptions.map((month) => (
              <option key={month}>{month}</option>
            ))}
          </select>
          <select
            value={sortOrder}
            onChange={(event) => setSortOrder(event.target.value)}
          >
            <option value="latest">최신순</option>
            <option value="oldest">오래된순</option>
          </select>
          <button className="ghost" type="button">
            조회
          </button>
        </div>
        {errorMessage && <p className="form-error-message">{errorMessage}</p>}
      </section>

      <section className="card performance-history-table-card owner-performance-history-card">
        <div className="section-heading-row">
          <div>
            <h3>성과 확인 이력</h3>
            <p className="muted">
              상세보기에서 실행계획 이후 매출, 손실, 연결 지표 흐름을
              확인합니다.
            </p>
          </div>
          <span className="tag">
            {loading ? "불러오는 중" : `${filteredRows.length}건`}
          </span>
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
            <div
              className="performance-history-row owner-history-row"
              key={row.performance_tracking_id || row.performanceTrackingId}
            >
              <span data-label="실행계획">
                <b>{getNestedPlanName(row)}</b>
                <small>{getNestedPlanGoal(row)}</small>
              </span>
              <span data-label="확인 기간">{getPerformancePeriod(row)}</span>
              <span data-label="매출 변화">
                {formatRate(row.sales_change_rate ?? row.salesChangeRate)}
              </span>
              <span data-label="손실 변화">
                {formatRate(row.loss_change_rate ?? row.lossChangeRate)}
              </span>
              <span data-label="결과">
                <em>
                  {getJudgementLabel(
                    row.ai_judgement || row.aiJudgement,
                    "확인 필요",
                  )}
                </em>
              </span>
              <span data-label="확인일">{getCreatedDate(row)}</span>
              <span data-label="상세">
                <button
                  className="ghost small"
                  type="button"
                  onClick={() =>
                    openDetail(
                      row.performance_tracking_id || row.performanceTrackingId,
                    )
                  }
                >
                  상세보기
                </button>
              </span>
            </div>
          ))}
          {!loading && !filteredRows.length && (
            <section className="empty-state inline">
              <h3>조회된 성과 확인 이력이 없습니다.</h3>
              <p>성과 확인 요청을 완료하면 이 화면에서 다시 볼 수 있습니다.</p>
            </section>
          )}
        </div>
      </section>
    </Screen>
  );
}
