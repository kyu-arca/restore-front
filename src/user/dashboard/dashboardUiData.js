export const dashboardMainSlotWeights = {
  weeklyPlan: 2,
  tracking: 2,
};

export const dashboardSummaryKeys = [
  "todaySales",
  "monthSales",
  "monthExpense",
  "monthProfit",
  "averageDailySales",
  "wasteAmount",
];

export const dashboardMainKeys = [
  "diagnosis",
  "weeklyPlan",
  "tracking",
  "topProducts",
];

export const defaultDashboardSummaryCards = [
  "todaySales",
  "monthSales",
  "monthProfit",
  "wasteAmount",
];

export const defaultDashboardWidgets = [
  "diagnosis",
  "weeklyPlan",
  "topProducts",
];

const diagnosisStatusLabels = {
  REQUESTED: "진단 요청",
  PENDING: "진단 대기",
  READY: "진단 준비",
  PROCESSING: "진단 중",
  RUNNING: "진단 중",
  ANALYZING: "진단 중",
  IN_PROGRESS: "진단 중",
  COMPLETED: "진단 완료",
  DONE: "진단 완료",
  SUCCESS: "진단 완료",
  FAILED: "진단 실패",
  FAIL: "진단 실패",
  ERROR: "진단 실패",
  CANCELLED: "진단 취소",
  CANCELED: "진단 취소",
};

const trackingStatusLabels = {
  REQUESTED: "성과 확인 요청",
  PENDING: "성과 확인 대기",
  READY: "성과 확인 준비",
  PROCESSING: "성과 확인 중",
  RUNNING: "성과 확인 중",
  ANALYZING: "성과 확인 중",
  IN_PROGRESS: "성과 확인 중",
  COMPLETED: "성과 확인 완료",
  DONE: "성과 확인 완료",
  SUCCESS: "성과 확인 완료",
  FAILED: "성과 확인 실패",
  FAIL: "성과 확인 실패",
  ERROR: "성과 확인 실패",
  CANCELLED: "성과 확인 취소",
  CANCELED: "성과 확인 취소",
};

function formatDashboardStatus(value, labels, fallback) {
  const source = String(value || "").trim();
  if (!source) return fallback;

  const normalized = source.toUpperCase();
  if (labels[normalized]) return labels[normalized];
  if (/^[A-Z][A-Z0-9_]*$/.test(normalized)) return fallback;
  return source;
}

export function formatDashboardDiagnosisStatus(value) {
  return formatDashboardStatus(
    value,
    diagnosisStatusLabels,
    "진단 상태 확인 필요",
  );
}

export function formatDashboardTrackingStatus(value) {
  return formatDashboardStatus(
    value,
    trackingStatusLabels,
    "성과 상태 확인 필요",
  );
}

export const dashboardSummaryIconMap = {
  todaySales: "trending_up",
  monthSales: "bar_chart",
  monthExpense: "payments",
  monthProfit: "savings",
  averageDailySales: "receipt_long",
  wasteAmount: "warning",
};

export const dashboardSummaryOptionLabels = [
  ["todaySales", "오늘 매출"],
  ["monthSales", "이번 달 매출"],
  ["monthExpense", "이번 달 지출"],
  ["monthProfit", "이번 달 순이익"],
  ["averageDailySales", "일 평균 매출"],
  ["wasteAmount", "이번 달 손실 금액"],
];

export const dashboardMainOptionLabels = [
  ["diagnosis", "최근 AI 진단"],
  ["weeklyPlan", "이번 주 실행 계획"],
  ["tracking", "이전 실행계획 성과 확인"],
  ["topProducts", "판매 상위 상품"],
];

export const dashboardQuickLinkOptions = [
  ["diagnosis-start", "AI 진단 요청", "현재 경영 상태 분석"],
  ["plan-generate", "실행 계획 생성", "진단 기반 실행 항목 만들기"],
  ["plan-detail", "확정된 실행 조회", "확정된 계획 상세 확인"],
  ["market", "상권 분석", "주변 상권과 비교"],
  ["ledger-sales", "매출 입력·내역", "매출만 따로 입력하고 확인"],
  ["ledger-expense", "지출 입력·내역", "지출만 따로 입력하고 확인"],
  ["ledger-loss", "손실 입력·내역", "운영 손실을 장부에서 관리"],
  ["product-list", "상품 관리", "가격·원가·마진 확인"],
  ["integration-main", "POS 매출 파일 업로드", "엑셀·CSV로 장부 보완"],
].map(([id, label, description]) => ({ id, label, description }));
