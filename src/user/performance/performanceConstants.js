export const PERFORMANCE_JOB_STORAGE_KEY = "restore-current-performance-job";

export const performanceJudgementLabels = {
  IMPROVED: "좋아지는 흐름",
  IMPROVED_WITH_CAUTION: "개선 관찰 · 주의 필요",
  MIXED: "혼합",
  PARTIAL_KEEP: "일부 유지",
  NEED_CHECK: "확인 필요",
  NEEDS_ADJUSTMENT: "조정 필요",
  NOT_IMPROVED: "개선 미흡",
  LACK: "데이터 부족",
  INSUFFICIENT_DATA: "데이터 부족",
};

export const metricJudgementLabels = {
  IMPROVED: "개선",
  ACHIEVED: "달성",
  PARTIAL: "부분 달성",
  NOT_IMPROVED: "미달성",
  NOT_ACHIEVED: "미달성",
  NEED_CHECK: "확인 필요",
  UNCLEAR: "판단 보류",
};

export const granularityLabels = {
  daily: "일별",
  weekly: "주차별",
  monthly: "월별",
};

export const chartColors = {
  barPrimary: "#2f6b4f",
  barSecondary: "#8aaa7c",
  linePrimary: "#b4573e",
  lineSecondary: "#7a6a4f",
  grid: "#e7e1d8",
  axis: "#7a756d",
};

export const metricLabels = {
  sales_total: "총 매출",
  sales_amount: "매출",
  expense_total: "총 지출",
  expense_amount: "지출",
  loss_total: "총 손실",
  loss_amount: "손실",
  loss_rate: "손실률",
  order_count: "주문 수",
  avg_order_value: "객단가",
  profit_amount: "추정 이익",
  estimated_profit_amount: "추정 이익",
  changeRate: "변화율",
};

export const unitByMetricKey = {
  sales_total: "원",
  sales_amount: "원",
  expense_total: "원",
  expense_amount: "원",
  loss_total: "원",
  loss_amount: "원",
  order_count: "건",
  avg_order_value: "원",
  profit_amount: "원",
  estimated_profit_amount: "원",
  loss_rate: "%",
  expense_rate: "%",
  profit_margin: "%",
  changeRate: "%",
};

export const performanceStatusGuides = {
  "이미 추적 완료": "이미 결과가 있습니다.",
  "최근 결과 있음": "최근 결과를 확인할 수 있습니다.",
  "결과 있음": "최근 결과를 확인할 수 있습니다.",
  "재추적 가능": "원하는 다른 기간으로 다시 확인할 수 있습니다.",
  "새 기간 확인 가능": "원하는 다른 기간으로 다시 확인할 수 있습니다.",
  "추적 가능": "성과를 확인할 수 있습니다.",
  "성과 확인 가능": "성과를 확인할 수 있습니다.",
  "추적 불가": "실행 기간이 끝나고 장부가 정리되면 확인할 수 있습니다.",
  "추적 기간 부족": "실행 기간이 끝나고 장부가 정리되면 확인할 수 있습니다.",
  "확인 기간 부족": "실행 기간이 끝나고 장부가 정리되면 확인할 수 있습니다.",
};

function isRawEnumLike(value) {
  return /^[A-Z0-9_]+$/.test(String(value || ""));
}

export function getJudgementLabel(value, fallback = "아직 결과 없음") {
  if (performanceJudgementLabels[value])
    return performanceJudgementLabels[value];
  if (!value || isRawEnumLike(value)) return fallback;
  return value;
}

export function getMetricJudgementLabel(value, fallback = "판단 보류") {
  if (metricJudgementLabels[value]) return metricJudgementLabels[value];
  if (!value || isRawEnumLike(value)) return fallback;
  return value;
}

export function getConfidenceLabel(value) {
  const normalized = String(value || "").toUpperCase();
  if (normalized === "HIGH") return "신뢰도 높음";
  if (normalized === "MEDIUM") return "참고용";
  if (normalized === "LOW") return "추가 확인 필요";
  if (normalized === "LLM_RESULT") return "AI 분석 결과";
  return value || "AI 분석 결과";
}

export function getReadableTrackingStatus(status) {
  const value = String(status || "");
  if (value === "추적 가능") return "성과 확인 가능";
  if (value === "이미 추적 완료" || value === "최근 결과 있음")
    return "결과 있음";
  if (value === "재추적 가능") return "새 기간 확인 가능";
  if (value === "추적 불가") return "아직 확인 불가";
  return value || "확인 필요";
}

export function getPlanStatusClass(status) {
  return String(status || "").replace(/\s/g, "-");
}
