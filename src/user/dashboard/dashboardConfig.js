export const SUMMARY_CONFIG = Object.freeze({
  TODAY_SALES: { label: "오늘 매출", icon: "payments" },
  MONTH_SALES: { label: "이번 달 매출", icon: "trending_up" },
  MONTH_EXPENSE: { label: "이번 달 지출", icon: "receipt_long" },
  MONTH_PROFIT: { label: "이번 달 추정 이익", icon: "account_balance_wallet" },
  AVERAGE_DAILY_SALES: { label: "일 평균 매출", icon: "calendar_month" },
  REMAINING_TASKS: { label: "이번 주 남은 할 일", icon: "task_alt" },
  WASTE_AMOUNT: { label: "이번 달 손실 금액", icon: "warning" },
  DIAGNOSIS_SCORE: { label: "최근 진단 점수", icon: "analytics" },
});

export const WIDGET_CONFIG = Object.freeze({
  DIAGNOSIS: {
    label: "최근 AI 진단",
    icon: "analytics",
    tone: "green",
    weight: 1,
  },
  WEEKLY_PLAN: {
    label: "이번 주 실행 계획",
    icon: "event_note",
    tone: "brown",
    weight: 2,
  },
  TRACKING: {
    label: "실행계획 성과 추적",
    icon: "query_stats",
    tone: "green",
    weight: 2,
  },
  CASHFLOW: {
    label: "이번 달 손익",
    icon: "account_balance_wallet",
    tone: "green",
    weight: 1,
  },
  WASTE: {
    label: "손실 현황",
    icon: "warning",
    tone: "sand",
    weight: 1,
  },
  TOP_PRODUCTS: {
    label: "판매 상위 상품",
    icon: "sell",
    tone: "green",
    weight: 1,
  },
});

export const DASHBOARD_SUMMARY_OPTIONS = Object.entries(SUMMARY_CONFIG).map(
  ([key, config]) => [key, config.label],
);

export const DASHBOARD_WIDGET_OPTIONS = Object.entries(WIDGET_CONFIG).map(
  ([key, config]) => [key, config.label],
);
