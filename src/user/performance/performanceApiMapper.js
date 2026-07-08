import { performanceStatusGuides } from "./performanceConstants";

export function valueOf(source = {}, ...keys) {
  const foundKey = keys.find((key) => source?.[key] !== undefined && source?.[key] !== null && source?.[key] !== "");
  return foundKey ? source[foundKey] : undefined;
}

export function getPerformancePlanId(candidate = {}) {
  return valueOf(candidate, "planId", "plan_id", "actionPlanId", "action_plan_id", "id");
}

export function getPerformancePlanName(candidate = {}) {
  return valueOf(candidate, "planName", "plan_name", "name") || "실행계획";
}

export function getPerformancePlanGoal(candidate = {}) {
  return valueOf(candidate, "planGoal", "plan_goal", "goal") || "";
}

export function getPerformanceDiagnosisName(candidate = {}) {
  return valueOf(candidate, "diagnosisName", "diagnosis_name") || "연결 진단";
}

export function getTrackablePeriod(candidate = {}) {
  return valueOf(candidate, "trackablePeriod", "trackable_period") || "확인 가능 기간 미정";
}

export function getTrackingStatusLabel(candidate = {}) {
  return valueOf(candidate, "trackingStatusLabel", "tracking_status_label") || "확인 필요";
}

export function getPerformanceResultId(candidate = {}) {
  return valueOf(candidate, "resultId", "result_id", "performanceTrackingId", "performance_tracking_id");
}

export function getTaskSummary(candidate = {}) {
  return valueOf(candidate, "taskSummary", "task_summary") || {};
}

export function getPerformancePeriod(row = {}) {
  const start = valueOf(row, "analysisStartMonth", "analysis_start_month", "startMonth", "start_month");
  const end = valueOf(row, "analysisEndMonth", "analysis_end_month", "endMonth", "end_month");
  if (!start && !end) return "-";
  if (start === end || !end) return start || end;
  return `${start} ~ ${end}`;
}

export function getCreatedDate(row = {}) {
  return row.created_at?.slice(0, 10) || row.createdAt?.slice(0, 10) || "-";
}

export function normalizePerformanceCreateResponse(response = {}) {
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

export function getCandidateButton(candidate = {}) {
  const statusLabel = getTrackingStatusLabel(candidate);
  if (statusLabel === "추적 가능") return { label: "성과 확인하기", enabled: true, mode: "request" };
  if (statusLabel === "이미 추적 완료") return { label: "결과 보기", enabled: true, mode: "result" };
  return {
    label: candidate.disabledReason || candidate.disabled_reason || performanceStatusGuides[statusLabel] || "아직 확인 불가",
    enabled: false,
    mode: "disabled",
  };
}

export function getTrackingMetricNames(candidate = {}) {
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
    .map((item, index) => (typeof item === "string" ? item : item.metricName || item.metric_name || item.label || item.name || `확인 지표 ${index + 1}`))
    .filter(Boolean);
}

export function getNestedPlanName(row = {}) {
  return row.planName || row.plan_name || row.plan?.planName || row.plan?.plan_name || "실행계획";
}

export function getNestedPlanGoal(row = {}) {
  return row.planGoal || row.plan_goal || row.plan?.planGoal || row.plan?.plan_goal || "";
}
