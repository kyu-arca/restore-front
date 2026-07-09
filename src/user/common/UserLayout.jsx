import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import "../../styles/user/MainLayout.css";
import {
  frontendApiContract,
  marketQuarterOptions,
  publicApiCatalog,
} from "./publicApiCatalog";
import { accountProfile } from "../mypage/mypageMockData";
import {
  ownerAccountsSeed,
  business,
  businessListSeed,
} from "../business/businessMockData";
import businessApi, {
  canUseBusinessApi,
  normalizeRegistrationNumber,
} from "../business/businessApi";
import { createEmptyBusinessForm } from "../business/businessFormDefaults";
import {
  adminBusinessesSeed,
  adminMembersSeed,
} from "../../admin/common/adminMockData";
import { benefitsSeed } from "../../landing/benefit/benefitMockData";
import {
  dashboardMainOptionLabels,
  dashboardQuickLinkOptions,
  dashboardSummaryOptionLabels,
} from "../dashboard/dashboardMockData";
import { noticesSeed } from "../../landing/notice/noticeMockData";
import { notificationSeed } from "./notificationMockData";
import {
  planHistory,
  recommendedTasksSeed,
} from "../actionPlan/actionPlanMockData";
import { productsSeed } from "../product/productMockData";
import { wasteHistorySeed } from "../disposal/disposalMockData";
import {
  formatKoreanCurrency,
  signedPercent,
  signedPoint,
} from "../ledger/ledgerMockData";
import {
  Accordion,
  AdminSimpleTable,
  AdminToolbar,
  CategoryManager,
  Chip,
  DashboardOptionGroup,
  FooterActions,
  HistoryList,
  InfoTable,
  LedgerActionTable,
  LedgerPreviewColumn,
  MetricGrid,
  MiniStat,
  Pagination,
  PlanHistoryList,
  PlanStepper,
  ProductEditor,
  ReasonManager,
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
import buildDiagnosisDetailView from "../aiDiagnosis/buildDiagnosisDetailView";
import {
  DIAGNOSIS_JOB_STORAGE_KEY,
  LAST_ACTION_PLAN_STORAGE_KEY,
  LAST_DIAGNOSIS_ID_STORAGE_KEY,
  LAST_DIAGNOSIS_RESULT_STORAGE_KEY,
} from "../aiDiagnosis/diagnosisStorage";
import UserLayoutShell from "./UserLayoutShell";
import {
  clearAuthSession,
  setSelectedAccount,
  setSelectedBusinessId as storeSelectedBusinessId,
} from "../../common/authSession";
import { getAppPathForPage } from "../../common/internalRoutes";
import {
  readJsonStorage,
  readStorage,
  removeStorage,
} from "../../common/storage";
import { consumeRequestedPage, getInitialWorkflow } from "./userLayoutState";
import useUserRouteSync, { getInitialUserPage } from "./useUserRouteSync";
import usePlanChecklistState from "../actionPlan/usePlanChecklistState";
import useLedgerSummaryData from "../ledger/useLedgerSummaryData";
import useMarketAnalysisData from "../market/useMarketAnalysisData";
import { useAuth } from "@/auth/auth-context";
import { FOREGROUND_PUSH_MESSAGE_EVENT } from "@/notifications/firebase-config";
import notificationApi, {
  canUseNotificationApi,
  getNotificationDestination,
} from "../notification/notificationApi";
import {
  countUnreadNotifications,
  fetchNotificationSummary,
  getUnreadCountAfterMarkRead,
  markAllNotificationsReadLocally,
} from "../notification/notificationState";
import { getApiUrl } from "../../common/apiClient";
import {
  defaultExpenseCategories,
  defaultProductCategories,
  defaultProductIngredients,
  defaultWasteReasons,
  ledgerPeriodRanges,
  ownerWorkspaceNavItems,
} from "./ownerWorkspaceConstants";
import { getOwnerWorkspaceDataset } from "./ownerWorkspaceMockData";

const UNREGISTERED_BUSINESS = {
  id: "",
  name: "사업장 미등록",
  owner: "",
  email: "",
  address: "등록된 사업장이 없습니다.",
  industryMajor: "",
  industryMinor: "",
  category: "",
  employeeCount: 0,
  coordinates: null,
  closedDays: [],
  status: "미등록",
};

const EMPTY_OWNER_WORKSPACE_DATASET = {
  closedDays: [],
  workflow: {
    diagnosisReady: false,
    diagnosisRequested: false,
    tasksGenerated: false,
    savedPlan: false,
    selectedTaskIds: [],
    completedTaskIds: [],
  },
  planConfig: null,
  planOverview: null,
  recommendedTasks: [],
  dashboardWeeklyTasks: [],
  planHistory: [],
  planResult: {},
  planResultByPlanId: {},
  diagnosisSummary: null,
  diagnosisHistory: [],
  dashboardSummary: {},
  ledgerEntries: [],
  products: [],
  wasteHistory: [],
  productCategories: [],
  productIngredients: [],
  expenseCategories: [],
  wasteReasons: [],
  notifications: [],
};

const EMPTY_PLAN_CONFIG = {
  format: "4주 실행 체크리스트형",
  periodStart: "",
  periodEnd: "",
  direction: "",
};

const BUSINESS_SCOPED_WORKFLOW_STORAGE_KEYS = [
  DIAGNOSIS_JOB_STORAGE_KEY,
  LAST_DIAGNOSIS_ID_STORAGE_KEY,
  LAST_DIAGNOSIS_RESULT_STORAGE_KEY,
  LAST_ACTION_PLAN_STORAGE_KEY,
];

function sameBusinessId(left, right) {
  return String(left || "") === String(right || "");
}

function resolveProfileImageUrl(profileImageUrl) {
  const value = String(profileImageUrl || "").trim();
  if (!value) return "";
  if (/^(https?:|blob:|data:)/i.test(value)) return value;
  return getApiUrl(value);
}

function resolveBusinessSelection(businesses, storedBusinessId = "") {
  if (!businesses.length) return "";
  if (
    storedBusinessId &&
    businesses.some((item) => sameBusinessId(item.id, storedBusinessId))
  ) {
    return String(storedBusinessId);
  }

  const selected =
    businesses.find((item) => item.current) ||
    businesses.find((item) => item.representative) ||
    businesses[0];
  return selected?.id ? String(selected.id) : "";
}

function markCurrentBusiness(businesses, selectedBusinessId) {
  return businesses.map((item) => ({
    ...item,
    current: sameBusinessId(item.id, selectedBusinessId),
  }));
}

function clearBusinessScopedWorkflowStorage() {
  BUSINESS_SCOPED_WORKFLOW_STORAGE_KEYS.forEach((key) => removeStorage(key));
}

/**
 * re:store - 사업장 운영 관리 화면
 *
 * 사용 방법
 * 1) React 프로젝트의 src/App.jsx 내용을 이 파일 내용으로 교체
 * 2) CSS가 없다면 아래 스타일을 src/App.css에 붙여 넣거나, 기존 CSS에 맞춰 조정
 * 3) 화면 점검을 위한 샘플 데이터로 동작
 */

export default function UserLayout() {
  const auth = useAuth();
  const isUser = auth.hasRole("user");
  const location = useLocation();
  const navigate = useNavigate();
  const initialSession = {
    accountId:
      (isUser && auth.member?.memberId) || readStorage("restore-account-id"),
    businessId: readStorage("restore-business-id"),
    nickname: auth.member?.nickname || readStorage("restore-nickname"),
  };
  const shouldUseBusinessApi =
    auth.isAuthenticated && !auth.isMock && isUser && canUseBusinessApi();
  const shouldUseMockDataset = auth.isMock || !auth.isAuthenticated || !isUser;
  const [page, setPage] = useState(() =>
    getInitialUserPage(location.pathname, consumeRequestedPage, {
      allowLegacyPlan: shouldUseMockDataset,
    }),
  );
  const [pageParams, setPageParams] = useState({});
  const memberBusinesses =
    shouldUseBusinessApi && Array.isArray(auth.member?.businesses)
      ? auth.member.businesses
      : [];
  const initialOwnerId = shouldUseMockDataset
    ? initialSession.accountId || ownerAccountsSeed[0].id
    : initialSession.accountId || "";
  const initialOwner = shouldUseMockDataset
    ? ownerAccountsSeed.find((item) => item.id === initialOwnerId) ||
      ownerAccountsSeed[0]
    : {};
  const initialBusinessId = shouldUseBusinessApi
    ? resolveBusinessSelection(memberBusinesses, initialSession.businessId)
    : shouldUseMockDataset &&
        initialOwner.businessIds.includes(initialSession.businessId)
      ? initialSession.businessId
      : shouldUseMockDataset
        ? initialOwner.defaultBusinessId
        : "";
  const initialWorkflow = getInitialWorkflow(initialBusinessId);
  const initialDataset = shouldUseMockDataset
    ? getOwnerWorkspaceDataset(initialBusinessId)
    : EMPTY_OWNER_WORKSPACE_DATASET;

  const [diagnosisReady, setDiagnosisReady] = useState(
    Boolean(initialWorkflow.diagnosisReady),
  );
  const [diagnosisRequested, setDiagnosisRequested] = useState(
    Boolean(initialWorkflow.diagnosisRequested),
  );
  const [currentDiagnosisJob, setCurrentDiagnosisJob] = useState(() =>
    readJsonStorage(DIAGNOSIS_JOB_STORAGE_KEY, null),
  );
  const [selectedDiagnosisDetail, setSelectedDiagnosisDetail] = useState(null);
  const [selectedHistoryDiagnosis, setSelectedHistoryDiagnosis] =
    useState(null);
  const [openMenu, setOpenMenu] = useState({
    business: false,
    ledger: false,
    inventory: false,
    diagnosisPlan: false,
    performance: false,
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

  const [planConfig, setPlanConfig] = useState(
    initialDataset.planConfig || EMPTY_PLAN_CONFIG,
  );
  const [tasksGenerated, setTasksGenerated] = useState(
    Boolean(initialWorkflow.tasksGenerated),
  );
  const [generatedPlanConfig, setGeneratedPlanConfig] = useState(
    initialWorkflow.tasksGenerated || initialWorkflow.savedPlan
      ? { ...(initialDataset.planConfig || {}) }
      : null,
  );
  const [selectedTaskIds, setSelectedTaskIds] = useState(
    initialWorkflow.selectedTaskIds || [],
  );
  const [assignments, setAssignments] = useState({});
  const [assignmentModal, setAssignmentModal] = useState({
    open: false,
    date: "",
    selectedTaskId: "",
  });
  const [savedPlan, setSavedPlan] = useState(
    Boolean(initialWorkflow.savedPlan),
  );
  const [completedTaskIds, setCompletedTaskIds] = useState(
    initialWorkflow.completedTaskIds || [],
  );
  const [checklistCompletionMap, setChecklistCompletionMap] = useState({});
  const [selectedOwnerId, setSelectedOwnerId] = useState(() => initialOwnerId);
  const [account, setAccount] = useState(() => ({
    ...(shouldUseMockDataset ? initialOwner : {}),
    id: auth.member?.memberId || (shouldUseMockDataset ? initialOwner.id : ""),
    email:
      auth.member?.email || (shouldUseMockDataset ? initialOwner.email : ""),
    name: auth.member?.name || (shouldUseMockDataset ? initialOwner.name : ""),
    nickname:
      initialSession.nickname ||
      (shouldUseMockDataset ? initialOwner.nickname : ""),
    phone:
      auth.member?.phone ||
      auth.member?.phoneNumber ||
      (shouldUseMockDataset ? initialOwner.phone : ""),
    marketingConsent:
      auth.member?.marketingConsent ??
      (shouldUseMockDataset ? initialOwner.marketingConsent : false),
    profileImageKey: auth.member?.profileImageKey || "",
    profileImageUrl: resolveProfileImageUrl(
      auth.member?.profileImageUrl ||
        (shouldUseMockDataset ? initialOwner.profileImageUrl : ""),
    ),
  }));
  const authProfileImageUrl = resolveProfileImageUrl(
    auth.member?.profileImageUrl,
  );
  const viewAccount =
    auth.isAuthenticated && !auth.isMock
      ? { ...account, profileImageUrl: authProfileImageUrl }
      : account;
  const [businesses, setBusinesses] = useState(() => {
    if (shouldUseBusinessApi) return memberBusinesses;
    if (!shouldUseMockDataset) return [];
    return businessListSeed.filter((item) =>
      initialOwner.businessIds.includes(item.id),
    );
  });
  const [selectedBusinessId, setSelectedBusinessId] = useState(
    () => initialBusinessId,
  );
  const [businessSwitcherOpen, setBusinessSwitcherOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [chatPopupOpen, setChatPopupOpen] = useState(false);
  const [noticePopupOpen, setNoticePopupOpen] = useState(false);
  const [helpPopupOpen, setHelpPopupOpen] = useState(false);
  const [helpPanelPosition, setHelpPanelPosition] = useState({
    top: 108,
    left: null,
  });
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarHoverOpen, setSidebarHoverOpen] = useState(false);
  const sidebarHoverCloseTimer = useRef(null);
  const shouldUseNotificationApi =
    auth.isAuthenticated && !auth.isMock && isUser && canUseNotificationApi();
  const [notifications, setNotifications] = useState(() => {
    if (shouldUseNotificationApi) return [];
    if (!shouldUseMockDataset) return [];
    return initialDataset.notifications || notificationSeed;
  });
  const [unreadNotificationCount, setUnreadNotificationCount] = useState(() => {
    if (shouldUseNotificationApi || !shouldUseMockDataset) return 0;
    return countUnreadNotifications(
      initialDataset.notifications || notificationSeed,
    );
  });
  const [dashboardCustomizeOpen, setDashboardCustomizeOpen] = useState(false);
  const [dashboardSummaryCards, setDashboardSummaryCards] = useState([
    "todaySales",
    "monthSales",
    "monthExpense",
    "remainingTasks",
  ]);
  const [dashboardWidgets, setDashboardWidgets] = useState([
    "diagnosis",
    "weeklyPlan",
    "waste",
  ]);
  const [dashboardQuickLinks, setDashboardQuickLinks] = useState([
    "diagnosis-start",
    "plan-detail",
    "market",
    "ledger-sales",
  ]);
  const [diagnosisPeriod, setDiagnosisPeriod] = useState("최근 3개월");
  const [diagnosisCustomPeriod, setDiagnosisCustomPeriod] = useState({
    start: "",
    end: "",
  });
  const [diagnosisPurpose, setDiagnosisPurpose] = useState("전체");
  const [diagnosisConcern, setDiagnosisConcern] = useState("");
  const [includeMarketData, setIncludeMarketData] = useState(false);
  const [marketTab, setMarketTab] = useState("overview");
  const [marketPeriod, setMarketPeriod] = useState("최근 2분기");
  const [marketFavorite, setMarketFavorite] = useState(false);
  const [marketLoading, setMarketLoading] = useState(false);
  const [marketLastQuery, setMarketLastQuery] = useState({
    period: "최근 2분기",
  });
  const [businessVerification, setBusinessVerification] = useState({
    status: "idle",
    result: null,
  });
  const [newBusinessForm, setNewBusinessForm] = useState(() =>
    createEmptyBusinessForm(),
  );
  const [adminLoggedIn, setAdminLoggedIn] = useState(false);
  const [selectedAdminMember, setSelectedAdminMember] = useState(
    adminMembersSeed[0],
  );
  const [selectedAdminBusiness, setSelectedAdminBusiness] = useState(
    adminBusinessesSeed[0],
  );
  const [notices, setNotices] = useState(
    shouldUseMockDataset ? noticesSeed : [],
  );
  const [benefits, setBenefits] = useState(
    shouldUseMockDataset ? benefitsSeed : [],
  );
  const [products, setProducts] = useState(() =>
    shouldUseMockDataset ? initialDataset.products || productsSeed : [],
  );
  const [selectedProductId, setSelectedProductId] = useState(
    shouldUseMockDataset ? "PROD-001" : null,
  );
  const [wasteHistory, setWasteHistory] = useState(() =>
    shouldUseMockDataset ? initialDataset.wasteHistory || wasteHistorySeed : [],
  );
  const [targetMarginRate, setTargetMarginRate] = useState(65);
  const [productCategories, setProductCategories] = useState(() =>
    shouldUseMockDataset
      ? initialDataset.productCategories || defaultProductCategories
      : [],
  );
  const [productIngredients, setProductIngredients] = useState(() =>
    shouldUseMockDataset
      ? initialDataset.productIngredients || defaultProductIngredients
      : [],
  );
  const [expenseCategories, setExpenseCategories] = useState(() =>
    shouldUseMockDataset
      ? initialDataset.expenseCategories || defaultExpenseCategories
      : [],
  );
  const [productModal, setProductModal] = useState({
    open: false,
    mode: "create",
    productId: null,
  });
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [ingredientModalOpen, setIngredientModalOpen] = useState(false);
  const [productKeyword, setProductKeyword] = useState("");
  const [productCategoryFilter, setProductCategoryFilter] = useState("전체");
  const [productStatusFilter, setProductStatusFilter] = useState("전체");
  const [productPage, setProductPage] = useState(1);
  const [wasteReasons, setWasteReasons] = useState(() =>
    shouldUseMockDataset
      ? initialDataset.wasteReasons || defaultWasteReasons
      : [],
  );
  const [wasteModal, setWasteModal] = useState({
    open: false,
    mode: "create",
    wasteId: null,
  });
  const [wasteReasonModalOpen, setWasteReasonModalOpen] = useState(false);
  const [wasteKeyword, setWasteKeyword] = useState("");
  const [wasteReasonFilter, setWasteReasonFilter] = useState("전체");
  const [wasteStartDate, setWasteStartDate] = useState(
    () => ledgerPeriodRanges["월"].start,
  );
  const [wasteEndDate, setWasteEndDate] = useState(
    () => ledgerPeriodRanges["월"].end,
  );
  const [wastePage, setWastePage] = useState(1);
  const [termsTab, setTermsTab] = useState("terms");
  const [savedDiagnosisIds, setSavedDiagnosisIds] = useState([]);
  const [ledgerEntries, setLedgerEntries] = useState(() =>
    shouldUseMockDataset ? initialDataset.ledgerEntries || [] : [],
  );
  const [uploadedFile, setUploadedFile] = useState(null);
  const [parsedSalesData, setParsedSalesData] = useState([]);
  const [selectedLedgerId, setSelectedLedgerId] = useState(
    shouldUseMockDataset ? "LED-001" : null,
  );
  const [ledgerTab, setLedgerTab] = useState("매출");
  const [ledgerViewMode, setLedgerViewMode] = useState("월");
  const [ledgerPeriod, setLedgerPeriod] = useState(() => ({
    ...ledgerPeriodRanges["월"],
  }));
  const [selectedPlanHistoryId, setSelectedPlanHistoryId] = useState(
    shouldUseMockDataset ? "PLAN-001" : "",
  );
  const [selectedPerformanceResultId, setSelectedPerformanceResultId] =
    useState(shouldUseMockDataset ? "TRK-001" : "");
  const [currentPerformanceJob, setCurrentPerformanceJob] = useState(() =>
    readJsonStorage("restore-current-performance-job", null),
  );
  const [toastMessage, setToastMessage] = useState("");
  const [confirmDialog, setConfirmDialog] = useState(null);

  const activeBusiness =
    businesses.find((item) => sameBusinessId(item.id, selectedBusinessId)) ||
    businesses[0] ||
    (shouldUseMockDataset ? business : UNREGISTERED_BUSINESS);
  const activeBusinessData = shouldUseMockDataset
    ? getOwnerWorkspaceDataset(activeBusiness?.id)
    : EMPTY_OWNER_WORKSPACE_DATASET;
  const activeDiagnosisSummary = activeBusinessData.diagnosisSummary || null;
  const activeDiagnosisHistory = activeBusinessData.diagnosisHistory || [];

  useEffect(() => {
    removeStorage("restore-pos-ledger-entry");
  }, []);

  useUserRouteSync({
    allowLegacyPlan: shouldUseMockDataset,
    location,
    navigate,
    page,
    setLedgerTab,
    setOpenMenu,
    setPage,
  });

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

  const resetBusinessScopedState = useCallback(() => {
    setProducts([]);
    setWasteHistory([]);
    setLedgerEntries([]);
    setUploadedFile(null);
    setProductCategories([]);
    setProductIngredients([]);
    setExpenseCategories([]);
    setWasteReasons([]);
    setNotifications([]);
    setUnreadNotificationCount(0);
    setSelectedProductId(null);
    setSelectedLedgerId(null);
    setSelectedHistoryDiagnosis(null);
    setSelectedPlanHistoryId("");
    setCurrentDiagnosisJob(null);
    setDiagnosisReady(false);
    setDiagnosisRequested(false);
    setTasksGenerated(false);
    setSavedPlan(false);
    setPlanConfig(EMPTY_PLAN_CONFIG);
    setGeneratedPlanConfig(null);
    setSelectedTaskIds([]);
    setCompletedTaskIds([]);
    setChecklistCompletionMap({});
    setAssignments({});
    setSavedDiagnosisIds([]);
    setProductPage(1);
    setWastePage(1);
  }, []);

  const refreshNotifications = useCallback(async () => {
    if (!shouldUseNotificationApi) return [];

    const summary = await fetchNotificationSummary(notificationApi);
    setNotifications(summary.notifications);
    setUnreadNotificationCount(summary.unreadCount);
    return summary.notifications;
  }, [shouldUseNotificationApi]);

  const refreshBusinesses = useCallback(
    async (preferredBusinessId, options = {}) => {
      if (!shouldUseBusinessApi) return [];

      const nextBusinesses = await businessApi.list();
      const nextSelected = resolveBusinessSelection(
        nextBusinesses,
        preferredBusinessId || readStorage("restore-business-id"),
      );

      if (
        options.resetScopedState ||
        !sameBusinessId(selectedBusinessId, nextSelected)
      ) {
        clearBusinessScopedWorkflowStorage();
        resetBusinessScopedState();
      }

      setBusinesses(markCurrentBusiness(nextBusinesses, nextSelected));
      if (nextSelected) {
        storeSelectedBusinessId(nextSelected);
      } else {
        removeStorage("restore-business-id");
      }
      setSelectedBusinessId(nextSelected);
      await auth.refreshMember?.().catch(() => null);
      await refreshNotifications().catch(() => null);
      return nextBusinesses;
    },
    [
      auth,
      refreshNotifications,
      resetBusinessScopedState,
      selectedBusinessId,
      shouldUseBusinessApi,
    ],
  );

  useEffect(() => {
    if (!shouldUseBusinessApi) {
      return undefined;
    }

    let active = true;
    businessApi
      .list()
      .then((nextBusinesses) => {
        if (!active) return;
        resetBusinessScopedState();
        const nextSelected = resolveBusinessSelection(
          nextBusinesses,
          readStorage("restore-business-id"),
        );
        setBusinesses(markCurrentBusiness(nextBusinesses, nextSelected));
        if (nextSelected) {
          storeSelectedBusinessId(nextSelected);
        } else {
          removeStorage("restore-business-id");
        }
        setSelectedBusinessId(nextSelected);
      })
      .catch((error) => {
        if (active) {
          console.warn("Failed to load businesses.", error);
          setBusinesses([]);
          setSelectedBusinessId("");
          removeStorage("restore-business-id");
          resetBusinessScopedState();
        }
      });

    return () => {
      active = false;
    };
  }, [auth.member?.memberId, resetBusinessScopedState, shouldUseBusinessApi]);

  useEffect(() => {
    const openCurrentPageHelp = (event) => {
      const anchor = event.detail?.anchor;
      if (anchor && typeof window !== "undefined") {
        const panelWidth = 390;
        const margin = 16;
        const nextLeft = Math.max(
          margin,
          Math.min(anchor.left, window.innerWidth - panelWidth - margin),
        );
        const nextTop = Math.max(92, anchor.bottom + 10);
        setHelpPanelPosition({ top: nextTop, left: nextLeft });
      }
      setHelpPopupOpen((prev) => !prev);
      setNotificationOpen(false);
      setBusinessSwitcherOpen(false);
      setProfileMenuOpen(false);
    };
    window.addEventListener("restore:toggle-page-help", openCurrentPageHelp);
    return () =>
      window.removeEventListener(
        "restore:toggle-page-help",
        openCurrentPageHelp,
      );
  }, []);

  const activeDiagnosis = buildDiagnosisDetailView({
    activeDiagnosisSummary,
    selectedHistoryDiagnosis,
  });

  const activeRecommendedTasks =
    activeBusinessData.recommendedTasks ||
    (shouldUseMockDataset ? recommendedTasksSeed : []);
  const activePlanHistory =
    activeBusinessData.planHistory || (shouldUseMockDataset ? planHistory : []);
  const activePlanOverview = activeBusinessData.planOverview || {
    title: shouldUseMockDataset
      ? "매출 회복 집중 실행 계획"
      : "아직 생성된 실행 계획이 없습니다.",
    goal: shouldUseMockDataset
      ? "진단에서 확인한 손실·지출 기준을 4주 동안 정리합니다."
      : "AI 진단 후 실행 계획이 표시됩니다.",
  };
  const activeClosedDays =
    activeBusinessData.closedDays || activeBusiness?.closedDays || [];
  const activeDashboardWeeklyTasks = savedPlan
    ? activeBusinessData.dashboardWeeklyTasks ||
      activeRecommendedTasks.map((task) => ({
        id: task.id,
        title: task.title,
        priority: task.priority,
        source: "AI 진단",
        period: task.period,
        checkpoint: task.expected,
        checklist: task.checklist,
        checklistProgress: task.checklistProgress,
        status: task.status,
      }))
    : [];
  const selectedPlanHistory =
    activePlanHistory.find((item) => item.id === selectedPlanHistoryId) ||
    activePlanHistory[0] ||
    (shouldUseMockDataset ? planHistory[0] : null);
  const {
    assignedTasks,
    assignmentTaskGroup,
    availableTasksForSelectedWeek,
    currentPlanComplete,
    currentPlanProgress,
    currentPlanResult,
    currentWeekTaskForSummary,
    getChecklistItemKey,
    getChecklistItemsByOpenDays,
    getTaskChecklistProgress,
    remainingThisWeekTodos,
    selectedPlanResult,
    selectedTasks,
    unassignedTasks,
  } = usePlanChecklistState({
    activeBusinessData,
    activeClosedDays,
    activeRecommendedTasks,
    assignmentModal,
    assignments,
    checklistCompletionMap,
    planConfig,
    savedPlan,
    selectedPlanHistory,
    selectedTaskIds,
  });
  const dashboardSummaryData = {
    ...(activeBusinessData.dashboardSummary || {}),
    remainingTasks: {
      label: "이번 주 남은 할 일",
      value: `${remainingThisWeekTodos}개`,
      change: savedPlan
        ? `${currentWeekTaskForSummary?.period || "현재 주차"} 체크리스트 기준`
        : "계획 생성 후 표시",
      tone: "none",
    },
  };

  const {
    activeBusinessPerformance,
    activeMarketBenchmark,
    activeMarketGroup,
    marketAnalysisPeriodLabel,
    marketComparisonInsights,
    marketComparisonRows,
    marketComparisonSummary,
    marketCurrentPeriodOption,
    marketDayComparison,
    marketInternalMetrics,
    marketLatestQuarterLabel,
    marketPeriodMonths,
    marketSelectedPeriodOption,
    marketStoreStats,
    marketSummaryCards,
    marketTimeOpportunity,
  } = useMarketAnalysisData({ activeBusiness, marketLastQuery, marketPeriod });

  const {
    filteredLedgerTransactions,
    latestExpenseTransactions,
    latestLossTransactions,
    latestSalesTransactions,
    ledgerPeriodTotals,
    ledgerTransactions,
    periodLedgerTransactions,
  } = useLedgerSummaryData({
    ledgerEntries,
    wasteHistory,
    ledgerPeriod,
    ledgerTab,
  });

  const filteredProducts = products.filter((product) => {
    const keywordMatch =
      !productKeyword ||
      product.name.toLowerCase().includes(productKeyword.toLowerCase());
    const categoryMatch =
      productCategoryFilter === "전체" ||
      product.category === productCategoryFilter;
    const statusMatch =
      productStatusFilter === "전체" || product.status === productStatusFilter;
    return keywordMatch && categoryMatch && statusMatch;
  });

  const filteredWasteHistory = wasteHistory.filter((waste) => {
    const keywordMatch =
      !wasteKeyword ||
      waste.item.toLowerCase().includes(wasteKeyword.toLowerCase());
    const reasonMatch =
      wasteReasonFilter === "전체" || waste.reason === wasteReasonFilter;
    const dateMatch =
      (!wasteStartDate || waste.date >= wasteStartDate) &&
      (!wasteEndDate || waste.date <= wasteEndDate);
    return keywordMatch && reasonMatch && dateMatch;
  });

  const navItems = ownerWorkspaceNavItems;

  const closeTransientUi = () => {
    setBusinessSwitcherOpen(false);
    setNotificationOpen(false);
    setProfileMenuOpen(false);
    setChatPopupOpen(false);
    setNoticePopupOpen(false);
    setHelpPopupOpen(false);
    setSidebarHoverOpen(false);
  };

  const go = (next, options = {}) => {
    const nextPage =
      !shouldUseMockDataset &&
      (next === "plan-assign" || next === "plan-preview")
        ? "plan-detail"
        : next;
    setPage(nextPage);
    navigate(getAppPathForPage(nextPage), options);
    closeTransientUi();
  };

  const goLedger = (next, tab, options = {}) => {
    setLedgerTab(tab);
    go(next, options);
  };
  const goFactor = (next, ledgerTabValue, params) => {
    setLedgerTab(ledgerTabValue);
    setPageParams(params);
    setPage(next);
    setBusinessSwitcherOpen(false);
    setNotificationOpen(false);
    setProfileMenuOpen(false);
    setChatPopupOpen(false);
    setNoticePopupOpen(false);
    setHelpPopupOpen(false);
    setSidebarHoverOpen(false);
  };

  const showMessage = useCallback((message) => setToastMessage(message), []);
  const requestConfirm = ({
    title = "확인이 필요합니다.",
    message,
    confirmLabel = "확인",
    cancelLabel = "취소",
    tone = "danger",
    onConfirm,
  }) =>
    setConfirmDialog({
      title,
      message,
      confirmLabel,
      cancelLabel,
      tone,
      onConfirm,
    });

  useEffect(() => {
    if (!shouldUseNotificationApi) return undefined;

    let cancelled = false;
    fetchNotificationSummary(notificationApi)
      .then((summary) => {
        if (cancelled) return;
        setNotifications(summary.notifications);
        setUnreadNotificationCount(summary.unreadCount);
      })
      .catch((error) => {
        console.warn("[re:store] failed to load notifications", error);
        if (!cancelled) {
          setNotifications([]);
          setUnreadNotificationCount(0);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [auth.member?.memberId, shouldUseNotificationApi]);

  useEffect(() => {
    if (!shouldUseNotificationApi) return undefined;

    const handleForegroundPushMessage = () => {
      void refreshNotifications().catch((error) => {
        console.warn("[re:store] failed to refresh notifications", error);
      });
    };
    window.addEventListener(
      FOREGROUND_PUSH_MESSAGE_EVENT,
      handleForegroundPushMessage,
    );
    return () => {
      window.removeEventListener(
        FOREGROUND_PUSH_MESSAGE_EVENT,
        handleForegroundPushMessage,
      );
    };
  }, [refreshNotifications, shouldUseNotificationApi]);

  const goSalesInput = () => {
    go("sales-input");
  };

  const goPosUpload = () => {
    setUploadedFile(null);
    goLedger("ledger-sales", "매출");
  };

  const verifyBusinessRegistration = async () => {
    const normalized = normalizeRegistrationNumber(
      newBusinessForm.registrationNumber,
    );
    if (normalized.length !== 10) {
      setBusinessVerification({ status: "error", result: null });
      showMessage("사업자등록번호 10자리를 확인하세요.");
      return;
    }
    if (!newBusinessForm.openingDate) {
      setBusinessVerification({ status: "error", result: null });
      showMessage("개업일을 입력하세요.");
      return;
    }
    let verificationResult = {
      active: true,
      businessStatus: "확인 완료",
      checkedAt: "",
      closingDate: "-",
      matched: true,
      taxType: "-",
      valid: true,
    };

    if (!shouldUseMockDataset && !canUseBusinessApi()) {
      setBusinessVerification({ status: "error", result: null });
      showMessage(
        "사업자 상태 확인에 실패했습니다. 잠시 후 다시 시도해 주세요.",
      );
      return;
    }

    if (canUseBusinessApi()) {
      try {
        verificationResult = await businessApi.verifyRegistration({
          ...newBusinessForm,
          registrationNumber: normalized,
        });
        if (!verificationResult.valid) {
          setBusinessVerification({ status: "error", result: null });
          showMessage(
            verificationResult.matched
              ? "국세청 사업자 상태가 유효하지 않습니다."
              : "사업자등록번호 상태를 확인할 수 없습니다.",
          );
          return;
        }
      } catch {
        setBusinessVerification({ status: "error", result: null });
        showMessage("국세청 사업자 확인에 실패했습니다.");
        return;
      }
    }

    setNewBusinessForm((prev) => ({ ...prev, registrationNumber: normalized }));
    setBusinessVerification({
      status: "verified",
      result: verificationResult,
    });
  };

  const refreshMarketAnalysis = () => {
    setMarketLoading(true);
    window.setTimeout(() => {
      setMarketLastQuery({ period: marketPeriod });
      setMarketLoading(false);
      showMessage(`${marketPeriod} 기준으로 상권 데이터를 다시 불러왔습니다.`);
    }, 450);
  };

  const logout = () => {
    auth.logout().finally(() => {
      clearAuthSession();
      window.location.href = "/";
    });
  };

  const toggleLimitedDashboardSelection = (
    setter,
    key,
    maxCount,
    sectionLabel,
  ) => {
    setter((prev) => {
      if (prev.includes(key)) return prev.filter((item) => item !== key);
      if (prev.length >= maxCount) {
        showMessage(
          `${sectionLabel}은 최대 ${maxCount}개까지 설정할 수 있습니다.`,
        );
        return prev;
      }
      return [...prev, key];
    });
  };

  const markNotificationRead = (notification) => {
    setNotifications((prev) =>
      prev.map((item) =>
        item.id === notification.id ? { ...item, read: true } : item,
      ),
    );
    setUnreadNotificationCount((prev) =>
      getUnreadCountAfterMarkRead(prev, notification),
    );

    if (shouldUseNotificationApi && notification.id) {
      void notificationApi.markRead(notification.id).catch((error) => {
        console.warn("[re:store] failed to mark notification as read", error);
        void refreshNotifications().catch(() => null);
      });
    }
  };

  const markAllNotificationsRead = () => {
    if (shouldUseNotificationApi) {
      if (unreadNotificationCount === 0) return;

      setNotifications(markAllNotificationsReadLocally);
      setUnreadNotificationCount(0);
      void notificationApi.markAllRead().catch((error) => {
        console.warn(
          "[re:store] failed to mark all notifications as read",
          error,
        );
        void refreshNotifications().catch(() => null);
      });
      return;
    }

    const unreadNotifications = notifications.filter((item) => !item.read);
    if (unreadNotifications.length === 0) return;

    setNotifications(markAllNotificationsReadLocally);
    setUnreadNotificationCount(0);
  };

  const openNotification = (notification) => {
    markNotificationRead(notification);
    setNotificationOpen(false);
    const destination = getNotificationDestination(notification);
    if (destination.type === "path") {
      navigate(destination.path);
      closeTransientUi();
      return;
    }
    go(destination.page);
  };

  const setLedgerMode = (mode) => {
    setLedgerViewMode(mode);
    setLedgerPeriod(ledgerPeriodRanges[mode]);
  };

  const applyBusinessDataset = (businessId) => {
    if (!shouldUseMockDataset) {
      resetBusinessScopedState();
      return;
    }

    const dataset = getOwnerWorkspaceDataset(businessId);
    const workflow = dataset.workflow || {};
    const nextPlanConfig = dataset.planConfig || {
      format: "4주 실행 체크리스트형",
      periodStart: ledgerPeriodRanges["월"].start,
      periodEnd: ledgerPeriodRanges["월"].end,
      direction: "비용 및 손실 확인형",
    };
    const nextTasks = dataset.recommendedTasks || recommendedTasksSeed;
    setProducts(dataset.products || productsSeed);
    setWasteHistory(dataset.wasteHistory || wasteHistorySeed);
    setLedgerEntries(dataset.ledgerEntries || []);
    setUploadedFile(null);
    setProductCategories(dataset.productCategories || defaultProductCategories);
    setProductIngredients(
      dataset.productIngredients || defaultProductIngredients,
    );
    setExpenseCategories(dataset.expenseCategories || defaultExpenseCategories);
    setWasteReasons(dataset.wasteReasons || defaultWasteReasons);
    const nextNotifications = dataset.notifications || notificationSeed;
    if (!shouldUseNotificationApi) {
      setNotifications(nextNotifications);
      setUnreadNotificationCount(countUnreadNotifications(nextNotifications));
    }
    setSelectedProductId(dataset.products?.[0]?.id || null);
    setSelectedLedgerId(dataset.ledgerEntries?.[0]?.id || null);
    setSelectedHistoryDiagnosis(null);
    setSelectedPlanHistoryId(dataset.planHistory?.[0]?.id || "PLAN-001");
    setDiagnosisReady(Boolean(workflow.diagnosisReady));
    setDiagnosisRequested(Boolean(workflow.diagnosisRequested));
    setTasksGenerated(Boolean(workflow.tasksGenerated));
    setSavedPlan(Boolean(workflow.savedPlan));
    setPlanConfig(nextPlanConfig);
    setGeneratedPlanConfig(
      workflow.tasksGenerated || workflow.savedPlan
        ? { ...nextPlanConfig }
        : null,
    );
    setSelectedTaskIds(
      workflow.selectedTaskIds ||
        (workflow.savedPlan ? nextTasks.map((task) => task.id) : []),
    );
    setCompletedTaskIds(workflow.completedTaskIds || []);
    setChecklistCompletionMap({});
    setAssignments({});
    setSavedDiagnosisIds(
      workflow.diagnosisRequested
        ? [dataset.diagnosisSummary?.id].filter(Boolean)
        : [],
    );
    setProductPage(1);
    setWastePage(1);
  };

  const selectBusiness = (businessId) => {
    const next = businesses.find((item) => sameBusinessId(item.id, businessId));
    if (!next) return;
    setSelectedBusinessId(next.id);
    storeSelectedBusinessId(next.id);
    setBusinesses((prev) => markCurrentBusiness(prev, next.id));
    if (shouldUseMockDataset) {
      applyBusinessDataset(next.id);
    } else {
      clearBusinessScopedWorkflowStorage();
      resetBusinessScopedState();
    }
    setBusinessSwitcherOpen(false);
    showMessage(`${next.name} 데이터로 전환했습니다.`);
  };

  const switchOwnerAccount = (ownerId) => {
    if (!shouldUseMockDataset) return;

    const nextOwner = ownerAccountsSeed.find((item) => item.id === ownerId);
    if (!nextOwner) return;
    const nextBusinesses = businessListSeed.filter((item) =>
      nextOwner.businessIds.includes(item.id),
    );
    const nextBusinessId =
      nextOwner.defaultBusinessId || nextBusinesses[0]?.id || "BIZ-001";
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
    showMessage(
      "진단 결과가 저장되었습니다. 진단 이력 조회에서 확인할 수 있습니다.",
    );
  };

  const toggleTask = (taskId) => {
    setSelectedTaskIds((prev) =>
      prev.includes(taskId)
        ? prev.filter((id) => id !== taskId)
        : [...prev, taskId],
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
    showMessage(
      `${activeBusiness.name} 실행 계획 후보가 생성되었습니다. 실제 수행할 항목만 선택해 주세요.`,
    );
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
      activeRecommendedTasks,
    );
    const allowedIds = new Set(group.tasks.map((task) => task.id));
    const firstAvailable = selectedTasks.find(
      (task) => allowedIds.has(task.id) && !assignments[task.id],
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
      prev.includes(taskId)
        ? prev.filter((id) => id !== taskId)
        : [...prev, taskId],
    );
  };

  const toggleChecklistItem = (taskId, checklistItemId) => {
    const sourceTask =
      activeRecommendedTasks.find((task) => task.id === taskId) ||
      selectedTasks.find((task) => task.id === taskId);
    const sourceItem = sourceTask?.checklist?.find(
      (item) => item.id === checklistItemId,
    );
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
    Accordion,
    AdminSimpleTable,
    AdminToolbar,
    CategoryManager,
    Chip,
    DashboardOptionGroup,
    DiagnosisHistoryCards,
    FooterActions,
    HistoryList,
    InfoTable,
    LedgerActionTable,
    LedgerPreviewColumn,
    MetricGrid,
    MiniStat,
    Pagination,
    PlanHistoryList,
    PlanStepper,
    PlanWeekAccordions,
    ProductEditor,
    ReasonManager,
    Screen,
    SidebarGroup,
    SidebarSectionLabel,
    SidebarSubItem,
    StepCards,
    TaskList,
    WasteEditor,
    WeekAssignmentAccordions,
    WeekSelectionWarnings,
    WeekTaskAccordions,
    account: viewAccount,
    accountProfile,
    activeBusiness,
    activeBusinessData,
    activeClosedDays,
    activeBusinessPerformance,
    activeDiagnosis,
    activeMarketBenchmark,
    activeMarketGroup,
    adminBusinessesSeed,
    adminLoggedIn,
    adminMembersSeed,
    assignedTasks,
    assignmentModal,
    assignmentTaskGroup,
    assignments,
    availableTasksForSelectedWeek,
    benefits,
    benefitsSeed: shouldUseMockDataset ? benefitsSeed : [],
    business: activeBusiness,
    businessListSeed: shouldUseMockDataset ? businessListSeed : [],
    businessSwitcherOpen,
    businessVerification,
    businesses,
    categoryModalOpen,
    chatPopupOpen,
    closeAssignmentModal,
    completedTaskIds,
    confirmAssignment,
    consumeRequestedPage,
    currentDiagnosisJob,
    currentPerformanceJob,
    dashboardCustomizeOpen,
    dashboardMainOptionLabels,
    dashboardQuickLinkOptions,
    dashboardQuickLinks,
    dashboardSummaryCards,
    dashboardSummaryData,
    dashboardSummaryOptionLabels,
    dashboardWeeklyTasks: activeDashboardWeeklyTasks,
    dashboardWidgets,
    diagnosisConcern,
    diagnosisCustomPeriod,
    diagnosisHistory: activeDiagnosisHistory,
    diagnosisPeriod,
    diagnosisPurpose,
    diagnosisReady,
    diagnosisRequested,
    diagnosisSummary: activeDiagnosisSummary,
    filteredLedgerTransactions,
    filteredProducts,
    filteredWasteHistory,
    formatKoreanCurrency,
    frontendApiContract,
    generatePlanTasks,
    generatedPlanConfig,
    getPlanGroups,
    getRecommendedTaskGroups,
    getTaskGroupForDate,
    getWeeklyCheckMetric,
    getWeeklyCompletionCriteria,
    getChecklistItemsByOpenDays,
    getTaskChecklistProgress,
    go,
    goLedger,
    goFactor,
    goPosUpload,
    goSalesInput,
    includeMarketData,
    isActiveNav,
    latestExpenseTransactions,
    latestLossTransactions,
    latestSalesTransactions,
    ledgerEntries,
    ledgerPeriod,
    ledgerPeriodTotals,
    ledgerTab,
    ledgerTransactions,
    ledgerViewMode,
    logout,
    marketComparisonInsights,
    marketComparisonRows,
    marketComparisonSummary,
    marketDayComparison,
    marketFavorite,
    marketInternalMetrics,
    marketLastQuery,
    marketLoading,
    marketPeriod,
    marketPeriodMonths,
    marketQuarterOptions,
    marketSelectedPeriodOption,
    marketCurrentPeriodOption,
    marketAnalysisPeriodLabel,
    marketLatestQuarterLabel,
    marketStoreStats,
    marketSummaryCards,
    marketTab,
    marketTimeOpportunity,
    lossCategories: wasteReasons,
    markAllNotificationsRead,
    navItems,
    newBusinessForm,
    noticePopupOpen,
    notices,
    noticesSeed: shouldUseMockDataset ? noticesSeed : [],
    notificationOpen,
    notificationSeed: shouldUseMockDataset ? notificationSeed : [],
    notifications,
    openAccordion,
    openAssignmentModal,
    openMenu,
    openNotification,
    ownerAccountsSeed: shouldUseMockDataset ? ownerAccountsSeed : [],
    page,
    pageParams,
    periodLedgerTransactions,
    planConfig,
    planHistory: activePlanHistory,
    publicApiCatalog,
    planOverview: activePlanOverview,
    expenseCategories,
    setExpenseCategories,
    productCategories,
    productCategoryFilter,
    productIngredients,
    productKeyword,
    productModal,
    productPage,
    productStatusFilter,
    products,
    productsSeed: shouldUseMockDataset ? productsSeed : [],
    profileMenuOpen,
    recommendedTasksSeed: activeRecommendedTasks,
    refreshBusinesses,
    refreshMarketAnalysis,
    removeAssignment,
    requestConfirm,
    resetPlanGeneration,
    saveDiagnosisResult,
    savedDiagnosisIds,
    savedPlan,
    selectBusiness,
    switchOwnerAccount,
    selectedOwnerId,
    currentPlanComplete,
    currentPlanProgress,
    currentPlanResult,
    selectedAdminBusiness,
    selectedAdminMember,
    selectedBusinessId,
    selectedDiagnosisDetail,
    selectedHistoryDiagnosis,
    selectedLedgerId,
    selectedPerformanceResultId,
    selectedPlanHistory,
    selectedPlanHistoryId,
    selectedPlanResult,
    selectedProductId,
    selectedTaskIds,
    selectedTasks,
    setAccount,
    setAdminLoggedIn,
    setAssignmentModal,
    setAssignments,
    setBenefits,
    setBusinessSwitcherOpen,
    setBusinessVerification,
    setBusinesses,
    setCategoryModalOpen,
    setChatPopupOpen,
    setCompletedTaskIds,
    setCurrentDiagnosisJob,
    setDashboardCustomizeOpen,
    setDashboardQuickLinks,
    setDashboardSummaryCards,
    setDashboardWidgets,
    setDiagnosisConcern,
    setDiagnosisCustomPeriod,
    setDiagnosisPeriod,
    setDiagnosisPurpose,
    setDiagnosisReady,
    setDiagnosisRequested,
    setGeneratedPlanConfig,
    setIncludeMarketData,
    setIngredientModalOpen,
    setLedgerEntries,
    setLedgerMode,
    setLedgerPeriod,
    setLedgerTab,
    setLedgerViewMode,
    setLossCategories: setWasteReasons,
    setMarketFavorite,
    setMarketLastQuery,
    setMarketLoading,
    setMarketPeriod,
    setMarketTab,
    setNewBusinessForm,
    setNoticePopupOpen,
    setNotices,
    setNotificationOpen,
    setOpenAccordion,
    setOpenMenu,
    setPage,
    setPageParams,
    setPlanConfig,
    setProductCategories,
    setProductCategoryFilter,
    setProductIngredients,
    setProductKeyword,
    setProductModal,
    setProductPage,
    setProductStatusFilter,
    setProducts,
    setProfileMenuOpen,
    setSavedDiagnosisIds,
    setSavedPlan,
    setSelectedOwnerId,
    setSelectedAdminBusiness,
    setSelectedAdminMember,
    setSelectedBusinessId,
    setSelectedDiagnosisDetail,
    setCurrentPerformanceJob,
    setSelectedHistoryDiagnosis,
    setSelectedLedgerId,
    setSelectedPerformanceResultId,
    setSelectedPlanHistoryId,
    setSelectedProductId,
    setSelectedTaskIds,
    setSidebarOpen,
    setTargetMarginRate,
    setTasksGenerated,
    setTermsTab,
    setWasteEndDate,
    setWasteHistory,
    setWasteKeyword,
    setWasteModal,
    setWastePage,
    setWasteReasonFilter,
    setWasteReasonModalOpen,
    setWasteReasons,
    setWasteStartDate,
    showMessage,
    shouldUseMockDataset,
    sidebarOpen,
    signedPercent,
    signedPoint,
    targetMarginRate,
    tasksGenerated,
    termsTab,
    toggleComplete,
    toggleChecklistItem,
    toggleLimitedDashboardSelection,
    toggleTask,
    uploadedFile,
    setUploadedFile,
    parsedSalesData,
    setParsedSalesData,
    unassignedTasks,
    unreadNotificationCount,
    verifyBusinessRegistration,
    wasteEndDate,
    wasteHistory,
    wasteHistorySeed: shouldUseMockDataset ? wasteHistorySeed : [],
    wasteKeyword,
    wasteModal,
    wastePage,
    wasteReasonFilter,
    wasteReasonModalOpen,
    wasteReasons,
    wasteStartDate,
  };

  const openSidebarPreview = () => {
    if (sidebarOpen) return;
    if (sidebarHoverCloseTimer.current)
      window.clearTimeout(sidebarHoverCloseTimer.current);
    setSidebarHoverOpen(true);
  };

  const closeSidebarPreview = () => {
    if (sidebarOpen) return;
    if (sidebarHoverCloseTimer.current)
      window.clearTimeout(sidebarHoverCloseTimer.current);
    sidebarHoverCloseTimer.current = window.setTimeout(
      () => setSidebarHoverOpen(false),
      140,
    );
  };

  const layoutContext = {
    account: viewAccount,
    business: activeBusiness,
    businesses,
    businessSwitcherOpen,
    closeSidebarPreview,
    currentPlanResult,
    diagnosisRequested,
    go,
    goLedger,
    helpPanelPosition,
    helpPopupOpen,
    logout,
    markAllNotificationsRead,
    notificationOpen,
    notifications,
    notices,
    openMenu,
    openNotification,
    openSidebarPreview,
    ownerAccountsSeed: shouldUseMockDataset ? ownerAccountsSeed : [],
    page,
    profileMenuOpen,
    savedPlan,
    selectBusiness,
    selectedBusinessId,
    selectedOwnerId,
    setBusinessSwitcherOpen,
    setHelpPopupOpen,
    setNotificationOpen,
    setOpenMenu,
    setProfileMenuOpen,
    setSidebarOpen,
    sidebarHoverOpen,
    sidebarOpen,
    showAccountSwitcher: shouldUseMockDataset,
    switchOwnerAccount,
    unreadNotificationCount,
  };

  const modalContext = {
    assignmentModal,
    assignmentTaskGroup,
    availableTasksForSelectedWeek,
    categoryModalOpen,
    closeAssignmentModal,
    confirmAssignment,
    confirmDialog,
    activeBusiness,
    ingredientModalOpen,
    productCategories,
    productIngredients,
    productModal,
    products,
    setAssignmentModal,
    setCategoryModalOpen,
    setConfirmDialog,
    setIngredientModalOpen,
    setProductCategories,
    setProductIngredients,
    setProductModal,
    setProducts,
    setWasteHistory,
    setWasteModal,
    setWasteReasonModalOpen,
    setWasteReasons,
    showMessage,
    targetMarginRate,
    toastMessage,
    wasteHistory,
    wasteModal,
    wasteReasonModalOpen,
    wasteReasons,
  };

  return (
    <UserLayoutShell
      layout={layoutContext}
      modals={modalContext}
      navItems={navItems}
      screenContext={screenContext}
    />
  );
}
