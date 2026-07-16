export const dashboardMainSlotWeights = {
  weeklyPlan: 2,
  tracking: 2,
};

export const dashboardSummaryIconMap = {
  todaySales: "trending_up",
  monthSales: "bar_chart",
  monthExpense: "payments",
  monthProfit: "savings",
  averageDailySales: "receipt_long",
  remainingTasks: "checklist",
  wasteAmount: "warning",
  diagnosisScore: "star",
};

export const dashboardSummaryOptionLabels = [
  ["todaySales", "오늘 매출"],
  ["monthSales", "이번 달 매출"],
  ["monthExpense", "이번 달 지출"],
  ["monthProfit", "이번 달 순이익"],
  ["averageDailySales", "일 평균 매출"],
  ["remainingTasks", "이번 주 남은 할 일"],
  ["wasteAmount", "이번 달 손실 금액"],
  ["diagnosisScore", "최근 진단 점수"],
];

export const dashboardMainOptionLabels = [
  ["diagnosis", "최근 AI 진단"],
  ["weeklyPlan", "이번 주 실행 계획"],
  ["tracking", "이전 실행계획 성과 추적"],
  ["cashflow", "이번 달 손익"],
  ["waste", "손실 현황"],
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
