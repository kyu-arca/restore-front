import { useEffect, useMemo, useRef, useState } from "react";
import "../../styles/user/MainLayout.css";
import { businessPerformancePreview, frontendApiContract, marketBenchmarkPreview, marketQuarterOptions, publicApiCatalog } from "./publicApiCatalog";
import { accountProfile } from "../mypage/mypageMockData";
import { ownerAccountsSeed, business, businessListSeed } from "../business/businessMockData";
import { businessPerformanceByBusinessId } from "../performance/performanceMockData";
import { adminBusinessesSeed, adminMembersSeed } from "../../admin/common/adminMockData";
import { benefitsSeed } from "../../landing/benefit/benefitMockData";
import { dashboardMainOptionLabels, dashboardQuickLinkOptions, dashboardSummaryOptionLabels } from "../dashboard/dashboardMockData";
import { diagnosisHistory, diagnosisSummary } from "../aiDiagnosis/aiDiagnosisMockData";
import { marketData, comparisonStatus } from "../market/marketMockData";
import { noticesSeed } from "../../landing/notice/noticeMockData";
import { notificationSeed } from "./notificationMockData";
import { planHistory, planResultById, recommendedTasksSeed } from "../actionPlan/actionPlanMockData";
import { productsSeed } from "../product/productMockData";
import { wasteHistorySeed } from "../disposal/disposalMockData";
import { formatKoreanCurrency, signedPercent, signedPoint } from "../ledger/ledgerMockData";
import {
  Accordion,
  AdminSimpleTable,
  AdminToolbar,
  CategoryManager,
  Chip,
  DashboardOptionGroup,
  FooterActions,
  ExpenseInputForm,
  HistoryList,
  InfoTable,
  LedgerActionTable,
  LedgerPreviewColumn,
  IngredientManager,
  MetricGrid,
  MiniStat,
  Pagination,
  PlanHistoryList,
  PlanStepper,
  ProductEditor,
  ReasonManager,
  SalesInputForm,
  Screen,
  SidebarGroup,
  SidebarSectionLabel,
  SidebarSubItem,
  StepCards,
  WasteEditor,
} from "../../atoms";
import {
  getPlanGroups,
  getRecommendedTaskGroups,
  getTaskGroupForDate,
  getWeeklyCheckMetric,
  getWeeklyCompletionCriteria,
  PlanWeekAccordions,
  TaskList,
  WeekAssignmentAccordions,
  WeekSelectionWarnings,
  WeekTaskAccordions,
} from "../actionPlan/components";
import DiagnosisHistoryCards from "../aiDiagnosis/DiagnosisHistoryCards";
import UserHeader from "./UserHeader";
import UserSidebar from "./UserSidebar";
import { getPageHelp } from "./pageHelp";
import OwnerWorkspaceScreens from "./UserScreens";
import { buildFallbackChecklist, defaultChecklistWeekdays } from "../actionPlan/actionPlanUiData";
import { clearAuthSession, getAuthSession, setSelectedAccount, setSelectedBusinessId as storeSelectedBusinessId } from "../../common/authSession";
import { readStorage, removeStorage } from "../../common/storage";
import {
  defaultExpenseCategories,
  defaultProductCategories,
  defaultProductIngredients,
  defaultWasteReasons,
  getDiagnosisPeriodPreview,
  getOwnerWorkspaceDataset,
  ownerWorkspaceMockByBusinessId,
  ledgerPeriodRanges,
  ledgerTabByPage,
  ownerWorkspaceNavItems,
} from "./ownerWorkspaceMockData";

/**
 * re:store - 사업장 운영 관리 화면
 *
 * 사용 방법
 * 1) React 프로젝트의 src/App.jsx 내용을 이 파일 내용으로 교체
 * 2) CSS가 없다면 아래 스타일을 src/App.css에 붙여 넣거나, 기존 CSS에 맞춰 조정
 * 3) 화면 점검을 위한 샘플 데이터로 동작
 */

function consumeRequestedPage() {
  const requested = readStorage("restore-open-page");
  if (requested) removeStorage("restore-open-page");
  return requested || "dashboard";
}

function getInitialWorkflow(businessId) {
  const dataset = getOwnerWorkspaceDataset(businessId);
  return dataset.workflow || { diagnosisReady: false, diagnosisRequested: false, tasksGenerated: false, savedPlan: false, selectedTaskIds: [], completedTaskIds: [] };
}

export default function UserLayout() {
  const [page, setPage] = useState(() => consumeRequestedPage());
  const initialSession = getAuthSession();
  const initialOwnerId = initialSession.accountId || ownerAccountsSeed[0].id;
  const initialOwner = ownerAccountsSeed.find((item) => item.id === initialOwnerId) || ownerAccountsSeed[0];
  const initialBusinessId = initialOwner.businessIds.includes(initialSession.businessId) ? initialSession.businessId : initialOwner.defaultBusinessId;
  const initialWorkflow = getInitialWorkflow(initialBusinessId);
  const initialDataset = getOwnerWorkspaceDataset(initialBusinessId);

  const [diagnosisReady, setDiagnosisReady] = useState(Boolean(initialWorkflow.diagnosisReady));
  const [diagnosisRequested, setDiagnosisRequested] = useState(Boolean(initialWorkflow.diagnosisRequested));
  const [selectedDiagnosisDetail, setSelectedDiagnosisDetail] = useState(null);
  const [selectedHistoryDiagnosis, setSelectedHistoryDiagnosis] = useState(null);
  const [openMenu, setOpenMenu] = useState({
    business: false,
    ledger: false,
    inventory: false,
    diagnosisPlan: false,
    market: false,
    diagnosis: false,
    plan: false,
    support: false,
  });
  const [openAccordion, setOpenAccordion] = useState({
    diagnosisHistory: false,
    planHistory: false,
    marketError: false,
    week1: false,
    week2: false,
    week3: false,
    week4: false,
  });

  const [planConfig, setPlanConfig] = useState(initialDataset.planConfig || {
    format: "4주 실행 체크리스트형",
    periodStart: "2026-06-03",
    periodEnd: "2026-06-30",
    direction: "비용 및 손실 확인형",
  });
  const [tasksGenerated, setTasksGenerated] = useState(Boolean(initialWorkflow.tasksGenerated));
  const [generatedPlanConfig, setGeneratedPlanConfig] = useState(initialWorkflow.tasksGenerated || initialWorkflow.savedPlan ? { ...(initialDataset.planConfig || {}) } : null);
  const [selectedTaskIds, setSelectedTaskIds] = useState(initialWorkflow.selectedTaskIds || []);
  const [assignments, setAssignments] = useState({});
  const [assignmentModal, setAssignmentModal] = useState({
    open: false,
    date: "",
    selectedTaskId: "",
  });
  const [savedPlan, setSavedPlan] = useState(Boolean(initialWorkflow.savedPlan));
  const [completedTaskIds, setCompletedTaskIds] = useState(initialWorkflow.completedTaskIds || []);
  const [checklistCompletionMap, setChecklistCompletionMap] = useState({});
  const [selectedOwnerId, setSelectedOwnerId] = useState(() => initialOwnerId);
  const [account, setAccount] = useState(() => ({ ...initialOwner, nickname: initialSession.nickname || initialOwner.nickname }));
  const [businesses, setBusinesses] = useState(() => businessListSeed.filter((item) => initialOwner.businessIds.includes(item.id)));
  const [selectedBusinessId, setSelectedBusinessId] = useState(() => initialBusinessId);
  const [businessSwitcherOpen, setBusinessSwitcherOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [chatPopupOpen, setChatPopupOpen] = useState(false);
  const [noticePopupOpen, setNoticePopupOpen] = useState(false);
  const [helpPopupOpen, setHelpPopupOpen] = useState(false);
  const [helpPanelPosition, setHelpPanelPosition] = useState({ top: 108, left: null });
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarHoverOpen, setSidebarHoverOpen] = useState(false);
  const sidebarHoverCloseTimer = useRef(null);
  const [notifications, setNotifications] = useState(() => getOwnerWorkspaceDataset(selectedBusinessId)?.notifications || notificationSeed);
  const [dashboardCustomizeOpen, setDashboardCustomizeOpen] = useState(false);
  const [dashboardSummaryCards, setDashboardSummaryCards] = useState(["todaySales", "monthSales", "monthExpense", "remainingTasks"]);
  const [dashboardWidgets, setDashboardWidgets] = useState(["diagnosis", "weeklyPlan", "waste"]);
  const [dashboardQuickLinks, setDashboardQuickLinks] = useState(["diagnosis-start", "plan-detail", "market", "ledger-sales"]);
  const [diagnosisPeriod, setDiagnosisPeriod] = useState("최근 3개월");
  const [diagnosisCustomPeriod, setDiagnosisCustomPeriod] = useState({ start: "2026-03-01", end: "2026-05-31" });
  const [diagnosisPurpose, setDiagnosisPurpose] = useState("전체");
  const [diagnosisConcern, setDiagnosisConcern] = useState("최근 3개월 동안 평일 매출이 줄고 원재료 단가가 올라 실제 수익성이 걱정됩니다.");
  const [includeMarketData, setIncludeMarketData] = useState(true);
  const [marketTab, setMarketTab] = useState("overview");
  const [marketRadius, setMarketRadius] = useState("1km");
  const [marketPeriod, setMarketPeriod] = useState("최근 2분기");
  const [marketFavorite, setMarketFavorite] = useState(false);
  const [marketLoading, setMarketLoading] = useState(false);
  const [marketLastQuery, setMarketLastQuery] = useState({ radius: "1km", period: "최근 2분기" });
  const [businessVerification, setBusinessVerification] = useState({ status: "idle", result: null });
  const [newBusinessForm, setNewBusinessForm] = useState({
    name: "새 사업장",
    registrationNumber: "345-67-89012",
    representativeName: "김사장",
    openingDate: "2025-01-01",
    category: "카페",
    address: "서울특별시 마포구",
    usesPos: false,
    snsUrl: "",
  });
  const [adminLoggedIn, setAdminLoggedIn] = useState(false);
  const [selectedAdminMember, setSelectedAdminMember] = useState(adminMembersSeed[0]);
  const [selectedAdminBusiness, setSelectedAdminBusiness] = useState(adminBusinessesSeed[0]);
  const [notices, setNotices] = useState(noticesSeed);
  const [benefits, setBenefits] = useState(benefitsSeed);
  const [products, setProducts] = useState(() => getOwnerWorkspaceDataset(selectedBusinessId)?.products || productsSeed);
  const [selectedProductId, setSelectedProductId] = useState("PROD-001");
  const [wasteHistory, setWasteHistory] = useState(() => getOwnerWorkspaceDataset(selectedBusinessId)?.wasteHistory || wasteHistorySeed);
  const [targetMarginRate, setTargetMarginRate] = useState(65);
  const [productCategories, setProductCategories] = useState(() => getOwnerWorkspaceDataset(selectedBusinessId)?.productCategories || defaultProductCategories);
  const [productIngredients, setProductIngredients] = useState(() => getOwnerWorkspaceDataset(selectedBusinessId)?.productIngredients || defaultProductIngredients);
  const [expenseCategories, setExpenseCategories] = useState(() => getOwnerWorkspaceDataset(selectedBusinessId)?.expenseCategories || defaultExpenseCategories);
  const [productModal, setProductModal] = useState({ open: false, mode: "create", productId: null });
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [ingredientModalOpen, setIngredientModalOpen] = useState(false);
  const [productKeyword, setProductKeyword] = useState("");
  const [productCategoryFilter, setProductCategoryFilter] = useState("전체");
  const [productStatusFilter, setProductStatusFilter] = useState("전체");
  const [productPage, setProductPage] = useState(1);
  const [wasteReasons, setWasteReasons] = useState(() => getOwnerWorkspaceDataset(selectedBusinessId)?.wasteReasons || defaultWasteReasons);
  const [wasteModal, setWasteModal] = useState({ open: false, mode: "create", wasteId: null });
  const [wasteReasonModalOpen, setWasteReasonModalOpen] = useState(false);
  const [wasteKeyword, setWasteKeyword] = useState("");
  const [wasteReasonFilter, setWasteReasonFilter] = useState("전체");
  const [wasteStartDate, setWasteStartDate] = useState("2026-06-01");
  const [wasteEndDate, setWasteEndDate] = useState("2026-06-30");
  const [wastePage, setWastePage] = useState(1);
  const [termsTab, setTermsTab] = useState("terms");
  const [savedDiagnosisIds, setSavedDiagnosisIds] = useState([]);
  const [ledgerEntries, setLedgerEntries] = useState(() => getOwnerWorkspaceDataset(selectedBusinessId)?.ledgerEntries || ownerWorkspaceMockByBusinessId["BIZ-001"].ledgerEntries);
  const [selectedLedgerId, setSelectedLedgerId] = useState("LED-001");
  const [ledgerTab, setLedgerTab] = useState("매출");
  const [ledgerViewMode, setLedgerViewMode] = useState("월");
  const [ledgerPeriod, setLedgerPeriod] = useState({ start: "2026-06-01", end: "2026-06-30" });
  const [selectedPlanHistoryId, setSelectedPlanHistoryId] = useState("PLAN-001");
  const [toastMessage, setToastMessage] = useState("");
  const [confirmDialog, setConfirmDialog] = useState(null);

  const activeBusiness = businesses.find((item) => item.id === selectedBusinessId) || businesses[0] || business;
  const activeBusinessUsesPos = Boolean(activeBusiness?.usesPos);
  const activeBusinessData = getOwnerWorkspaceDataset(activeBusiness?.id);
  const activeDiagnosisSummary = activeBusinessData.diagnosisSummary || diagnosisSummary;
  const activeDiagnosisHistory = activeBusinessData.diagnosisHistory || diagnosisHistory;

  useEffect(() => {
    removeStorage("restore-pos-ledger-entry");
  }, []);

  useEffect(() => {
    const showToast = (event) => setToastMessage(event.detail?.message || "");
    window.addEventListener("restore:toast", showToast);
    return () => window.removeEventListener("restore:toast", showToast);
  }, []);

  useEffect(() => {
    if (!toastMessage) return undefined;
    const timer = window.setTimeout(() => setToastMessage(""), 2400);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    const openCurrentPageHelp = (event) => {
      const anchor = event.detail?.anchor;
      if (anchor && typeof window !== "undefined") {
        const panelWidth = 390;
        const margin = 16;
        const nextLeft = Math.max(margin, Math.min(anchor.left, window.innerWidth - panelWidth - margin));
        const nextTop = Math.max(92, anchor.bottom + 10);
        setHelpPanelPosition({ top: nextTop, left: nextLeft });
      }
      setHelpPopupOpen((prev) => !prev);
      setNotificationOpen(false);
      setBusinessSwitcherOpen(false);
      setProfileMenuOpen(false);
    };
    window.addEventListener("restore:toggle-page-help", openCurrentPageHelp);
    return () => window.removeEventListener("restore:toggle-page-help", openCurrentPageHelp);
  }, []);

  useEffect(() => {
    setHelpPopupOpen(false);
    setSidebarHoverOpen(false);
  }, [page]);

  useEffect(() => {
    const nextTab = ledgerTabByPage[page];
    if (nextTab && ledgerTab !== nextTab) setLedgerTab(nextTab);
  }, [page, ledgerTab]);

  const diagnosisPeriodPreview = getDiagnosisPeriodPreview(diagnosisPeriod, diagnosisCustomPeriod);

  const activeDiagnosis = useMemo(() => {
    if (!selectedHistoryDiagnosis) return activeDiagnosisSummary;

    return {
      ...activeDiagnosisSummary,
      id: selectedHistoryDiagnosis.id,
      score: selectedHistoryDiagnosis.score,
      grade:
        selectedHistoryDiagnosis.id === activeDiagnosisSummary.id
          ? diagnosisSummary.grade
          : selectedHistoryDiagnosis.score >= 75
            ? "양호"
            : selectedHistoryDiagnosis.score >= 65
              ? "보통"
              : "주의",
      period: selectedHistoryDiagnosis.period,
      purpose: [selectedHistoryDiagnosis.purpose],
      oneLine: selectedHistoryDiagnosis.summary,
      mainSummary: `${selectedHistoryDiagnosis.period} 데이터를 기준으로 ${selectedHistoryDiagnosis.purpose} 목적의 진단을 진행했습니다. ${selectedHistoryDiagnosis.summary}`,
      details: {
        ...activeDiagnosisSummary.details,
        "2. 데이터로 확인된 내용": `${selectedHistoryDiagnosis.summary}

분석 기간: ${selectedHistoryDiagnosis.period}
진단 목적: ${selectedHistoryDiagnosis.purpose}
종합 점수: ${selectedHistoryDiagnosis.score}점`,
        "3. 핵심 확인 포인트": `확인 포인트 1: ${selectedHistoryDiagnosis.purpose}와 직접 관련된 지표 흐름
- 확인 필요: 해당 기간의 입력 데이터와 실제 운영 변화를 함께 확인합니다.

확인 포인트 2: 이전 진단과 현재 실행 상태의 연결
- 확인 필요: 당시 확인 항목이 실행 계획으로 이어졌는지 점검합니다.

확인 포인트 3: 이후 지표 유지 여부
- 확인 필요: 단일 원인으로 단정하지 않고 관련 지표를 함께 봅니다.`,
        "6. AI 추천 1순위 실행": `1순위: ${selectedHistoryDiagnosis.purpose} 관련 지표를 같은 기준으로 다시 확인
- 확인 항목: 진단 당시 수치, 실행 여부, 이후 1~3개월 흐름
- 안내: 과거 진단 결과에서는 새 실행 계획을 바로 생성하지 않고, 현재 진단 결과 기준으로 계획을 만듭니다.`,
        "8. 2차 실행 계획 입력 데이터": `추천 실행:
${selectedHistoryDiagnosis.purpose} 관련 지표를 같은 기준으로 다시 확인합니다.

우선 적용 채널:
진단 당시 확인한 채널

우선 시간대:
진단 당시 비교한 시간대

우선 메뉴:
진단 당시 확인한 주요 항목

추적 지표:
- 진단 당시 수치
- 실행 여부
- 이후 1~3개월 흐름

단정하면 안 되는 항목:
- 원인 단정
- 단독 효과 단정
- 매출 상승 보장`,
      },
    };
  }, [selectedHistoryDiagnosis, activeDiagnosisSummary]);

  const unreadNotificationCount = notifications.filter((item) => !item.read).length;
  const activeRecommendedTasks = activeBusinessData.recommendedTasks || recommendedTasksSeed;
  const activePlanHistory = activeBusinessData.planHistory || planHistory;
  const activePlanOverview = activeBusinessData.planOverview || { title: "매출 회복 집중 실행 계획", goal: "진단에서 확인한 손실·지출 기준을 4주 동안 정리합니다." };
  const activeClosedDays = activeBusinessData.closedDays || activeBusiness?.closedDays || [];
  const activeDashboardWeeklyTasks = savedPlan ? (activeBusinessData.dashboardWeeklyTasks || activeRecommendedTasks.map((task) => ({ id: task.id, title: task.title, priority: task.priority, source: "AI 진단", period: task.period, checkpoint: task.expected, checklist: task.checklist, checklistProgress: task.checklistProgress, status: task.status }))) : [];
  const selectedPlanHistory = activePlanHistory.find((item) => item.id === selectedPlanHistoryId) || activePlanHistory[0] || planHistory[0];
  const getChecklistItemKey = (taskId, checklistItemId) => `${taskId}::${checklistItemId}`;

  const getChecklistItemsByOpenDays = (task) => {
    const baseChecklist = Array.isArray(task?.checklist) && task.checklist.length > 0 ? task.checklist : buildFallbackChecklist(task);

    return baseChecklist
      .map((item, index) => {
        const dayOfWeek = typeof item === "object" && item !== null
          ? item.dayOfWeek || defaultChecklistWeekdays[index % defaultChecklistWeekdays.length]
          : defaultChecklistWeekdays[index % defaultChecklistWeekdays.length];
        const id = item?.id || `${task?.id || "TASK"}-${index + 1}`;
        const key = getChecklistItemKey(task?.id || "TASK", id);
        return {
          id,
          taskId: task?.id || "TASK",
          dayOfWeek,
          label: item?.label || `${dayOfWeek}요일`,
          content: item?.content || String(item || "확인할 내용을 기록합니다."),
          isCompleted: checklistCompletionMap[key] ?? Boolean(item?.isCompleted),
        };
      })
      .filter((item) => !activeClosedDays.includes(item.dayOfWeek));
  };
  const getTaskChecklistProgress = (task) => {
    const items = getChecklistItemsByOpenDays(task);
    const completed = items.filter((item) => item.isCompleted).length;
    return { total: items.length, completed, remaining: items.length - completed, isDone: items.length > 0 && completed === items.length };
  };
  const selectedTasksForSummary = activeRecommendedTasks.filter((task) => selectedTaskIds.includes(task.id));
  const currentWeekTaskForSummary = selectedTasksForSummary.find((task) => !getTaskChecklistProgress(task).isDone) || selectedTasksForSummary[0];
  const currentWeekChecklistForSummary = savedPlan && currentWeekTaskForSummary ? getChecklistItemsByOpenDays(currentWeekTaskForSummary) : [];
  const remainingThisWeekTodos = savedPlan && currentWeekTaskForSummary
    ? currentWeekChecklistForSummary.slice(0, 4).filter((item) => !item.isCompleted).length
    : 0;
  const dashboardSummaryData = {
    ...(activeBusinessData.dashboardSummary || {}),
    remainingTasks: { label: "이번 주 남은 할 일", value: `${remainingThisWeekTodos}개`, change: savedPlan ? `${currentWeekTaskForSummary?.period || "현재 주차"} 체크리스트 기준` : "계획 생성 후 표시", tone: "none" },
  };

  const marketSelectedPeriodOption = marketQuarterOptions.find((item) => item.label === marketLastQuery.period) || marketQuarterOptions[1];
  const marketCurrentPeriodOption = marketQuarterOptions.find((item) => item.label === marketPeriod) || marketQuarterOptions[1];
  const marketAnalysisPeriodLabel = marketSelectedPeriodOption?.periodLabel || "최신 제공 분기 기준";
  const marketLatestQuarterLabel = marketSelectedPeriodOption?.latestQuarter || "2025년 4분기";
  const activeBusinessPerformance = businessPerformanceByBusinessId[activeBusiness?.id]?.[marketLastQuery.period] || businessPerformanceByBusinessId[activeBusiness?.id]?.["최근 6개월"] || businessPerformanceByBusinessId[activeBusiness?.id]?.["최근 3개월"] || businessPerformancePreview[marketLastQuery.period] || businessPerformancePreview["최근 2분기"] || businessPerformancePreview["최근 6개월"] || businessPerformancePreview["최근 3개월"];
  const activeMarketGroup = marketBenchmarkPreview[marketLastQuery.radius] || marketBenchmarkPreview["1km"];
  const activeMarketBenchmark = activeMarketGroup.periods[marketLastQuery.period] || activeMarketGroup.periods["최근 2분기"] || activeMarketGroup.periods["최근 1분기"];
  const marketPeriodMonths = (marketSelectedPeriodOption?.quarters || 2) * 3;

  const marketComparisonRows = useMemo(() => {
    const salesDiff = (activeBusinessPerformance.monthlySales - activeMarketBenchmark.monthlySalesPerStore) / activeMarketBenchmark.monthlySalesPerStore * 100;
    const ticketDiff = (activeBusinessPerformance.averageTicket - activeMarketBenchmark.averageTicket) / activeMarketBenchmark.averageTicket * 100;
    const weekdayDiff = activeBusinessPerformance.weekdaySalesShare - activeMarketBenchmark.weekdaySalesShare;
    const weekendDiff = activeBusinessPerformance.weekendSalesShare - activeMarketBenchmark.weekendSalesShare;
    const lunchDiff = activeBusinessPerformance.lunchSalesShare - activeMarketBenchmark.lunchSalesShare;
    const eveningDiff = activeBusinessPerformance.eveningSalesShare - activeMarketBenchmark.eveningSalesShare;

    return [
      { label: "점포당 월매출", mine: formatKoreanCurrency(activeBusinessPerformance.monthlySales), area: formatKoreanCurrency(activeMarketBenchmark.monthlySalesPerStore), diff: signedPercent(salesDiff), status: comparisonStatus(salesDiff, 3), basis: "분기 추정매출 ÷ 영업점포" },
      { label: "객단가", mine: `${activeBusinessPerformance.averageTicket.toLocaleString()}원`, area: `${activeMarketBenchmark.averageTicket.toLocaleString()}원`, diff: signedPercent(ticketDiff), status: comparisonStatus(ticketDiff, 2), basis: "매출 ÷ 거래건수" },
      { label: "평일 매출 비중", mine: `${activeBusinessPerformance.weekdaySalesShare}%`, area: `${activeMarketBenchmark.weekdaySalesShare}%`, diff: signedPoint(weekdayDiff), status: comparisonStatus(weekdayDiff, 2), basis: "월~금 매출 비중" },
      { label: "주말 매출 비중", mine: `${activeBusinessPerformance.weekendSalesShare}%`, area: `${activeMarketBenchmark.weekendSalesShare}%`, diff: signedPoint(weekendDiff), status: "different", basis: "토·일 매출 비중" },
      { label: "점심 매출 비중", mine: `${activeBusinessPerformance.lunchSalesShare}%`, area: `${activeMarketBenchmark.lunchSalesShare}%`, diff: signedPoint(lunchDiff), status: comparisonStatus(lunchDiff, 2), basis: "11~14시 매출 비중" },
      { label: "저녁 매출 비중", mine: `${activeBusinessPerformance.eveningSalesShare}%`, area: `${activeMarketBenchmark.eveningSalesShare}%`, diff: signedPoint(eveningDiff), status: comparisonStatus(eveningDiff, 2), basis: "17~21시 매출 비중" },
    ];
  }, [activeBusinessPerformance, activeMarketBenchmark]);

  const marketComparisonSummary = useMemo(() => {
    const good = marketComparisonRows.filter((item) => item.status === "good").length;
    const warning = marketComparisonRows.filter((item) => item.status === "warning").length;
    const different = marketComparisonRows.filter((item) => item.status === "different").length;
    return { good, warning, different };
  }, [marketComparisonRows]);

  const marketInternalMetrics = useMemo(() => {
    const wasteRate = activeBusinessPerformance.wasteAmount / (activeBusinessPerformance.monthlySales * marketPeriodMonths) * 100;
    const rentRatio = activeBusinessPerformance.rentExpense / activeBusinessPerformance.monthlySales * 100;
    return [
      { label: "원가율", value: `${activeBusinessPerformance.costRate}%`, note: "상품 원가·매출 기준", source: "내 상품·장부" },
      { label: "손실률", value: `${wasteRate.toFixed(2)}%`, note: "손실 금액 ÷ 매출", source: "내 손실·장부" },
      { label: "임차료 부담률", value: `${rentRatio.toFixed(1)}%`, note: "월 임차료 ÷ 월매출", source: "내 지출·장부" },
    ];
  }, [activeBusinessPerformance, marketPeriodMonths]);

  const marketComparisonInsights = useMemo(() => {
    const sales = marketComparisonRows.find((item) => item.label === "점포당 월매출");
    const weekday = marketComparisonRows.find((item) => item.label === "평일 매출 비중");
    const lunch = marketComparisonRows.find((item) => item.label === "점심 매출 비중");
    return [
      { level: sales?.status === "good" ? "positive" : "attention", title: sales?.status === "good" ? "매출 규모는 업종 점포당 추정치보다 높습니다." : "매출 규모가 업종 점포당 추정치보다 낮습니다.", body: `분석 기준 기간은 ${marketAnalysisPeriodLabel}입니다. 내 가게 월평균 매출은 ${sales?.mine}, 동일 업종 점포당 추정치는 ${sales?.area}입니다.` },
      { level: weekday?.status === "warning" ? "attention" : "positive", title: weekday?.status === "warning" ? "평일 수요 활용이 상대적으로 약합니다." : "평일 매출 구성이 상권 흐름과 비슷합니다.", body: `평일 매출 비중 차이는 ${weekday?.diff}입니다. 직장인구가 많은 지역이므로 평일 점심·퇴근 시간대 상품 구성을 우선 확인할 수 있습니다.` },
      { level: lunch?.status === "warning" ? "attention" : "info", title: lunch?.status === "warning" ? "점심 생활인구 대비 매출 전환 여지가 있습니다." : "점심 시간대 매출 비중이 상권 기준과 유사합니다.", body: `11~14시 내 가게 매출 비중은 ${lunch?.mine}, 상권 업종 기준은 ${lunch?.area}입니다.` },
      { level: "info", title: `${marketLastQuery.radius} 안에 동일·유사 업종 ${activeMarketGroup.sameCategoryStores}개가 확인됩니다.`, body: `최근 기준 개업 ${activeMarketGroup.openingStores}개, 폐업 ${activeMarketGroup.closingStores}개이며 가장 가까운 비교 점포는 약 ${activeMarketGroup.nearestCompetitorDistance}m입니다.` },
    ];
  }, [marketComparisonRows, marketLastQuery.radius, activeMarketGroup, marketAnalysisPeriodLabel]);

  const marketSummaryCards = useMemo(() => [
    { label: "점포당 월 추정매출", value: formatKoreanCurrency(activeMarketBenchmark.monthlySalesPerStore), change: activeMarketBenchmark.benchmarkLabel, tone: "up", source: "서울 추정매출·점포" },
    { label: "동일·유사 업종", value: `${activeMarketGroup.sameCategoryStores}개`, change: `개업 ${activeMarketGroup.openingStores} · 폐업 ${activeMarketGroup.closingStores}`, tone: "none", source: "서울 점포·소진공" },
    ...marketData.summary.slice(2),
  ], [activeMarketBenchmark, activeMarketGroup]);

  const marketStoreStats = useMemo(() => {
    const generalStores = Math.max(activeMarketGroup.sameCategoryStores - activeMarketGroup.franchiseStores, 0);
    const netChange = activeMarketGroup.openingStores - activeMarketGroup.closingStores;
    return [
      ["전체 점포", `${activeMarketGroup.sameCategoryStores}개`, `${netChange >= 0 ? "+" : ""}${netChange}개`],
      ["일반 점포", `${generalStores}개`, `${Math.round(generalStores / activeMarketGroup.sameCategoryStores * 100)}%`],
      ["프랜차이즈", `${activeMarketGroup.franchiseStores}개`, `${Math.round(activeMarketGroup.franchiseStores / activeMarketGroup.sameCategoryStores * 100)}%`],
      ["개업 점포", `${activeMarketGroup.openingStores}개`, `개업률 ${(activeMarketGroup.openingStores / activeMarketGroup.sameCategoryStores * 100).toFixed(1)}%`],
      ["폐업 점포", `${activeMarketGroup.closingStores}개`, `폐업률 ${(activeMarketGroup.closingStores / activeMarketGroup.sameCategoryStores * 100).toFixed(1)}%`],
    ];
  }, [activeMarketGroup]);

  const marketDayComparison = useMemo(() => activeBusinessPerformance.salesByDay.map(([label, mine]) => {
    const area = marketData.salesByDay.find(([day]) => day === label)?.[1] || 0;
    return { label, mine, area };
  }), [activeBusinessPerformance]);

  const marketTimeOpportunity = useMemo(() => activeBusinessPerformance.salesByTime.map(([label, mine]) => {
    const population = marketData.populationByTime.find(([time]) => time === label)?.[1] || 0;
    return { label, mine, population };
  }), [activeBusinessPerformance]);

  const ledgerTransactions = useMemo(() => {
    const baseRows = ledgerEntries.flatMap((entry) => {
      const rows = [];
      if (entry.sales > 0) rows.push({ id: `${entry.id}-S`, entryId: entry.id, date: entry.date, type: "매출", category: "일일 매출", amount: entry.sales, memo: entry.memo, source: entry.source });
      if (entry.expense > 0) rows.push({ id: `${entry.id}-E`, entryId: entry.id, date: entry.date, type: "지출", category: "운영 지출", amount: entry.expense, memo: entry.memo, source: entry.source });
      return rows;
    });
    const lossRows = wasteHistory.map((waste) => ({
      id: `${waste.id}-LOSS`,
      entryId: waste.id,
      date: String(waste.date).replaceAll(".", "-").replace(/-$/, ""),
      type: "손실",
      category: `운영 손실 · ${waste.reason}`,
      amount: Number(waste.cost || 0),
      memo: `${waste.item} ${waste.quantity}${waste.unit} 손실`,
      source: "장부 손실",
    }));
    return [...baseRows, ...lossRows].sort((a, b) => String(b.date).localeCompare(String(a.date)));
  }, [ledgerEntries, wasteHistory]);

  const periodLedgerTransactions = ledgerTransactions.filter((item) => {
    return (!ledgerPeriod.start || item.date >= ledgerPeriod.start) && (!ledgerPeriod.end || item.date <= ledgerPeriod.end);
  });

  const filteredLedgerTransactions = periodLedgerTransactions.filter((item) => item.type === ledgerTab);

  const ledgerPeriodTotals = {
    sales: periodLedgerTransactions.filter((item) => item.type === "매출").reduce((sum, item) => sum + item.amount, 0),
    expense: periodLedgerTransactions.filter((item) => item.type === "지출").reduce((sum, item) => sum + item.amount, 0),
    loss: periodLedgerTransactions.filter((item) => item.type === "손실").reduce((sum, item) => sum + item.amount, 0),
  };
  ledgerPeriodTotals.managementProfit = ledgerPeriodTotals.sales - ledgerPeriodTotals.expense - ledgerPeriodTotals.loss;
  const latestSalesTransactions = periodLedgerTransactions.filter((item) => item.type === "매출").slice(0, 4);
  const latestExpenseTransactions = periodLedgerTransactions.filter((item) => item.type === "지출").slice(0, 4);
  const latestLossTransactions = periodLedgerTransactions.filter((item) => item.type === "손실").slice(0, 4);

  const selectedTasks = useMemo(
    () => activeRecommendedTasks.filter((task) => selectedTaskIds.includes(task.id)),
    [activeRecommendedTasks, selectedTaskIds]
  );

  const unassignedTasks = selectedTasks.filter((task) => !assignments[task.id]);
  const assignedTasks = selectedTasks.filter((task) => assignments[task.id]);

  const selectedTaskChecklistItems = selectedTasks.flatMap((task) => getChecklistItemsByOpenDays(task));
  const currentPlanComplete = savedPlan && selectedTaskChecklistItems.length > 0 && selectedTaskChecklistItems.every((item) => item.isCompleted);
  const currentPlanProgress = savedPlan && selectedTaskChecklistItems.length > 0 ? Math.round((selectedTaskChecklistItems.filter((item) => item.isCompleted).length / selectedTaskChecklistItems.length) * 100) : 0;
  const currentPlanResult = activeBusinessData.planResult || planResultById.current;
  const selectedPlanResult = selectedPlanHistory?.result || activeBusinessData.planResultByPlanId?.[selectedPlanHistory?.id] || planResultById[selectedPlanHistory?.id] || currentPlanResult;

  const assignmentTaskGroup = useMemo(
    () =>
      getTaskGroupForDate(
        planConfig.format,
        assignmentModal.date,
        activeRecommendedTasks
      ),
    [planConfig.format, assignmentModal.date, activeRecommendedTasks]
  );

  const availableTasksForSelectedWeek = useMemo(() => {
    const allowedIds = new Set(assignmentTaskGroup.tasks.map((task) => task.id));

    return selectedTasks.filter(
      (task) => allowedIds.has(task.id) && !assignments[task.id]
    );
  }, [assignmentTaskGroup, selectedTasks, assignments]);

  const filteredProducts = products.filter((product) => {
    const keywordMatch = !productKeyword || product.name.toLowerCase().includes(productKeyword.toLowerCase());
    const categoryMatch = productCategoryFilter === "전체" || product.category === productCategoryFilter;
    const statusMatch = productStatusFilter === "전체" || product.status === productStatusFilter;
    return keywordMatch && categoryMatch && statusMatch;
  });

  const filteredWasteHistory = wasteHistory.filter((waste) => {
    const keywordMatch = !wasteKeyword || waste.item.toLowerCase().includes(wasteKeyword.toLowerCase());
    const reasonMatch = wasteReasonFilter === "전체" || waste.reason === wasteReasonFilter;
    const dateMatch = (!wasteStartDate || waste.date >= wasteStartDate) && (!wasteEndDate || waste.date <= wasteEndDate);
    return keywordMatch && reasonMatch && dateMatch;
  });

  const navItems = ownerWorkspaceNavItems;

  const go = (next) => {
    setPage(next);
    setBusinessSwitcherOpen(false);
    setNotificationOpen(false);
    setProfileMenuOpen(false);
    setChatPopupOpen(false);
    setNoticePopupOpen(false);
    setHelpPopupOpen(false);
  };
  const goLedger = (next, tab) => {
    setLedgerTab(tab);
    setPage(next);
    setBusinessSwitcherOpen(false);
    setNotificationOpen(false);
    setProfileMenuOpen(false);
    setChatPopupOpen(false);
    setNoticePopupOpen(false);
    setHelpPopupOpen(false);
  };

  const showMessage = (message) => setToastMessage(message);
  const requestConfirm = ({
    title = "확인이 필요합니다.",
    message,
    confirmLabel = "확인",
    cancelLabel = "취소",
    tone = "danger",
    onConfirm,
  }) => setConfirmDialog({ title, message, confirmLabel, cancelLabel, tone, onConfirm });

  const goSalesInput = () => {
    if (activeBusinessUsesPos) {
      showMessage("POS 사용 사업장은 직접 입력 대신 연동 데이터를 기준으로 매출을 확인합니다. 실제 연동은 장부 API 연결 시 처리합니다.");
      goLedger("ledger-sales", "매출");
      return;
    }
    go("sales-input");
  };

  const verifyBusinessRegistration = () => {
    const normalized = newBusinessForm.registrationNumber.replace(/\D/g, "");
    if (normalized.length !== 10) {
      setBusinessVerification({ status: "error", result: null });
      showMessage("사업자등록번호 10자리를 확인하세요.");
      return;
    }
    if (!newBusinessForm.representativeName.trim() || !newBusinessForm.openingDate) {
      setBusinessVerification({ status: "error", result: null });
      showMessage("대표자명과 개업일을 입력해야 국세청 진위 확인을 진행할 수 있습니다.");
      return;
    }
    setBusinessVerification({
      status: "verified",
      result: {
        matched: true,
        businessStatus: "계속사업자",
        taxType: "부가가치세 일반과세자",
        closingDate: "-",
        checkedAt: "2026.06.12 13:38",
      },
    });
  };

  const refreshMarketAnalysis = () => {
    setMarketLoading(true);
    window.setTimeout(() => {
      setMarketLastQuery({ radius: marketRadius, period: marketPeriod });
      setMarketLoading(false);
      showMessage(`${marketRadius} · ${marketPeriod} 기준으로 상권 데이터를 다시 불러왔습니다.`);
    }, 450);
  };

  const logout = () => {
    clearAuthSession();
    window.location.href = "/";
  };

  const toggleLimitedDashboardSelection = (setter, key, maxCount, sectionLabel) => {
    setter((prev) => {
      if (prev.includes(key)) return prev.filter((item) => item !== key);
      if (prev.length >= maxCount) {
        showMessage(`${sectionLabel}은 최대 ${maxCount}개까지 설정할 수 있습니다.`);
        return prev;
      }
      return [...prev, key];
    });
  };

  const openNotification = (notification) => {
    setNotifications((prev) => prev.map((item) => item.id === notification.id ? { ...item, read: true } : item));
    setNotificationOpen(false);
    go(notification.page);
  };

  const setLedgerMode = (mode) => {
    setLedgerViewMode(mode);
    setLedgerPeriod(ledgerPeriodRanges[mode]);
  };

  const applyBusinessDataset = (businessId) => {
    const dataset = getOwnerWorkspaceDataset(businessId);
    const workflow = dataset.workflow || {};
    const nextPlanConfig = dataset.planConfig || {
      format: "4주 실행 체크리스트형",
      periodStart: "2026-06-03",
      periodEnd: "2026-06-30",
      direction: "비용 및 손실 확인형",
    };
    const nextTasks = dataset.recommendedTasks || recommendedTasksSeed;
    setProducts(dataset.products || productsSeed);
    setWasteHistory(dataset.wasteHistory || wasteHistorySeed);
    setLedgerEntries(dataset.ledgerEntries || ownerWorkspaceMockByBusinessId["BIZ-001"].ledgerEntries);
    setProductCategories(dataset.productCategories || defaultProductCategories);
    setProductIngredients(dataset.productIngredients || defaultProductIngredients);
    setExpenseCategories(dataset.expenseCategories || defaultExpenseCategories);
    setWasteReasons(dataset.wasteReasons || defaultWasteReasons);
    setNotifications(dataset.notifications || notificationSeed);
    setSelectedProductId(dataset.products?.[0]?.id || null);
    setSelectedLedgerId(dataset.ledgerEntries?.[0]?.id || null);
    setSelectedHistoryDiagnosis(null);
    setSelectedPlanHistoryId(dataset.planHistory?.[0]?.id || "PLAN-001");
    setDiagnosisReady(Boolean(workflow.diagnosisReady));
    setDiagnosisRequested(Boolean(workflow.diagnosisRequested));
    setTasksGenerated(Boolean(workflow.tasksGenerated));
    setSavedPlan(Boolean(workflow.savedPlan));
    setPlanConfig(nextPlanConfig);
    setGeneratedPlanConfig(workflow.tasksGenerated || workflow.savedPlan ? { ...nextPlanConfig } : null);
    setSelectedTaskIds(workflow.selectedTaskIds || (workflow.savedPlan ? nextTasks.map((task) => task.id) : []));
    setCompletedTaskIds(workflow.completedTaskIds || []);
    setChecklistCompletionMap({});
    setAssignments({});
    setSavedDiagnosisIds(workflow.diagnosisRequested ? [dataset.diagnosisSummary?.id].filter(Boolean) : []);
    setProductPage(1);
    setWastePage(1);
  };

  const selectBusiness = (businessId) => {
    const next = businesses.find((item) => item.id === businessId);
    if (!next) return;
    setSelectedBusinessId(next.id);
    storeSelectedBusinessId(next.id);
    applyBusinessDataset(next.id);
    setBusinessSwitcherOpen(false);
    showMessage(`${next.name} 데이터로 전환했습니다.`);
  };

  const switchOwnerAccount = (ownerId) => {
    const nextOwner = ownerAccountsSeed.find((item) => item.id === ownerId);
    if (!nextOwner) return;
    const nextBusinesses = businessListSeed.filter((item) => nextOwner.businessIds.includes(item.id));
    const nextBusinessId = nextOwner.defaultBusinessId || nextBusinesses[0]?.id || "BIZ-001";
    setSelectedOwnerId(nextOwner.id);
    setAccount({ ...nextOwner });
    setBusinesses(nextBusinesses);
    setSelectedBusinessId(nextBusinessId);
    setSelectedAccount({
      accountId: nextOwner.id,
      businessId: nextBusinessId,
      nickname: nextOwner.nickname,
      ownerEmail: nextOwner.email,
    });
    applyBusinessDataset(nextBusinessId);
    setProfileMenuOpen(false);
    setBusinessSwitcherOpen(false);
    showMessage(`${nextOwner.nickname} 계정으로 전환했습니다.`);
  };

  const saveDiagnosisResult = () => {
    if (savedDiagnosisIds.includes(activeDiagnosis.id)) {
      showMessage("이미 저장된 진단 결과입니다.");
      return;
    }
    setSavedDiagnosisIds((prev) => [...prev, activeDiagnosis.id]);
    showMessage("진단 결과가 저장되었습니다. 진단 이력 조회에서 확인할 수 있습니다.");
  };

  const toggleTask = (taskId) => {
    setSelectedTaskIds((prev) =>
      prev.includes(taskId) ? prev.filter((id) => id !== taskId) : [...prev, taskId]
    );
  };

  const generatePlanTasks = () => {
    setGeneratedPlanConfig({ ...planConfig });
    setTasksGenerated(true);
    setSavedPlan(false);
    setAssignments({});
    setSelectedTaskIds(activeRecommendedTasks.map((task) => task.id));
    setCompletedTaskIds([]);
    setChecklistCompletionMap({});
    showMessage(`${activeBusiness.name} 실행 계획 후보가 생성되었습니다. 실제 수행할 항목만 선택해 주세요.`);
  };

  const resetPlanGeneration = () => {
    setTasksGenerated(false);
    setGeneratedPlanConfig(null);
    setSelectedTaskIds([]);
    setAssignments({});
    setChecklistCompletionMap({});
  };

  const openAssignmentModal = (date) => {
    const group = getTaskGroupForDate(
      planConfig.format,
      date,
      activeRecommendedTasks
    );
    const allowedIds = new Set(group.tasks.map((task) => task.id));
    const firstAvailable = selectedTasks.find(
      (task) => allowedIds.has(task.id) && !assignments[task.id]
    );

    setAssignmentModal({
      open: true,
      date,
      selectedTaskId: firstAvailable?.id || "",
    });
  };

  const closeAssignmentModal = () => {
    setAssignmentModal({
      open: false,
      date: "",
      selectedTaskId: "",
    });
  };

  const confirmAssignment = () => {
    if (!assignmentModal.date || !assignmentModal.selectedTaskId) return;

    setAssignments((prev) => ({
      ...prev,
      [assignmentModal.selectedTaskId]: assignmentModal.date,
    }));

    closeAssignmentModal();
  };

  const removeAssignment = (taskId) => {
    setAssignments((prev) => {
      const next = { ...prev };
      delete next[taskId];
      return next;
    });
  };

  const toggleComplete = (taskId) => {
    setCompletedTaskIds((prev) =>
      prev.includes(taskId) ? prev.filter((id) => id !== taskId) : [...prev, taskId]
    );
  };

  const toggleChecklistItem = (taskId, checklistItemId) => {
    const sourceTask = activeRecommendedTasks.find((task) => task.id === taskId) || selectedTasks.find((task) => task.id === taskId);
    const sourceItem = sourceTask?.checklist?.find((item) => item.id === checklistItemId);
    const key = getChecklistItemKey(taskId, checklistItemId);
    const defaultCompleted = Boolean(sourceItem?.isCompleted);
    setChecklistCompletionMap((prev) => ({
      ...prev,
      [key]: !(prev[key] ?? defaultCompleted),
    }));
  };

  const isActiveNav = (key) => {
    if (key === "diagnosis-start") return page.startsWith("diagnosis");
    if (key === "plan-generate") return page.startsWith("plan");
    if (key === "market") return page.startsWith("market");
    if (key === "product-list") {
      return page.startsWith("product") || page.startsWith("waste");
    }
    return page === key;
  };

  const screenContext = {
    Accordion, AdminSimpleTable, AdminToolbar, CategoryManager, Chip, DashboardOptionGroup,
    DiagnosisHistoryCards, ExpenseInputForm, FooterActions, HistoryList, InfoTable, LedgerActionTable,
    LedgerPreviewColumn, MetricGrid, MiniStat, Pagination, PlanHistoryList, PlanStepper, PlanWeekAccordions,
    ProductEditor, ReasonManager, SalesInputForm, Screen, SidebarGroup, SidebarSectionLabel, SidebarSubItem,
    StepCards, TaskList, WasteEditor, WeekAssignmentAccordions, WeekSelectionWarnings, WeekTaskAccordions,
    account, accountProfile, activeBusiness, activeBusinessData, activeClosedDays, activeBusinessPerformance, activeBusinessUsesPos, activeDiagnosis,
    activeMarketBenchmark, activeMarketGroup, adminBusinessesSeed, adminLoggedIn, adminMembersSeed,
    assignedTasks, assignmentModal, assignmentTaskGroup, assignments, availableTasksForSelectedWeek, benefits,
    benefitsSeed, business, businessListSeed, businessSwitcherOpen, businessVerification, businesses,
    categoryModalOpen, chatPopupOpen, closeAssignmentModal, comparisonStatus, completedTaskIds,
    confirmAssignment, consumeRequestedPage, dashboardCustomizeOpen, dashboardMainOptionLabels,
    dashboardQuickLinkOptions, dashboardQuickLinks, dashboardSummaryCards, dashboardSummaryData,
    dashboardSummaryOptionLabels, dashboardWeeklyTasks: activeDashboardWeeklyTasks, dashboardWidgets, diagnosisConcern,
    diagnosisCustomPeriod, diagnosisHistory: activeDiagnosisHistory, diagnosisPeriod, diagnosisPeriodPreview, diagnosisPurpose,
    diagnosisReady, diagnosisRequested, diagnosisSummary: activeDiagnosisSummary, filteredLedgerTransactions, filteredProducts,
    filteredWasteHistory, formatKoreanCurrency, frontendApiContract, generatePlanTasks, generatedPlanConfig, getPlanGroups,
    getRecommendedTaskGroups, getTaskGroupForDate, getWeeklyCheckMetric, getWeeklyCompletionCriteria, getChecklistItemsByOpenDays, getTaskChecklistProgress, go,
    goLedger, goSalesInput, includeMarketData, isActiveNav,
    latestExpenseTransactions, latestLossTransactions, latestSalesTransactions, ledgerEntries, ledgerPeriod,
    ledgerPeriodTotals, ledgerTab, ledgerTransactions, ledgerViewMode, logout, marketComparisonInsights,
    marketComparisonRows, marketComparisonSummary, marketData, marketDayComparison, marketFavorite,
    marketInternalMetrics, marketLastQuery, marketLoading, marketPeriod, marketPeriodMonths, marketRadius, marketQuarterOptions, marketSelectedPeriodOption, marketCurrentPeriodOption, marketAnalysisPeriodLabel, marketLatestQuarterLabel,
    marketStoreStats, marketSummaryCards, marketTab, marketTimeOpportunity, navItems, newBusinessForm,
    noticePopupOpen, notices, noticesSeed, notificationOpen, notificationSeed, notifications, openAccordion,
    openAssignmentModal, openMenu, openNotification, ownerAccountsSeed, page, periodLedgerTransactions, planConfig, planHistory: activePlanHistory, publicApiCatalog, planOverview: activePlanOverview,
    expenseCategories, setExpenseCategories, productCategories, productCategoryFilter, productIngredients, productKeyword, productModal, productPage, productStatusFilter,
    products, productsSeed, profileMenuOpen, recommendedTasksSeed: activeRecommendedTasks, refreshMarketAnalysis, removeAssignment,
    requestConfirm,
    resetPlanGeneration, saveDiagnosisResult, savedDiagnosisIds, savedPlan, selectBusiness, switchOwnerAccount, selectedOwnerId, currentPlanComplete, currentPlanProgress, currentPlanResult,
    selectedAdminBusiness, selectedAdminMember, selectedBusinessId, selectedDiagnosisDetail,
    selectedHistoryDiagnosis, selectedLedgerId, selectedPlanHistory, selectedPlanHistoryId, selectedPlanResult, selectedProductId,
    selectedTaskIds, selectedTasks, setAccount, setAdminLoggedIn, setAssignmentModal,
    setAssignments, setBenefits, setBusinessSwitcherOpen, setBusinessVerification, setBusinesses,
    setCategoryModalOpen, setChatPopupOpen, setCompletedTaskIds, setDashboardCustomizeOpen,
    setDashboardQuickLinks, setDashboardSummaryCards, setDashboardWidgets, setDiagnosisConcern,
    setDiagnosisCustomPeriod, setDiagnosisPeriod, setDiagnosisPurpose, setDiagnosisReady, setDiagnosisRequested,
    setGeneratedPlanConfig, setIncludeMarketData, setIngredientModalOpen, setLedgerEntries, setLedgerMode,
    setLedgerPeriod, setLedgerTab, setLedgerViewMode, setMarketFavorite, setMarketLastQuery, setMarketLoading,
    setMarketPeriod, setMarketRadius, setMarketTab, setNewBusinessForm, setNoticePopupOpen, setNotices,
    setNotificationOpen, setNotifications, setOpenAccordion, setOpenMenu, setPage, setPlanConfig,
    setProductCategories, setProductCategoryFilter, setProductIngredients, setProductKeyword, setProductModal, setProductPage,
    setProductStatusFilter, setProducts, setProfileMenuOpen, setSavedDiagnosisIds, setSavedPlan, setSelectedOwnerId,
    setSelectedAdminBusiness, setSelectedAdminMember, setSelectedBusinessId, setSelectedDiagnosisDetail,
    setSelectedHistoryDiagnosis, setSelectedLedgerId, setSelectedPlanHistoryId, setSelectedProductId,
    setSelectedTaskIds, setSidebarOpen, setTargetMarginRate,
    setTasksGenerated, setTermsTab, setWasteEndDate, setWasteHistory,
    setWasteKeyword, setWasteModal, setWastePage, setWasteReasonFilter, setWasteReasonModalOpen, setWasteReasons,
    setWasteStartDate, showMessage, sidebarOpen, signedPercent, signedPoint, targetMarginRate,
    tasksGenerated, termsTab, toggleComplete, toggleChecklistItem, toggleLimitedDashboardSelection, toggleTask,
    unassignedTasks, unreadNotificationCount,
    verifyBusinessRegistration, wasteEndDate, wasteHistory, wasteHistorySeed, wasteKeyword, wasteModal,
    wastePage, wasteReasonFilter, wasteReasonModalOpen, wasteReasons, wasteStartDate,
  };

  const openSidebarPreview = () => {
    if (sidebarOpen) return;
    if (sidebarHoverCloseTimer.current) window.clearTimeout(sidebarHoverCloseTimer.current);
    setSidebarHoverOpen(true);
  };

  const closeSidebarPreview = () => {
    if (sidebarOpen) return;
    if (sidebarHoverCloseTimer.current) window.clearTimeout(sidebarHoverCloseTimer.current);
    sidebarHoverCloseTimer.current = window.setTimeout(() => setSidebarHoverOpen(false), 140);
  };

  const currentPageHelp = getPageHelp(page);
  return (
    <div className={`restore-app ${sidebarOpen ? "sidebar-overlay-open" : ""} ${!sidebarOpen && sidebarHoverOpen ? "sidebar-hover-open" : ""}`.trim()}>
      {!sidebarOpen && (
        <div
          className="sidebar-hover-strip"
          aria-hidden="true"
          onMouseEnter={openSidebarPreview}
          onMouseLeave={closeSidebarPreview}
        />
      )}
      <UserSidebar
        page={page}
        openMenu={openMenu}
        setOpenMenu={setOpenMenu}
        go={go}
        goLedger={goLedger}
        diagnosisRequested={diagnosisRequested}
        savedPlan={savedPlan}
        currentPlanResult={currentPlanResult}
        sidebarOpen={sidebarOpen}
        onSidebarHoverEnter={openSidebarPreview}
        onSidebarHoverLeave={closeSidebarPreview}
      />
      <main className="main">
        <UserHeader
          account={account}
          business={business}
          businesses={businesses}
          businessSwitcherOpen={businessSwitcherOpen}
          go={go}
          helpPopupOpen={helpPopupOpen}
          logout={logout}
          notificationOpen={notificationOpen}
          notifications={notifications}
          notices={notices}
          openNotification={openNotification}
          ownerAccountsSeed={ownerAccountsSeed}
          page={page}
          profileMenuOpen={profileMenuOpen}
          selectedBusinessId={selectedBusinessId}
          selectedOwnerId={selectedOwnerId}
          selectBusiness={selectBusiness}
          setBusinessSwitcherOpen={setBusinessSwitcherOpen}
          setHelpPopupOpen={setHelpPopupOpen}
          setNotificationOpen={setNotificationOpen}
          setNotifications={setNotifications}
          setProfileMenuOpen={setProfileMenuOpen}
          setSidebarOpen={setSidebarOpen}
          sidebarOpen={sidebarOpen}
          switchOwnerAccount={switchOwnerAccount}
          unreadNotificationCount={unreadNotificationCount}
        />

        {helpPopupOpen && (
          <section
            className="screen-context-help-panel context-help-popover"
            aria-label="현재 화면 도움말"
            style={{
              "--help-panel-top": `${helpPanelPosition.top}px`,
              "--help-panel-left": helpPanelPosition.left === null ? "auto" : `${helpPanelPosition.left}px`,
            }}
          >
            <div className="context-help-head">
              <span>현재 화면 도움말</span>
              <button type="button" onClick={() => setHelpPopupOpen(false)} aria-label="도움말 닫기">×</button>
            </div>
            <div className="context-help-title">
              <b>{currentPageHelp.title}</b>
              <p>{currentPageHelp.summary}</p>
            </div>
            <ol className="context-help-steps">
              {currentPageHelp.steps.map((step, index) => <li key={step}><em>{index + 1}</em><span>{step}</span></li>)}
            </ol>
            <div className="context-help-note"><b>확인할 점</b><p>{currentPageHelp.note}</p></div>
            <div className="context-help-actions">
              <button type="button" onClick={() => { setHelpPopupOpen(false); window.location.href = "/support"; }}>고객센터 문의하기</button>
            </div>
          </section>
        )}

        <OwnerWorkspaceScreens screenContext={screenContext} page={page} navItems={navItems} />
      </main>

      {productModal.open && (
        <div className="modal-backdrop" onMouseDown={() => setProductModal({ open: false, mode: "create", productId: null })}>
          <section className="crud-modal wide-modal" onMouseDown={(e) => e.stopPropagation()}>
            <div className="crud-modal-header"><div><small>상품 관리</small><h2>{productModal.mode === "create" ? "상품 등록" : "상품 수정"}</h2></div><button onClick={() => setProductModal({ open: false, mode: "create", productId: null })}>×</button></div>
            <div className="crud-modal-body">
              <ProductEditor
                initialProduct={productModal.mode === "edit" ? products.find((item) => item.id === productModal.productId) : undefined}
                categories={productCategories}
                ingredients={productIngredients}
                targetMarginRate={targetMarginRate}
                onCancel={() => setProductModal({ open: false, mode: "create", productId: null })}
                onSave={(item) => {
                  if (productModal.mode === "create") setProducts((prev) => [...prev, { ...item, id: `PROD-${String(prev.length + 1).padStart(3, "0")}` }]);
                  else setProducts((prev) => prev.map((product) => product.id === productModal.productId ? { ...product, ...item } : product));
                  setProductModal({ open: false, mode: "create", productId: null });
                }}
              />
            </div>
          </section>
        </div>
      )}

      {categoryModalOpen && (
        <div className="modal-backdrop" onMouseDown={() => setCategoryModalOpen(false)}>
          <CategoryManager categories={productCategories} products={products} business={activeBusiness} onChange={setProductCategories} onClose={() => setCategoryModalOpen(false)} />
        </div>
      )}

      {ingredientModalOpen && (
        <div className="modal-backdrop" onMouseDown={() => setIngredientModalOpen(false)}>
          <IngredientManager ingredients={productIngredients} products={products} onChange={setProductIngredients} onClose={() => setIngredientModalOpen(false)} />
        </div>
      )}

      {wasteModal.open && (
        <div className="modal-backdrop" onMouseDown={() => setWasteModal({ open: false, mode: "create", wasteId: null })}>
          <section className="crud-modal wide-modal" onMouseDown={(e) => e.stopPropagation()}>
            <div className="crud-modal-header"><div><small>장부 손실</small><h2>{wasteModal.mode === "create" ? "손실 등록" : "손실 수정"}</h2></div><div className="modal-header-actions"><button onClick={() => setWasteModal({ open: false, mode: "create", wasteId: null })}>×</button></div></div>
            <div className="crud-modal-body">
              <WasteEditor
                initialWaste={wasteModal.mode === "edit" ? wasteHistory.find((item) => item.id === wasteModal.wasteId) : undefined}
                reasons={wasteReasons}
                onAddReason={(value) => { setWasteReasons((prev) => prev.includes(value) ? prev : [...prev, value]); showMessage("손실 사유가 추가되었습니다."); }}
                onCancel={() => setWasteModal({ open: false, mode: "create", wasteId: null })}
                onSave={(item) => {
                  if (wasteModal.mode === "create") setWasteHistory((prev) => [{ ...item, id: `WASTE-${String(prev.length + 1).padStart(3, "0")}` }, ...prev]);
                  else setWasteHistory((prev) => prev.map((waste) => waste.id === wasteModal.wasteId ? { ...waste, ...item } : waste));
                  setWasteModal({ open: false, mode: "create", wasteId: null });
                }}
              />
            </div>
          </section>
        </div>
      )}

      {wasteReasonModalOpen && (
        <div className="modal-backdrop" onMouseDown={() => setWasteReasonModalOpen(false)}>
          <ReasonManager reasons={wasteReasons} wasteHistory={wasteHistory} onChange={setWasteReasons} onClose={() => setWasteReasonModalOpen(false)} />
        </div>
      )}

      {assignmentModal.open && (
        <div className="modal-backdrop" onMouseDown={closeAssignmentModal}>
          <section className="assignment-modal" onMouseDown={(event) => event.stopPropagation()}>
            <div className="assignment-modal-header">
              <div>
                <small>실행 항목 배치</small>
                <h2>{assignmentModal.date}</h2>
                <p>
                  {assignmentTaskGroup.title} 추천 항목 중 이 구간에 포함할 실행 항목을 선택하세요.
                </p>
              </div>
              <button className="modal-close" onClick={closeAssignmentModal}>×</button>
            </div>

            <div className="assignment-week-summary">
              <span className="week-number-badge">{assignmentTaskGroup.title}</span>
              <div>
                <b>{assignmentTaskGroup.period}</b>
                <small>
                  이 주차에서 선택한 추천 항목만 표시됩니다.
                </small>
              </div>
            </div>

            {availableTasksForSelectedWeek.length === 0 ? (
              <div className="empty-state small">
                <h3>이 주차에 배치할 미배치 항목이 없습니다.</h3>
                <p>
                  이 주차의 추천 항목을 실행 계획 생성 화면에서 선택하거나,
                  이미 배치된 항목을 해제한 뒤 다시 시도하세요.
                </p>
              </div>
            ) : (
              <div className="assignment-task-options">
                {availableTasksForSelectedWeek.map((task) => (
                  <label
                    key={task.id}
                    className={`assignment-task-option ${
                      assignmentModal.selectedTaskId === task.id ? "selected" : ""
                    }`}
                  >
                    <input
                      type="radio"
                      name="assignment-task"
                      checked={assignmentModal.selectedTaskId === task.id}
                      onChange={() =>
                        setAssignmentModal((prev) => ({
                          ...prev,
                          selectedTaskId: task.id,
                        }))
                      }
                    />
                    <span className="tag">{task.category}</span>
                    <div>
                      <b>{task.title}</b>
                      <small>{task.description}</small>
                      <em>예상 효과: {task.expected}</em>
                    </div>
                    <span className={`priority ${task.priority}`}>{task.priority}</span>
                  </label>
                ))}
              </div>
            )}

            <div className="assignment-modal-footer">
              <button className="ghost" onClick={closeAssignmentModal}>취소</button>
              <button
                className="primary"
                disabled={!assignmentModal.selectedTaskId}
                onClick={confirmAssignment}
              >
                이 날짜에 배치
              </button>
            </div>
          </section>
        </div>
      )}

      {confirmDialog && (
        <div className="modal-backdrop confirm-dialog-backdrop" onMouseDown={() => setConfirmDialog(null)}>
          <section className="crud-modal compact-modal confirm-dialog" onMouseDown={(event) => event.stopPropagation()}>
            <div className="crud-modal-header">
              <div>
                <small>{confirmDialog.tone === "danger" ? "삭제 확인" : "확인"}</small>
                <h2>{confirmDialog.title}</h2>
              </div>
              <button type="button" onClick={() => setConfirmDialog(null)}>×</button>
            </div>
            <div className="crud-modal-body">
              <p>{confirmDialog.message}</p>
              <div className="modal-actions">
                <button type="button" className="ghost" onClick={() => setConfirmDialog(null)}>{confirmDialog.cancelLabel}</button>
                <button
                  type="button"
                  className={confirmDialog.tone === "danger" ? "danger-button" : "primary"}
                  onClick={() => {
                    const next = confirmDialog;
                    setConfirmDialog(null);
                    next.onConfirm?.();
                  }}
                >
                  {confirmDialog.confirmLabel}
                </button>
              </div>
            </div>
          </section>
        </div>
      )}

      {toastMessage && <div className="restore-toast" role="status">{toastMessage}</div>}
    </div>
  );
}
