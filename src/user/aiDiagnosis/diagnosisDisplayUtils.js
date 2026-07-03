const PURPOSE_LABELS = {
  GENERAL: "전체 진단",
  OVERALL: "전체 진단",
  ALL: "전체 진단",
  TOTAL: "전체 진단",
  SALES: "매출 감소 원인 분석",
  SALES_DROP: "매출 감소 원인 분석",
  REVENUE: "매출 감소 원인 분석",
  REVENUE_DROP: "매출 감소 원인 분석",
  PROFIT: "순이익 저하 원인 분석",
  PROFIT_DROP: "순이익 저하 원인 분석",
  NET_PROFIT: "순이익 저하 원인 분석",
  MARGIN: "순이익 저하 원인 분석",
  COST: "원가/지출 부담 분석",
  EXPENSE: "원가/지출 부담 분석",
  EXPENSE_INCREASE: "원가/지출 부담 분석",
  COST_BURDEN: "원가/지출 부담 분석",
  INVENTORY: "재고 및 폐기 손실 분석",
  WASTE: "재고 및 폐기 손실 분석",
  LOSS: "재고 및 폐기 손실 분석",
  STOCK_LOSS: "재고 및 폐기 손실 분석",
  INVENTORY_WASTE: "재고 및 폐기 손실 분석",
  PROFIT_IMPROVEMENT: "수익성 개선",
  SALES_RECOVERY: "매출 회복",
  EXPENSE_CONTROL: "지출 관리",
  SALES_AND_LOSS_BALANCE: "매출과 손실 균형 확인",
  AOV_IMPROVEMENT: "객단가 개선",
  LOSS_MANAGEMENT: "손실 관리",
  COMPONENT_LOSS: "재료 손실 관리",
  FINISHED_PRODUCT_DISPOSAL: "완제품 폐기 관리",
  LOSS_MANAGEMENT_AND_LOW_AOV: "손실 관리와 객단가 개선",
};

const PERIOD_LABELS = {
  RECENT_3M: "최근 3개월",
  RECENT_3_MONTHS: "최근 3개월",
  RECENT_6M: "최근 6개월",
  RECENT_6_MONTHS: "최근 6개월",
  RECENT_9M: "최근 9개월",
  RECENT_9_MONTHS: "최근 9개월",
  RECENT_12M: "최근 12개월",
  RECENT_12_MONTHS: "최근 12개월",
  CUSTOM: "직접 설정",
};

export function formatBusinessLabel(value, fallback = "확인 필요") {
  const raw = String(value || "").trim();
  if (!raw) return fallback;

  const normalized = raw.toUpperCase().replace(/[\s-]+/g, "_");
  if (PURPOSE_LABELS[normalized]) return PURPOSE_LABELS[normalized];

  return raw
    .replace(/_/g, " ")
    .replace(/\bLOSS\b/gi, "손실")
    .replace(/\bSALES\b/gi, "매출")
    .replace(/\bPROFIT\b/gi, "이익")
    .replace(/\bIMPROVEMENT\b/gi, "개선")
    .replace(/\bEXPENSE\b/gi, "지출")
    .trim();
}

export function formatDiagnosisPurpose(value, fallback = "전체 진단") {
  const raw = String(value || "").trim();
  if (!raw) return fallback;

  const normalized = raw.toUpperCase().replace(/[\s-]+/g, "_");
  if (PURPOSE_LABELS[normalized]) return PURPOSE_LABELS[normalized];

  return raw;
}

export function formatDiagnosisPeriodType(value, fallback = "기간 미확인") {
  const raw = String(value || "").trim();
  if (!raw) return fallback;

  const normalized = raw.toUpperCase().replace(/[\s-]+/g, "_");
  if (PERIOD_LABELS[normalized]) return PERIOD_LABELS[normalized];

  return raw;
}
