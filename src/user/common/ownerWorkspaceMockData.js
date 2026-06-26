import { businessListSeed } from "../business/businessMockData";
import { actionPlanMockByBusinessId, recommendedTasksSeed, planResultById } from "../actionPlan/actionPlanMockData";
import { aiDiagnosisMockByBusinessId } from "../aiDiagnosis/aiDiagnosisMockData";
import { dashboardMockByBusinessId, dashboardWeeklyTasks } from "../dashboard/dashboardMockData";
import { ledgerMockByBusinessId } from "../ledger/ledgerMockData";
import { productMockByBusinessId, productsSeed } from "../product/productMockData";
import { disposalMockByBusinessId, wasteHistorySeed } from "../disposal/disposalMockData";
import { notificationMockByBusinessId, notificationSeed } from "./notificationMockData";

export const ledgerTabByPage = {
  "ledger-sales": "매출",
  "ledger-entry": "매출",
  "ledger-expense": "지출",
  "ledger-loss": "손실",
};

export const diagnosisPeriodPreviewBase = {
  "최근 3개월": { period: "2026.03.01 ~ 2026.05.31", sales: "13,740,918원", expense: "9,788,844원", transactions: "2,414건" },
  "최근 6개월": { period: "2025.12.01 ~ 2026.05.31", sales: "조회 조건에 따라 계산", expense: "조회 조건에 따라 계산", transactions: "조회 조건에 따라 계산" },
  "최근 12개월": { period: "2025.06.01 ~ 2026.05.31", sales: "조회 조건에 따라 계산", expense: "조회 조건에 따라 계산", transactions: "조회 조건에 따라 계산" },
};

export function getDiagnosisPeriodPreview(periodKey, customPeriod) {
  if (periodKey === "직접 설정") {
    return {
      period: `${customPeriod.start} ~ ${customPeriod.end}`,
      sales: "조회 조건에 따라 계산",
      expense: "조회 조건에 따라 계산",
      transactions: "조회 조건에 따라 계산",
    };
  }
  return diagnosisPeriodPreviewBase[periodKey] || diagnosisPeriodPreviewBase["최근 3개월"];
}

export const ownerWorkspaceNavItems = [
  ["dashboard", "대시보드", "grid_view"],
  ["ledger", "장부", "▣"],
  ["market", "상권 분석", "▥"],
];

export const ledgerPeriodRanges = {
  "월": { start: "2026-06-01", end: "2026-06-30" },
  "주": { start: "2026-06-08", end: "2026-06-14" },
  "일": { start: "2026-06-12", end: "2026-06-12" },
};

export const defaultProductCategories = ["커피", "논커피", "디저트", "시즌 메뉴"];
export const defaultProductIngredients = ["원두", "우유", "시럽", "생크림", "딸기"];
export const defaultExpenseCategories = ["임대료", "인건비", "재료비", "광고비", "플랫폼 수수료", "공과금"];
export const defaultWasteReasons = ["유통기한 만료", "파손", "품질 저하", "판매 부진", "보관 오류"];

const businessIds = businessListSeed.map((business) => business.id);

export function getOwnerWorkspaceDataset(businessId = "BIZ-001") {
  const id = businessIds.includes(businessId) ? businessId : "BIZ-001";
  const actionPlan = actionPlanMockByBusinessId[id] || actionPlanMockByBusinessId["BIZ-001"] || {};
  const aiDiagnosis = aiDiagnosisMockByBusinessId[id] || aiDiagnosisMockByBusinessId["BIZ-001"] || {};
  const dashboard = dashboardMockByBusinessId[id] || dashboardMockByBusinessId["BIZ-001"] || {};
  const ledger = ledgerMockByBusinessId[id] || ledgerMockByBusinessId["BIZ-001"] || {};
  const product = productMockByBusinessId[id] || productMockByBusinessId["BIZ-001"] || {};
  const disposal = disposalMockByBusinessId[id] || disposalMockByBusinessId["BIZ-001"] || {};
  const notification = notificationMockByBusinessId[id] || notificationMockByBusinessId["BIZ-001"] || {};

  return {
    closedDays: businessListSeed.find((business) => business.id === id)?.closedDays || [],
    workflow: actionPlan.workflow || { diagnosisReady: false, diagnosisRequested: false, tasksGenerated: false, savedPlan: false, selectedTaskIds: [], completedTaskIds: [] },
    planConfig: actionPlan.planConfig || {
      format: "4주 실행 체크리스트형",
      periodStart: "2026-06-03",
      periodEnd: "2026-06-30",
      direction: "비용 및 손실 확인형",
    },
    planOverview: actionPlan.planOverview,
    recommendedTasks: actionPlan.recommendedTasks || recommendedTasksSeed,
    dashboardWeeklyTasks: dashboard.dashboardWeeklyTasks || dashboardWeeklyTasks,
    planHistory: actionPlan.planHistory || [],
    planResult: actionPlan.planResult || planResultById.current,
    diagnosisSummary: aiDiagnosis.diagnosisSummary,
    diagnosisHistory: aiDiagnosis.diagnosisHistory || [],
    dashboardSummary: dashboard.dashboardSummary || {},
    ledgerEntries: ledger.ledgerEntries || [],
    products: product.products || productsSeed,
    wasteHistory: disposal.wasteHistory || wasteHistorySeed,
    productCategories: product.productCategories || defaultProductCategories,
    productIngredients: product.productIngredients || defaultProductIngredients,
    expenseCategories: defaultExpenseCategories,
    wasteReasons: disposal.wasteReasons || defaultWasteReasons,
    notifications: notification.notifications || notificationSeed,
  };
}

export const ownerWorkspaceMockByBusinessId = Object.fromEntries(
  businessIds.map((businessId) => [businessId, getOwnerWorkspaceDataset(businessId)])
);
