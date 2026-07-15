import { performanceStatusGuides } from "./performanceConstants";

export function valueOf(source = {}, ...keys) {
  const foundKey = keys.find(
    (key) =>
      source?.[key] !== undefined &&
      source?.[key] !== null &&
      source?.[key] !== "",
  );
  return foundKey ? source[foundKey] : undefined;
}

export function getPerformancePlanId(candidate = {}) {
  return valueOf(
    candidate,
    "planId",
    "plan_id",
    "actionPlanId",
    "action_plan_id",
    "id",
  );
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
  return (
    valueOf(candidate, "trackablePeriod", "trackable_period") ||
    "확인 가능 기간 미정"
  );
}

export function getTrackingStatusLabel(candidate = {}) {
  return (
    valueOf(candidate, "trackingStatusLabel", "tracking_status_label") ||
    "확인 필요"
  );
}

export function getPerformanceResultId(candidate = {}) {
  return valueOf(
    candidate,
    "resultId",
    "result_id",
    "performanceTrackingId",
    "performance_tracking_id",
  );
}

export function getSelectableStartMonth(candidate = {}) {
  return (
    valueOf(candidate, "selectableStartMonth", "selectable_start_month") || ""
  );
}

export function getSelectableEndMonth(candidate = {}) {
  return valueOf(candidate, "selectableEndMonth", "selectable_end_month") || "";
}

export function getTrackingCount(candidate = {}) {
  return Number(valueOf(candidate, "trackingCount", "tracking_count") || 0);
}

export function getLatestTrackingPeriod(candidate = {}) {
  const start = valueOf(
    candidate,
    "latestAnalysisStartMonth",
    "latest_analysis_start_month",
  );
  const end = valueOf(
    candidate,
    "latestAnalysisEndMonth",
    "latest_analysis_end_month",
  );
  if (!start && !end) return "";
  if (!end || start === end) return start || end;
  return `${start} ~ ${end}`;
}

export function getTrackedPeriods(candidate = {}) {
  const periods = valueOf(candidate, "trackingPeriods", "tracking_periods");
  if (!Array.isArray(periods)) return [];

  return periods.map((period) => ({
    performanceTrackingId: valueOf(
      period,
      "performanceTrackingId",
      "performance_tracking_id",
      "trackingId",
      "tracking_id",
      "id",
    ),
    analysisStartMonth: valueOf(
      period,
      "analysisStartMonth",
      "analysis_start_month",
      "startMonth",
      "start_month",
    ),
    analysisEndMonth: valueOf(
      period,
      "analysisEndMonth",
      "analysis_end_month",
      "endMonth",
      "end_month",
    ),
    status:
      valueOf(period, "status", "trackingStatus", "tracking_status") || "",
    completedAt: valueOf(period, "completedAt", "completed_at"),
  }));
}

export function hasTrackedPeriod(candidate = {}, startMonth, endMonth) {
  if (!startMonth || !endMonth) return false;
  return getTrackedPeriods(candidate).some(
    (period) =>
      String(period.status || "").toUpperCase() !== "FAILED" &&
      period.analysisStartMonth === startMonth &&
      period.analysisEndMonth === endMonth,
  );
}

function toBoolean(value) {
  if (typeof value === "boolean") return value;
  if (typeof value === "string") return value.toLowerCase() === "true";
  return Boolean(value);
}

export function canTrackPerformance(candidate = {}) {
  return toBoolean(valueOf(candidate, "canTrack", "can_track"));
}

export function canViewPerformanceResult(candidate = {}) {
  return toBoolean(valueOf(candidate, "canViewResult", "can_view_result"));
}

export function getTaskSummary(candidate = {}) {
  return valueOf(candidate, "taskSummary", "task_summary") || {};
}

export function getPerformancePeriod(row = {}) {
  const start = valueOf(
    row,
    "analysisStartMonth",
    "analysis_start_month",
    "startMonth",
    "start_month",
  );
  const end = valueOf(
    row,
    "analysisEndMonth",
    "analysis_end_month",
    "endMonth",
    "end_month",
  );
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
    productName: valueOf(response, "productName", "product_name") || "성과분석",
    selectedMonths: Number(
      valueOf(response, "selectedMonths", "selected_months") || 0,
    ),
    chargedPoints: Number(
      valueOf(response, "pointCost", "point_cost", "chargedPoints") || 0,
    ),
    remainingPoints: valueOf(response, "remainingPoints", "remaining_points"),
  };
}

export function getCandidateButton(candidate = {}) {
  const statusLabel = getTrackingStatusLabel(candidate);
  const canTrack = canTrackPerformance(candidate);
  const canViewResult = canViewPerformanceResult(candidate);

  if (canTrack) {
    return {
      label: canViewResult ? "새 기간으로 성과 확인" : "성과 확인하기",
      enabled: true,
      mode: "request",
    };
  }
  if (canViewResult) {
    return { label: "최근 결과 보기", enabled: true, mode: "result" };
  }
  return {
    label:
      candidate.disabledReason ||
      candidate.disabled_reason ||
      performanceStatusGuides[statusLabel] ||
      "아직 확인 불가",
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
    .map((item, index) =>
      typeof item === "string"
        ? item
        : item.metricName ||
          item.metric_name ||
          item.label ||
          item.name ||
          `확인 지표 ${index + 1}`,
    )
    .filter(Boolean);
}

export function getNestedPlanName(row = {}) {
  return (
    row.planName ||
    row.plan_name ||
    row.plan?.planName ||
    row.plan?.plan_name ||
    "실행계획"
  );
}

export function getNestedPlanGoal(row = {}) {
  return (
    row.planGoal ||
    row.plan_goal ||
    row.plan?.planGoal ||
    row.plan?.plan_goal ||
    ""
  );
}

export function hasValidPerformanceResult(response) {
  const candidate = response?.data || response?.result || response;
  if (!candidate || typeof candidate !== "object" || Array.isArray(candidate))
    return false;

  const meaningfulKeys = [
    "performanceTrackingId",
    "performance_tracking_id",
    "trackingId",
    "tracking_id",
    "id",
    "aiJudgement",
    "ai_judgement",
    "summary",
    "oneLine",
    "one_line",
    "metricResultJson",
    "metric_result_json",
    "chartJson",
    "chart_json",
    "resultJson",
    "result_json",
    "analysisStartMonth",
    "analysis_start_month",
    "startMonth",
    "start_month",
  ];

  if (
    meaningfulKeys.some(
      (key) =>
        candidate[key] !== undefined &&
        candidate[key] !== null &&
        candidate[key] !== "",
    )
  )
    return true;

  const plan = candidate.plan || candidate.actionPlan || candidate.action_plan;
  return Boolean(plan && typeof plan === "object" && Object.keys(plan).length);
}

export function normalizePerformanceRequestOptions(response = {}) {
  const products = Array.isArray(response.products)
    ? response.products
        .map((product) => ({
          productCode: valueOf(product, "productCode", "product_code") || "",
          productName:
            valueOf(product, "productName", "product_name") || "성과분석",
          periodLabel: valueOf(product, "periodLabel", "period_label") || "",
          minMonths: Number(
            valueOf(product, "minMonths", "min_months") ||
              valueOf(product, "months") ||
              0,
          ),
          months: Number(valueOf(product, "months") || 0),
          coverageLabel:
            valueOf(product, "coverageLabel", "coverage_label") || "",
          price: Number(valueOf(product, "price") || 0),
          description: valueOf(product, "description") || "",
        }))
        .filter((product) => product.months > 0 && product.price > 0)
        .sort((left, right) => left.months - right.months)
    : [];

  const pointBalanceValue = valueOf(response, "pointBalance", "point_balance");
  return {
    pointBalance:
      pointBalanceValue === undefined || pointBalanceValue === null
        ? null
        : Number(pointBalanceValue),
    maxMonths: Number(valueOf(response, "maxMonths", "max_months") || 12),
    products,
  };
}

export function resolvePerformancePriceQuote(
  products = [],
  selectedMonths = 0,
) {
  const months = Number(selectedMonths || 0);
  if (!Number.isFinite(months) || months < 1) return null;

  return (
    products.find((product) => {
      const minMonths = Number(product.minMonths || product.months || 0);
      const maxMonths = Number(product.months || 0);
      return months >= minMonths && months <= maxMonths;
    }) || null
  );
}
