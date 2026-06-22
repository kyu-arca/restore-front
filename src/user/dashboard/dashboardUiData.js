export const dashboardMainSlotWeights = {
  weeklyPlan: 2,
  tracking: 2,
};

export const dashboardFallbackRoutines = [
  "아침 시간대 주문건수를 기록합니다.",
  "추천 메뉴 판매수량을 확인합니다.",
  "적용 채널과 변경 여부를 남깁니다.",
];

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

export const dashboardStaticRows = {
  cashflow: [["매출", "38,450,000원"], ["지출", "27,890,000원"], ["원가율", "33.8%"]],
  topProducts: [["1위", "아메리카노 · 8,640,000원"], ["2위", "카페라떼 · 6,320,000원"], ["3위", "바닐라 크림 라떼 · 4,180,000원"]],
};

export const dashboardCashflowTrend = [
  { label: "1주", value: 820 },
  { label: "2주", value: 940 },
  { label: "3주", value: 880 },
  { label: "4주", value: 1056 },
];

export const dashboardTrackingTrend = [
  { label: "3월", value: 42 },
  { label: "4월", value: 55 },
  { label: "5월", value: 61 },
  { label: "6월", value: 66 },
];
