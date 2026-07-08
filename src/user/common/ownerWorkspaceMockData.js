import { businessListSeed } from "../business/businessMockData";
import { actionPlanMockByBusinessId, recommendedTasksSeed, planResultById } from "../actionPlan/actionPlanMockData";
import { aiDiagnosisMockByBusinessId } from "../aiDiagnosis/aiDiagnosisMockData";
import { dashboardMockByBusinessId, dashboardWeeklyTasks } from "../dashboard/dashboardMockData";
import { ledgerMockByBusinessId } from "../ledger/ledgerMockData";
import { productMockByBusinessId, productsSeed } from "../product/productMockData";
import { disposalMockByBusinessId, wasteHistorySeed } from "../disposal/disposalMockData";
import { notificationMockByBusinessId, notificationSeed } from "./notificationMockData";
import {
  defaultExpenseCategories,
  defaultProductCategories,
  defaultProductIngredients,
  defaultWasteReasons,
} from "./ownerWorkspaceConstants";

// Dev/mock login only. Real authenticated user flows must use API data or empty state.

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
