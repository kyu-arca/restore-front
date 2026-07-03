import { useEffect, useMemo, useState } from "react";
import { writeJsonStorage } from "../../common/storage";
import { createPerformanceTrackingRequest, getAvailablePerformancePlans, getPerformanceTrackingHistory } from "./performanceApi";
import { performancePlanCandidates as performancePlanCandidateMock, performanceResults as performanceResultMock, performanceStatusGuides } from "./performanceMockData";
import { resolveBusinessId } from "../common/resolveBusinessId";

const PERFORMANCE_JOB_STORAGE_KEY = "restore-current-performance-job";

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

function getJudgementLabel(value) {
  return judgementLabels[value] || value || "아직 결과 없음";
}

function getReadableTrackingStatus(status) {
  const value = String(status || "");
  if (value === "추적 가능") return "성과 확인 가능";
  if (value === "이미 추적 완료") return "결과 있음";
  if (value === "추적 불가") return "아직 확인 불가";
  return value || "확인 필요";
}

function normalizeBusinessId(...values) {
  return resolveBusinessId(...values);
}

function getMonthLastDate(year, month) {
  return new Date(year, month, 0).getDate();
}

function resolveTrackingDateRange(trackablePeriod) {
  const matches = String(trackablePeriod || "").match(/\d{4}\.\d{2}/g);
  if (!matches?.length) return { startDate: null, endDate: null };

  const [startMonth] = matches;
  const endMonth = matches[matches.length - 1];
  const [startYear, startMonthNumber] = startMonth.split(".").map(Number);
  const [endYear, endMonthNumber] = endMonth.split(".").map(Number);
  const lastDate = getMonthLastDate(endYear, endMonthNumber);

  return {
    startDate: `${startYear}-${String(startMonthNumber).padStart(2, "0")}-01`,
    endDate: `${endYear}-${String(endMonthNumber).padStart(2, "0")}-${String(lastDate).padStart(2, "0")}`,
  };
}

function normalizePerformanceCreateResponse(response = {}) {
  const performanceTrackingId =
    response.performanceTrackingId ??
    response.trackingId ??
    response.performance_tracking_id ??
    response.id;

  return {
    performanceTrackingId,
    status: response.status || "PROCESSING",
    step: response.step || "COLLECTING_DATA",
    message: response.message || "성과 확인 요청이 접수되었습니다.",
    createdAt: response.createdAt || new Date().toISOString(),
  };
}

function getCandidateButton(candidate) {
  if (candidate.trackingStatusLabel === "추적 가능") return { label: "성과 확인하기", enabled: true, mode: "request" };
  if (candidate.trackingStatusLabel === "이미 추적 완료") return { label: "결과 보기", enabled: true, mode: "result" };
  return { label: candidate.disabledReason || performanceStatusGuides[candidate.trackingStatusLabel] || "아직 확인 불가", enabled: false, mode: "disabled" };
}

function getPlanStatusClass(status) {
  return String(status || "").replace(/\s/g, "-");
}

function getTrackingMetricNames(candidate) {
  const seed = candidate.tracking_seed_json || candidate.trackingSeedJson || {};
  const metrics = Array.isArray(seed.trackingMetrics)
    ? seed.trackingMetrics
    : Array.isArray(seed.tracking_metrics)
      ? seed.tracking_metrics
      : Array.isArray(seed.targetMetrics)
        ? seed.targetMetrics
        : Array.isArray(seed.target_metrics)
          ? seed.target_metrics
          : [];

  return metrics
    .map((item) => (typeof item === "string" ? item : item.metricName || item.metric_name || item.metricKey || item.metric_key))
    .filter(Boolean);
}

export default function PerformancePage({ ctx }) {
  const {
    page,
    Screen,
    go,
    selectedBusinessId,
    showMessage,
    setCurrentPerformanceJob,
    setSelectedPerformanceResultId,
  } = ctx;
  const [previewPlan, setPreviewPlan] = useState(null);
  const [planCandidates, setPlanCandidates] = useState(performancePlanCandidateMock);
  const [performanceResults, setPerformanceResults] = useState(performanceResultMock);
  const [selectedPlanId, setSelectedPlanId] = useState(performancePlanCandidateMock[0]?.plan_id || "");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingPlans, setIsLoadingPlans] = useState(false);

  const selectedPlan = useMemo(
    () => planCandidates.find((item) => String(item.plan_id) === String(selectedPlanId)) || planCandidates[0],
    [planCandidates, selectedPlanId],
  );

  const businessId = normalizeBusinessId(selectedBusinessId);

  useEffect(() => {
    if (page !== "performance" || !businessId) return undefined;

    let stopped = false;
    const timer = window.setTimeout(() => {
      if (stopped) return;
      setIsLoadingPlans(true);

      getAvailablePerformancePlans(businessId)
        .then((response) => {
          if (stopped) return;
          const candidates = Array.isArray(response) ? response : [];
          setPlanCandidates(candidates);
          setSelectedPlanId((prev) => {
            if (candidates.some((item) => String(item.plan_id) === String(prev))) return prev;
            return candidates[0]?.plan_id || "";
          });
        })
        .catch((error) => {
          if (stopped) return;
          console.error("[re:store] performance available plans fetch failed", error);
          setPlanCandidates(performancePlanCandidateMock);
          showMessage("성과 확인 가능한 계획 목록을 불러오지 못해 임시 데이터를 표시합니다.");
        })
        .finally(() => {
          if (!stopped) setIsLoadingPlans(false);
        });

      getPerformanceTrackingHistory(businessId)
        .then((response) => {
          if (stopped) return;
          setPerformanceResults(Array.isArray(response) ? response : []);
        })
        .catch((error) => {
          if (stopped) return;
          console.error("[re:store] performance history fetch failed", error);
          setPerformanceResults(performanceResultMock);
        });
    }, 0);

    return () => {
      stopped = true;
      window.clearTimeout(timer);
    };
  }, [businessId, page, showMessage]);

  if (page !== "performance") return null;

  const openResult = (resultId = "TRK-001") => {
    setSelectedPerformanceResultId(resultId);
    go("performance-result");
  };

  const handleLoadingPreview = () => {
    const previewJob = {
      performanceTrackingId: "PREVIEW-PERFORMANCE",
      status: "PROCESSING",
      step: "COLLECTING_DATA",
      message: "실행계획 데이터를 확인하고 있습니다.",
      createdAt: new Date().toISOString(),
      previewMode: true,
    };

    setPreviewPlan(null);
    setCurrentPerformanceJob(previewJob);
    writeJsonStorage(PERFORMANCE_JOB_STORAGE_KEY, previewJob);
    go("performance-loading");
  };

  const requestTracking = async () => {
    const targetPlan = previewPlan || selectedPlan;
    if (!targetPlan || isSubmitting) return;

    const { startDate, endDate } = resolveTrackingDateRange(targetPlan.trackablePeriod);
    if (!startDate || !endDate) {
      showMessage("성과를 확인할 기간을 계산할 수 없습니다. 실행계획의 기간 정보를 확인해 주세요.");
      return;
    }

    const payload = {
      businessId: normalizeBusinessId(targetPlan.business_id, selectedBusinessId),
      actionPlanId: targetPlan.plan_id,
      startDate,
      endDate,
    };

    setIsSubmitting(true);

    try {
      const response = await createPerformanceTrackingRequest(payload);
      const job = normalizePerformanceCreateResponse(response);

      if (!job.performanceTrackingId) {
        throw new Error("성과 확인 요청 응답에 performanceTrackingId가 없습니다.");
      }

      setPreviewPlan(null);
      setCurrentPerformanceJob(job);
      writeJsonStorage(PERFORMANCE_JOB_STORAGE_KEY, job);
      go("performance-loading");
    } catch (error) {
      console.error("[re:store] performance tracking request failed", error);
      showMessage("성과 확인 요청에 실패했습니다. 잠시 후 다시 시도해 주세요.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedAction = selectedPlan ? getCandidateButton(selectedPlan) : null;
  const latestResult = performanceResults[0];

  return (
    <Screen
      className="performance-screen"
      title="성과 확인 요청"
      subtitle="완료한 실행계획을 골라 매출, 손실, 객단가가 어떻게 달라졌는지 확인합니다."
    >
      <section className="card performance-request-rule-card">
        <div>
          <span className="tag green">조회 기준</span>
          <h3>완료한 실행계획을 기준으로 성과를 확인합니다.</h3>
          <p className="muted">아직 끝나지 않은 달은 제외하고, 장부가 정리된 기간만 사용합니다.</p>
          <button className="ghost" type="button" onClick={handleLoadingPreview}>분석 준비 화면 보기</button>
        </div>
        <div className="performance-request-rule-grid">
          <article>
            <small>확인 대상</small>
            <b>실행계획 1개</b>
            <span>선택한 계획 기준</span>
          </article>
          <article>
            <small>확인 기간</small>
            <b>자동 계산</b>
            <span>실행 후 장부가 있는 기간</span>
          </article>
          <article>
            <small>최근 결과</small>
            <b>{getJudgementLabel(latestResult?.ai_judgement)}</b>
            <span>{latestResult?.completed_at?.slice(0, 10) || "-"}</span>
          </article>
        </div>
      </section>

      <section className="card performance-select-card">
        <div className="section-heading-row">
          <div>
            <h3>성과를 확인할 실행계획 선택</h3>
            <p className="muted">계획에서 정한 확인 지표 중 장부로 확인 가능한 항목을 보여줍니다.</p>
          </div>
          <span className="tag">{isLoadingPlans ? "목록 불러오는 중" : "계획별로 확인"}</span>
        </div>

        <div className="performance-plan-picker-grid">
          <div className="performance-plan-picker-list" role="listbox" aria-label="성과 확인 실행계획 선택">
            {planCandidates.map((candidate) => {
              const action = getCandidateButton(candidate);
              const isActive = String(candidate.plan_id) === String(selectedPlan?.plan_id);
              return (
                <button
                  className={`performance-plan-picker-item${isActive ? " active" : ""}`}
                  key={candidate.plan_id}
                  type="button"
                  onClick={() => setSelectedPlanId(candidate.plan_id)}
                >
                  <span>
                    <b>{candidate.plan_name}</b>
                    <small>{candidate.diagnosis_name}</small>
                  </span>
                  <em className={`performance-status ${getPlanStatusClass(candidate.trackingStatusLabel)}`}>{getReadableTrackingStatus(candidate.trackingStatusLabel)}</em>
                  <small>{action.mode === "request" ? `분석 기간 ${candidate.trackablePeriod}` : action.label}</small>
                </button>
              );
            })}
          </div>

          {selectedPlan && (
            <article className="performance-selected-plan-card">
              <div className="performance-selected-plan-head">
                <div>
                  <span className={`performance-status ${getPlanStatusClass(selectedPlan.trackingStatusLabel)}`}>{getReadableTrackingStatus(selectedPlan.trackingStatusLabel)}</span>
                  <h3>{selectedPlan.plan_name}</h3>
                  <p>선택한 실행계획을 기준으로 성과를 확인합니다.</p>
                </div>
                <button
                  className={selectedAction?.mode === "request" ? "primary" : "ghost"}
                  type="button"
                  disabled={!selectedAction?.enabled}
                  onClick={() => {
                    if (selectedAction?.mode === "result") openResult(selectedPlan.resultId);
                    if (selectedAction?.mode === "request") setPreviewPlan(selectedPlan);
                  }}
                >
                  {selectedAction?.label}
                </button>
              </div>

              <div className="performance-selected-plan-meta">
                <span><small>연결 진단</small><b>{selectedPlan.diagnosis_name}</b></span>
                <span><small>실행 기간</small><b>{selectedPlan.start_date} ~ {selectedPlan.end_date}</b></span>
                <span><small>확인 기간</small><b>{selectedPlan.trackablePeriod}</b></span>
                <span><small>실행률</small><b>{(selectedPlan.taskSummary?.completionRate || 0)}%</b></span>
                <span><small>완료 항목</small><b>{(selectedPlan.taskSummary?.completedTaskCount || 0)}/{(selectedPlan.taskSummary?.totalTaskCount || 0)}개</b></span>
              </div>

              <div className="performance-progress-panel">
                <div className="performance-progress-head">
                  <b>이 계획에서 확인할 지표</b>
                  <span>{getTrackingMetricNames(selectedPlan).length}개</span>
                </div>
                <div className="performance-related-metric-chips">
                  {getTrackingMetricNames(selectedPlan).map((name) => <span key={name}>{name}</span>)}
                </div>
                <div className="performance-progress-track" aria-label={`실행률 ${(selectedPlan.taskSummary?.completionRate || 0)}%`}>
                  <i style={{ width: `${(selectedPlan.taskSummary?.completionRate || 0)}%` }} />
                </div>
                <div className="performance-task-columns compact">
                  <section>
                    <h4>완료 항목</h4>
                    <ul>{(selectedPlan.taskSummary?.completedTasks || []).length ? (selectedPlan.taskSummary.completedTasks || []).slice(0, 4).map((item) => <li key={item}>{item}</li>) : <li>완료 기록 없음</li>}</ul>
                  </section>
                  <section>
                    <h4>보완할 항목</h4>
                    <ul>{(selectedPlan.taskSummary?.incompleteTasks || []).length ? (selectedPlan.taskSummary.incompleteTasks || []).slice(0, 4).map((item) => <li key={item}>{item}</li>) : <li>추가 보완 항목 없음</li>}</ul>
                  </section>
                </div>
              </div>
            </article>
          )}
        </div>
      </section>

      {previewPlan && (
        <div className="modal-backdrop" onMouseDown={() => setPreviewPlan(null)}>
          <section className="crud-modal wide-modal performance-preview-modal" onMouseDown={(event) => event.stopPropagation()}>
            <div className="crud-modal-header">
              <div>
                <small>성과 확인</small>
                <h2>성과 확인 요청 미리보기</h2>
                <p>선택한 실행계획과 확인 기간을 요청 전에 확인합니다.</p>
              </div>
              <button type="button" onClick={() => setPreviewPlan(null)} aria-label="닫기">×</button>
            </div>
            <div className="crud-modal-body performance-preview-body">
              <div className="performance-preview-grid">
                <article>
                  <small>선택한 실행계획</small>
                  <b>{previewPlan.plan_name}</b>
                  <span>선택한 계획 기준</span>
                </article>
                <article>
                  <small>연결 진단</small>
                  <b>{previewPlan.diagnosis_name}</b>
                  <span>연결된 진단 기준</span>
                </article>
                <article>
                  <small>실행률</small>
                  <b>{(previewPlan.taskSummary?.completionRate || 0)}%</b>
                  <span>완료 {(previewPlan.taskSummary?.completedTaskCount || 0)}/{(previewPlan.taskSummary?.totalTaskCount || 0)}개</span>
                </article>
                <article>
                  <small>확인 기간</small>
                  <b>{previewPlan.trackablePeriod}</b>
                  <span>장부가 정리된 기간만 사용</span>
                </article>
              </div>

              <div className="performance-preview-columns">
                <section>
                  <h4>추적 지표</h4>
                  <ul>{getTrackingMetricNames(previewPlan).map((item) => <li key={item}>{item}</li>)}</ul>
                </section>
                <section>
                  <h4>확인에 사용하는 데이터</h4>
                  <ul>
                    <li>매출 내역: 매출, 주문 수, 객단가, 상품별 판매 흐름</li>
                    <li>지출 내역: 전체 지출과 주요 지출 항목</li>
                    <li>손실 내역: 폐기·손실 금액과 주요 손실 항목</li>
                    <li>상품 정보: 상품명, 원가, 판매 상태</li>
                  </ul>
                </section>
                <section>
                  <h4>이번 화면에서 확인하지 않는 데이터</h4>
                  <ul>
                    <li>앱에 아직 연결되지 않은 외부 플랫폼 상세 데이터</li>
                    <li>개인 고객을 식별해야 하는 데이터</li>
                  </ul>
                </section>
              </div>

              <div className="performance-caution-box">
                <b>주의</b>
                <p>성과 확인 결과는 실행계획 이후 지표 흐름을 참고하는 자료입니다. 특정 실행계획 하나가 매출/이익 변화를 직접 발생시켰다고 단정하지 않습니다.</p>
              </div>
            </div>
            <div className="modal-footer">
              <button className="ghost" type="button" onClick={handleLoadingPreview}>분석 준비 화면 보기</button>
              <button className="ghost" type="button" onClick={() => setPreviewPlan(null)}>취소</button>
              <button className="primary" type="button" disabled={isSubmitting} onClick={requestTracking}>{isSubmitting ? "요청 접수 중..." : "성과 확인 요청"}</button>
            </div>
          </section>
        </div>
      )}
    </Screen>
  );
}
