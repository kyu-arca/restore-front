import { useMemo, useState } from "react";
import { writeJsonStorage } from "../../common/storage";
import { createPerformanceTrackingRequest } from "./performanceApi";
import { performancePlanCandidates, performanceResults, performanceStatusGuides } from "./performanceMockData";

const PERFORMANCE_JOB_STORAGE_KEY = "restore-current-performance-job";

function normalizeBusinessId(value) {
  if (typeof value === "number") return value;
  const numeric = Number(String(value || "").replace(/\D/g, ""));
  return Number.isFinite(numeric) && numeric > 0 ? numeric : value;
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
    message: response.message || "성과추적 요청이 접수되었습니다.",
    createdAt: response.createdAt || new Date().toISOString(),
  };
}

function getCandidateButton(candidate) {
  if (candidate.trackingStatusLabel === "추적 가능") return { label: "성과추적 요청", enabled: true, mode: "request" };
  if (candidate.trackingStatusLabel === "이미 추적 완료") return { label: "결과 보기", enabled: true, mode: "result" };
  return { label: candidate.disabledReason || performanceStatusGuides[candidate.trackingStatusLabel] || "요청 불가", enabled: false, mode: "disabled" };
}

function getPlanStatusClass(status) {
  return String(status || "").replace(/\s/g, "-");
}

function getTrackingMetricNames(candidate) {
  return candidate.tracking_seed_json?.targetMetrics?.map((item) => item.metricName) || [];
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
  const [selectedPlanId, setSelectedPlanId] = useState(performancePlanCandidates[0]?.plan_id || "");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const selectedPlan = useMemo(
    () => performancePlanCandidates.find((item) => item.plan_id === selectedPlanId) || performancePlanCandidates[0],
    [selectedPlanId],
  );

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
    const payload = {
      businessId: normalizeBusinessId(targetPlan.business_id ?? selectedBusinessId),
      actionPlanId: targetPlan.plan_id,
      startDate,
      endDate,
    };

    setIsSubmitting(true);

    try {
      const response = await createPerformanceTrackingRequest(payload);
      const job = normalizePerformanceCreateResponse(response);

      if (!job.performanceTrackingId) {
        throw new Error("성과추적 요청 응답에 performanceTrackingId가 없습니다.");
      }

      setPreviewPlan(null);
      setCurrentPerformanceJob(job);
      writeJsonStorage(PERFORMANCE_JOB_STORAGE_KEY, job);
      go("performance-loading");
    } catch (error) {
      console.error("[re:store] performance tracking request failed", error);
      showMessage("성과추적 요청에 실패했습니다. 백엔드 API 연결과 요청 DTO를 확인하세요.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedAction = selectedPlan ? getCandidateButton(selectedPlan) : null;
  const latestResult = performanceResults[0];

  return (
    <Screen
      className="performance-screen"
      title="성과추적 요청"
      subtitle="실행계획 1개를 선택하면 plan, plan_task, sales, expense, loss, product에서 계산 가능한 지표만 추적합니다."
    >
      <section className="card performance-request-rule-card">
        <div>
          <span className="tag green">조회 기준</span>
          <h3>완료된 실행계획을 기준으로 성과추적을 요청합니다.</h3>
          <p className="muted">현재 월은 장부 데이터가 완성되지 않았을 수 있으므로 분석 기간에서 제외합니다.</p>
          <button className="ghost" type="button" onClick={handleLoadingPreview}>로딩 화면 미리보기</button>
        </div>
        <div className="performance-request-rule-grid">
          <article>
            <small>추적 대상</small>
            <b>plan 1건</b>
            <span>plan_id 기준</span>
          </article>
          <article>
            <small>분석 기간</small>
            <b>자동 산정</b>
            <span>계획 종료 다음 월 ~ 현재 월의 전월</span>
          </article>
          <article>
            <small>최근 결과</small>
            <b>{latestResult?.ai_judgement || "-"}</b>
            <span>{latestResult?.completed_at?.slice(0, 10) || "-"}</span>
          </article>
        </div>
      </section>

      <section className="card performance-select-card">
        <div className="section-heading-row">
          <div>
            <h3>성과추적할 실행계획 선택</h3>
            <p className="muted">tracking_seed_json에 들어간 지표 중 현재 DB로 계산 가능한 항목만 화면에 표시합니다.</p>
          </div>
          <span className="tag">1회 요청 = 계획 1개</span>
        </div>

        <div className="performance-plan-picker-grid">
          <div className="performance-plan-picker-list" role="listbox" aria-label="성과추적 실행계획 선택">
            {performancePlanCandidates.map((candidate) => {
              const action = getCandidateButton(candidate);
              const isActive = candidate.plan_id === selectedPlan?.plan_id;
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
                  <em className={`performance-status ${getPlanStatusClass(candidate.trackingStatusLabel)}`}>{candidate.trackingStatusLabel}</em>
                  <small>{action.mode === "request" ? `분석 기간 ${candidate.trackablePeriod}` : action.label}</small>
                </button>
              );
            })}
          </div>

          {selectedPlan && (
            <article className="performance-selected-plan-card">
              <div className="performance-selected-plan-head">
                <div>
                  <span className={`performance-status ${getPlanStatusClass(selectedPlan.trackingStatusLabel)}`}>{selectedPlan.trackingStatusLabel}</span>
                  <h3>{selectedPlan.plan_name}</h3>
                  <p>plan_id: {selectedPlan.plan_id}</p>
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
                <span><small>분석 기간</small><b>{selectedPlan.trackablePeriod}</b></span>
                <span><small>실행률</small><b>{selectedPlan.taskSummary.completionRate}%</b></span>
                <span><small>완료 항목</small><b>{selectedPlan.taskSummary.completedTaskCount}/{selectedPlan.taskSummary.totalTaskCount}개</b></span>
              </div>

              <div className="performance-progress-panel">
                <div className="performance-progress-head">
                  <b>tracking_seed_json 기준 추적 지표</b>
                  <span>{getTrackingMetricNames(selectedPlan).length}개</span>
                </div>
                <div className="performance-related-metric-chips">
                  {getTrackingMetricNames(selectedPlan).map((name) => <span key={name}>{name}</span>)}
                </div>
                <div className="performance-progress-track" aria-label={`실행률 ${selectedPlan.taskSummary.completionRate}%`}>
                  <i style={{ width: `${selectedPlan.taskSummary.completionRate}%` }} />
                </div>
                <div className="performance-task-columns compact">
                  <section>
                    <h4>완료 항목</h4>
                    <ul>{selectedPlan.taskSummary.completedTasks.slice(0, 4).map((item) => <li key={item}>{item}</li>)}</ul>
                  </section>
                  <section>
                    <h4>미완료 항목</h4>
                    <ul>{selectedPlan.taskSummary.incompleteTasks.slice(0, 4).map((item) => <li key={item}>{item}</li>)}</ul>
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
                <small>성과추적</small>
                <h2>성과추적 요청 미리보기</h2>
                <p>선택한 실행계획과 자동 산정된 분석 기간을 요청 전에 확인합니다.</p>
              </div>
              <button type="button" onClick={() => setPreviewPlan(null)} aria-label="닫기">×</button>
            </div>
            <div className="crud-modal-body performance-preview-body">
              <div className="performance-preview-grid">
                <article>
                  <small>선택한 실행계획</small>
                  <b>{previewPlan.plan_name}</b>
                  <span>plan_id: {previewPlan.plan_id}</span>
                </article>
                <article>
                  <small>연결 진단</small>
                  <b>{previewPlan.diagnosis_name}</b>
                  <span>diagnosis_id: {previewPlan.diagnosis_id}</span>
                </article>
                <article>
                  <small>실행률</small>
                  <b>{previewPlan.taskSummary.completionRate}%</b>
                  <span>완료 {previewPlan.taskSummary.completedTaskCount}/{previewPlan.taskSummary.totalTaskCount}개</span>
                </article>
                <article>
                  <small>분석 기간</small>
                  <b>{previewPlan.trackablePeriod}</b>
                  <span>계획 종료 다음 달 ~ 현재 월의 전월</span>
                </article>
              </div>

              <div className="performance-preview-columns">
                <section>
                  <h4>추적 지표</h4>
                  <ul>{getTrackingMetricNames(previewPlan).map((item) => <li key={item}>{item}</li>)}</ul>
                </section>
                <section>
                  <h4>계산 가능한 DB 기준</h4>
                  <ul>
                    <li>sales: 매출, 주문 수, 객단가, 상품별 주문량/매출</li>
                    <li>expense: 전체 지출, 지출 카테고리별 금액</li>
                    <li>loss: 손실 금액, 손실 수량, 상품별 손실</li>
                    <li>product: 상품명, 원가, 마진 참고</li>
                  </ul>
                </section>
                <section>
                  <h4>제외 지표</h4>
                  <ul>
                    <li>현재 DB에 없는 외부 플랫폼 상세 지표</li>
                    <li>현재 DB에 없는 고객 식별 기반 지표</li>
                  </ul>
                </section>
              </div>

              <div className="performance-caution-box">
                <b>주의</b>
                <p>성과추적은 실행계획 이후 지표 흐름을 참고하는 자료입니다. 특정 실행계획 하나가 매출/이익 변화를 직접 발생시켰다고 단정하지 않습니다.</p>
              </div>
            </div>
            <div className="modal-footer">
              <button className="ghost" type="button" onClick={handleLoadingPreview}>로딩 화면 미리보기</button>
              <button className="ghost" type="button" onClick={() => setPreviewPlan(null)}>취소</button>
              <button className="primary" type="button" disabled={isSubmitting} onClick={requestTracking}>{isSubmitting ? "요청 접수 중..." : "성과추적 요청"}</button>
            </div>
          </section>
        </div>
      )}
    </Screen>
  );
}
