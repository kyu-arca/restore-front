import { useState } from "react";
import { createPortal } from "react-dom";
import clsx from "clsx";
import { AppIcon } from "../../atoms";
import "../../styles/user/screens/dashboard-weekly-routine.css";
import {
  dashboardMainSlotWeights,
  dashboardSummaryIconMap,
  formatDashboardDiagnosisStatus,
  formatDashboardTrackingStatus,
} from "./dashboardUiData";
import {
  getChecklistEditPolicy,
  getCurrentWeekChecklistEditPolicy,
} from "../actionPlan/actionPlanHelpers";

function DashboardModalPortal({ children }) {
  if (typeof document === "undefined") return children;

  const modalRoot = document.getElementById("owner-modal-root");
  return modalRoot ? createPortal(children, modalRoot) : children;
}

const diagnosisPurposeLabels = {
  GENERAL: "전체",
  SALES: "매출",
  PROFIT: "이익",
  COST: "비용",
  LOSS: "손실",
};

function formatDashboardWon(value) {
  if (value === undefined || value === null || value === "") return "-";

  if (typeof value === "string") {
    const normalized = value.trim();
    const numericText = normalized.replaceAll(",", "");
    if (/^-?\d+(?:\.\d+)?$/.test(numericText)) {
      const amount = Number(numericText);
      return Number.isFinite(amount) ? `${amount.toLocaleString()}원` : "-";
    }
    return normalized;
  }

  const amount = Number(value);
  return Number.isFinite(amount) ? `${amount.toLocaleString()}원` : "-";
}

function formatDashboardPlanDate(value) {
  const matched = String(value || "").match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!matched) return "";
  return `${matched[1]}.${matched[2]}.${matched[3]}`;
}

function formatDashboardPlanPeriod(startDate, endDate) {
  const start = formatDashboardPlanDate(startDate);
  const end = formatDashboardPlanDate(endDate);
  if (start && end) return `${start} ~ ${end}`;
  if (start) return `${start}부터`;
  if (end) return `${end}까지`;
  return "기간 정보 없음";
}

function resolveDashboardTaskWeekNo(task) {
  const direct = Number(task?.weekNo);
  if (Number.isFinite(direct) && direct > 0) return direct;
  const matched = String(task?.period || "").match(/\d+/);
  return matched ? Number(matched[0]) : 1;
}


function normalizeDashboardRoutineTexts(...sources) {
  const result = [];

  sources.flat().forEach((source) => {
    const routines =
      source?.dailyRoutines || source?.routines || source?.daily_routines || [];

    (Array.isArray(routines) ? routines : []).forEach((routine) => {
      const value =
        typeof routine === "string"
          ? routine
          : routine?.title ||
            routine?.routineTitle ||
            routine?.routine_title ||
            routine?.content ||
            routine?.routineContent ||
            routine?.routine_content ||
            "";
      const normalized = String(value || "").trim();
      if (normalized && !result.includes(normalized)) result.push(normalized);
    });
  });

  return result;
}

function formatDiagnosisPurpose(purpose) {
  if (Array.isArray(purpose)) {
    return (
      purpose
        .map((item) => diagnosisPurposeLabels[item] || item)
        .filter(Boolean)
        .join(", ") || "전체"
    );
  }
  if (typeof purpose === "string" && purpose.trim()) {
    return diagnosisPurposeLabels[purpose] || purpose;
  }
  return "전체";
}

export default function DashboardScreen({ ctx }) {
  const {
    DashboardOptionGroup,
    Screen,
    activeDiagnosis,
    currentPlanResult,
    dashboardCustomizeOpen,
    dashboardApiData = {},
    dashboardApiStatus = "idle",
    dashboardMainOptionLabels,
    dashboardSummaryCards = [],
    dashboardSummaryData = {},
    dashboardSummaryOptionLabels,
    dashboardWidgets = [],
    dashboardWeeklyTasks = [],
    diagnosisRequested,
    getChecklistItemsByOpenDays,
    getTaskChecklistProgress,
    go,
    goLedger,
    page,
    planConfig,
    savedPlan,
    selectedTasks = [],
    setDashboardCustomizeOpen,
    saveDashboardPreferences,
    setSelectedHistoryDiagnosis,
    setSelectedPerformanceResultId,
    setSelectedPlanHistoryId,
    showMessage,
    toggleChecklistItem,
    toggleDashboardApiChecklistItem,
  } = ctx;

  const [dashboardDetailModal, setDashboardDetailModal] = useState(null);
  const [savingPreferences, setSavingPreferences] = useState(false);
  const [draftSummaryCards, setDraftSummaryCards] = useState(() => [
    ...dashboardSummaryCards,
  ]);
  const [draftWidgets, setDraftWidgets] = useState(() => [...dashboardWidgets]);

  const getDashboardMainSlotWeight = (key) =>
    dashboardMainSlotWeights[key] || 1;
  const getDashboardMainUsedSlots = (items = draftWidgets) =>
    items.reduce((sum, key) => sum + getDashboardMainSlotWeight(key), 0);
  const dashboardMainUsedSlots = getDashboardMainUsedSlots();
  const toggleDashboardMainWidget = (key) => {
    setDraftWidgets((prev) => {
      if (prev.includes(key)) return prev.filter((item) => item !== key);

      const nextSlotCount =
        getDashboardMainUsedSlots(prev) + getDashboardMainSlotWeight(key);
      if (nextSlotCount > 4) {
        showMessage?.(
          "메인 카드는 총 4칸까지 배치할 수 있습니다. 2칸 카드는 선택 개수도 2개로 계산됩니다.",
        );
        return prev;
      }

      return [...prev, key];
    });
  };

  const openDashboardCustomizer = () => {
    setDraftSummaryCards([...dashboardSummaryCards]);
    setDraftWidgets([...dashboardWidgets]);
    setDashboardCustomizeOpen(true);
  };

  const closeDashboardCustomizer = () => {
    setDashboardCustomizeOpen(false);
  };

  const toggleDashboardSummaryCard = (key) => {
    setDraftSummaryCards((prev) => {
      if (prev.includes(key)) return prev.filter((item) => item !== key);
      if (prev.length >= 4) {
        showMessage?.("요약 카드는 최대 4개까지 설정할 수 있습니다.");
        return prev;
      }
      return [...prev, key];
    });
  };

  const apiWeeklyPlan = dashboardApiData?.weeklyPlan || null;
  const effectiveDiagnosis =
    dashboardApiData?.latestDiagnosis || activeDiagnosis;
  const effectivePerformance =
    dashboardApiData?.performanceTracking || currentPlanResult;
  const dashboardPlanTasks = Array.isArray(apiWeeklyPlan?.tasks)
    ? apiWeeklyPlan.tasks
    : dashboardWeeklyTasks;
  const hasSavedPlan = Boolean(apiWeeklyPlan?.planId) || Boolean(savedPlan);
  const hasDiagnosis =
    Boolean(effectiveDiagnosis?.diagnosisId || effectiveDiagnosis?.id) ||
    Boolean(diagnosisRequested);

  const getDashboardChecklistItems = (task) =>
    apiWeeklyPlan
      ? Array.isArray(task?.checklist)
        ? task.checklist
        : []
      : typeof getChecklistItemsByOpenDays === "function"
        ? getChecklistItemsByOpenDays(task)
        : [];
  const getDashboardProgress = (task) =>
    typeof getTaskChecklistProgress === "function"
      ? getTaskChecklistProgress(task)
      : { total: 0, completed: 0, remaining: 0, isDone: false };

  const dashboardCurrentTask =
    selectedTasks.find((task) => !getDashboardProgress(task).isDone) ||
    selectedTasks[0] ||
    dashboardPlanTasks[0];
  const dashboardCurrentWeekNumber =
    dashboardCurrentTask?.period?.match(/\d+/)?.[0] || "1";
  const dashboardRoutines = normalizeDashboardRoutineTexts(
    dashboardCurrentTask,
    selectedTasks,
    dashboardWeeklyTasks,
    apiWeeklyPlan,
    apiWeeklyPlan?.tasks || [],
  );
  const dashboardChecklist = getDashboardChecklistItems(dashboardCurrentTask);
  const dashboardPlanStartDate =
    apiWeeklyPlan?.startDate ||
    apiWeeklyPlan?.periodStart ||
    planConfig?.periodStart ||
    planConfig?.startDate ||
    dashboardCurrentTask?.startDate ||
    "";
  const dashboardPlanEndDate =
    apiWeeklyPlan?.endDate ||
    apiWeeklyPlan?.periodEnd ||
    planConfig?.periodEnd ||
    planConfig?.endDate ||
    dashboardCurrentTask?.endDate ||
    "";
  const dashboardPlanPeriodLabel = formatDashboardPlanPeriod(
    dashboardPlanStartDate,
    dashboardPlanEndDate,
  );
  const getDashboardChecklistPolicy = (task, item, itemIndex = 0) => {
    const weekNo = resolveDashboardTaskWeekNo(task);
    if (apiWeeklyPlan?.currentWeekNo) {
      return getCurrentWeekChecklistEditPolicy({
        currentWeekNo: apiWeeklyPlan.currentWeekNo,
        weekNo,
        item,
        itemIndex,
      });
    }
    return getChecklistEditPolicy({
      planStartDate: dashboardPlanStartDate,
      planEndDate: dashboardPlanEndDate,
      weekNo,
      item,
      itemIndex,
    });
  };
  const dashboardTodayAction =
    dashboardCurrentTask?.todayAction ||
    dashboardCurrentTask?.description ||
    "등록된 오늘 할 일이 없습니다.";
  const dashboardCompletedChecklistCount = dashboardChecklist
    .slice(0, 4)
    .filter((item) => item.isCompleted).length;

  const trackingStatus =
    effectivePerformance?.trackingStatus || effectivePerformance?.status || "";
  const trackingStatusLabel = formatDashboardTrackingStatus(trackingStatus);
  const diagnosisStatusLabel = formatDashboardDiagnosisStatus(
    effectiveDiagnosis?.status || effectiveDiagnosis?.grade,
  );
  const trackingTitle =
    effectivePerformance?.trackingSummary?.title ||
    effectivePerformance?.title ||
    "성과 확인";
  const trackingStartMonth = effectivePerformance?.trackingSummary?.planMonth;
  const trackingEndMonth =
    effectivePerformance?.trackingSummary?.trackingEndMonth;
  const monthProfit = dashboardSummaryData.monthProfit;
  const monthSales = dashboardSummaryData.monthSales;
  const monthExpense = dashboardSummaryData.monthExpense;
  const wasteAmount = dashboardSummaryData.wasteAmount;
  const topProducts = Array.isArray(dashboardApiData?.topProducts)
    ? dashboardApiData.topProducts
    : [];
  const cashflowRows = [
    ["매출", monthSales?.value],
    ["지출", monthExpense?.value],
  ].filter(
    ([, value]) => value !== undefined && value !== null && value !== "",
  );

  const handleChecklistToggle = (task, item, itemIndex = 0) => {
    const policy = getDashboardChecklistPolicy(task, item, itemIndex);
    if (!policy.editable) {
      showMessage?.(policy.message || "아직 체크할 수 없는 실행 항목입니다.");
      return;
    }
    if (apiWeeklyPlan) {
      void toggleDashboardApiChecklistItem?.(task, item);
      return;
    }
    toggleChecklistItem?.(task?.id, item?.id);
  };

  const handleSavePreferences = async () => {
    if (savingPreferences) return;
    setSavingPreferences(true);
    try {
      const saved = await saveDashboardPreferences?.(
        draftSummaryCards,
        draftWidgets,
      );
      if (saved !== false) closeDashboardCustomizer();
    } finally {
      setSavingPreferences(false);
    }
  };

  const dashboardModalConfigs = {
    diagnosis: {
      eyebrow: hasDiagnosis ? "최근 AI 진단" : "AI 진단 전",
      title: hasDiagnosis
        ? effectiveDiagnosis?.oneLine
        : "아직 생성된 AI 진단 결과가 없습니다.",
      description: hasDiagnosis
        ? "진단 결과와 확인 포인트를 자세히 확인할 수 있습니다. 데이터 기준으로 확인 가능한 내용만 보여줍니다."
        : "AI 진단을 요청하면 진단 점수, 확인 포인트, 실행 계획으로 넘길 항목이 표시됩니다.",
      actionLabel: hasDiagnosis ? "진단 결과 보기" : "AI 진단 요청하기",
      onAction: () => {
        setDashboardDetailModal(null);
        if (hasDiagnosis) {
          setSelectedHistoryDiagnosis?.(effectiveDiagnosis);
          go("diagnosis-history-detail");
        } else {
          go("diagnosis-start");
        }
      },
      rows: hasDiagnosis
        ? [
            ["진단 기간", effectiveDiagnosis?.period || "-"],
            ["진단 목적", formatDiagnosisPurpose(effectiveDiagnosis?.purpose)],
            ["상태", diagnosisStatusLabel],
            ["점수", `${effectiveDiagnosis?.score || "-"}점`],
          ]
        : [],
    },
    weeklyPlan: {
      eyebrow: "이번 주 해야 할 일",
      title:
        hasSavedPlan && dashboardCurrentTask
          ? `${dashboardCurrentTask.period || `${dashboardCurrentWeekNumber}주차`} · ${dashboardCurrentTask.title}`
          : "아직 이번 주 해야 할 일이 없습니다.",
      description:
        hasSavedPlan && dashboardCurrentTask
          ? "오늘 할 일, 매일 루틴, 이번 주 체크리스트를 자세히 확인합니다."
          : "1차 AI 진단 결과를 저장한 뒤 실행 계획을 생성하면 이번 주 할 일이 표시됩니다.",
      actionLabel:
        hasSavedPlan && dashboardCurrentTask
          ? "실행 계획 전체 보기"
          : "실행 계획 생성하기",
      onAction: () => {
        setDashboardDetailModal(null);
        if (hasSavedPlan && apiWeeklyPlan?.planId) {
          setSelectedPlanHistoryId?.(apiWeeklyPlan.planId);
          go("plan-history-detail");
          return;
        }
        go(
          hasSavedPlan && dashboardCurrentTask
            ? "plan-detail"
            : "plan-generate",
        );
      },
    },
    cashflow: {
      eyebrow: "이번 달 손익",
      title: monthProfit?.value
        ? `순이익 ${monthProfit.value}`
        : "조회된 손익 정보가 없습니다.",
      description: "매출과 지출을 기준으로 이번 달 손익 흐름을 확인합니다.",
      actionLabel: "장부 요약 보기",
      onAction: () => {
        setDashboardDetailModal(null);
        go("ledger-main");
      },
      rows: cashflowRows,
    },
    waste: {
      eyebrow: "이번 달 손실 현황",
      title: wasteAmount?.value || "조회된 손실 정보가 없습니다.",
      description:
        wasteAmount?.change || "손실 원인은 장부의 손실 내역에서 확인합니다.",
      actionLabel: "손실 내역 보기",
      onAction: () => {
        setDashboardDetailModal(null);
        goLedger?.("ledger-loss", "손실");
      },
    },
    topProducts: {
      eyebrow: "판매 상위 상품",
      title:
        topProducts.length > 0
          ? "이번 달 판매 상위 상품"
          : "조회된 판매 상위 상품이 없습니다.",
      description:
        "장부 기준 판매액 상위 상품을 확인합니다. 상품별 마진과 재고는 상품 관리에서 이어서 확인합니다.",
      actionLabel: "상품 관리 보기",
      onAction: () => {
        setDashboardDetailModal(null);
        go("product-list");
      },
      rows: topProducts.map((item, index) => [
        `${index + 1}위`,
        [
          item.name || item.productName,
          formatDashboardWon(item.value ?? item.salesAmount),
        ]
          .filter(Boolean)
          .join(" · "),
      ]),
    },
    tracking: {
      eyebrow: "이전 실행계획 성과 추적 중",
      title: [trackingStartMonth, trackingTitle].filter(Boolean).join(" "),
      description: [
        trackingStatus ? `현재 상태: ${trackingStatusLabel}.` : "",
        "여러 실행이 함께 진행되었을 수 있어 특정 계획의 단독 효과로 단정하지 않습니다.",
      ]
        .filter(Boolean)
        .join(" "),
      actionLabel: "성과 추적 보기",
      onAction: () => {
        setDashboardDetailModal(null);
        if (effectivePerformance?.trackingId) {
          setSelectedPerformanceResultId?.(effectivePerformance.trackingId);
          go("performance-history-detail");
          return;
        }
        go("performance");
      },
    },
  };

  const mainCards = [];

  if (dashboardWidgets.includes("diagnosis")) {
    mainCards.push({
      key: "diagnosis",
      icon: "analytics",
      tone: "green",
      badge: hasDiagnosis ? `${effectiveDiagnosis?.score || "-"}점` : "대기",
      eyebrow: hasDiagnosis ? "최근 AI 진단" : "AI 진단 전",
      title: hasDiagnosis
        ? effectiveDiagnosis?.oneLine
        : "아직 생성된 AI 진단 결과가 없습니다.",
      description: hasDiagnosis
        ? `${diagnosisStatusLabel} · ${effectiveDiagnosis?.period || "최근 기간"} 기준`
        : "진단을 요청하면 확인 포인트와 실행 후보가 표시됩니다.",
      onOpen: () => setDashboardDetailModal("diagnosis"),
    });
  }

  if (dashboardWidgets.includes("weeklyPlan")) {
    mainCards.push({
      key: "weeklyPlan",
      icon: "event_note",
      tone: "brown",
      layout: "wide",
      badge:
        hasSavedPlan && dashboardCurrentTask
          ? `${dashboardCompletedChecklistCount}/${Math.max(1, dashboardChecklist.slice(0, 4).length)} 완료`
          : "대기",
      eyebrow: "이번 주 해야 할 일",
      title:
        hasSavedPlan && dashboardCurrentTask
          ? `${dashboardCurrentTask.period || `${dashboardCurrentWeekNumber}주차`} · ${dashboardCurrentTask.title}`
          : "아직 이번 주 해야 할 일이 없습니다.",
      description:
        hasSavedPlan && dashboardCurrentTask
          ? dashboardTodayAction
          : "AI 진단 후 실행 계획을 만들면 이번 주 할 일이 표시됩니다.",
      onOpen: () => setDashboardDetailModal("weeklyPlan"),
    });
  }

  if (dashboardWidgets.includes("topProducts")) {
    mainCards.push({
      key: "topProducts",
      icon: "sell",
      tone: "green",
      badge:
        topProducts.length > 0
          ? `TOP ${Math.min(3, topProducts.length)}`
          : "데이터 없음",
      eyebrow: "판매 상위 상품",
      title:
        topProducts.length > 0
          ? "이번 달 판매 흐름이 좋은 상품"
          : "판매 상위 상품 데이터가 없습니다.",
      description:
        topProducts.length > 0
          ? "판매액 기준 상위 상품입니다."
          : "매출 장부에 상품을 연결하면 순위가 표시됩니다.",
      onOpen: () => setDashboardDetailModal("topProducts"),
    });
  }

  if (dashboardWidgets.includes("tracking") && effectivePerformance) {
    mainCards.push({
      key: "tracking",
      icon: "query_stats",
      tone: "green",
      layout: "wide",
      badge: trackingStatusLabel,
      eyebrow: "이전 실행계획 성과 추적 중",
      title: trackingEndMonth
        ? `${[trackingStartMonth, trackingTitle].filter(Boolean).join(" ")}의 관련 지표를 ${trackingEndMonth}까지 확인 중입니다.`
        : `${trackingTitle}의 관련 지표를 확인 중입니다.`,
      description:
        "여러 실행이 함께 진행되었을 수 있어 특정 계획의 단독 효과로 단정하지 않습니다.",
      onOpen: () => setDashboardDetailModal("tracking"),
    });
  }

  const activeModal = dashboardDetailModal
    ? dashboardModalConfigs[dashboardDetailModal]
    : null;

  return (
    <>
      {page === "dashboard" && (
        <Screen
          title="대시보드"
          subtitle="오늘의 운영 지표와 이번 주 실행 항목을 한눈에 확인합니다."
          className="dashboard-reference-screen dashboard-compact-cards-screen"
          actions={
            <button
              className="ghost dashboard-customize-button stationery-dashboard-edit"
              onClick={openDashboardCustomizer}
            >
              편집
            </button>
          }
        >
          <div className="dashboard-section-heading">
            <div>
              <small>숫자로 빠르게 확인</small>
              <h2>핵심 요약</h2>
            </div>
            <p>
              매출·지출·순이익·손실처럼 즉시 비교할 수 있는 수치만 표시합니다.
            </p>
          </div>

          <div
            className="dashboard-kpis dashboard-summary-grid"
            style={{
              "--summary-count": Math.max(1, dashboardSummaryCards.length),
            }}
          >
            {dashboardSummaryCards.map((key) => {
              const item = dashboardSummaryData[key];
              if (!item) return null;
              return (
                <div
                  className={clsx(
                    "mini-stat",
                    "dashboard-summary-stat",
                    item.tone,
                  )}
                  key={key}
                >
                  <div className="dashboard-summary-copy">
                    <small>{item.label}</small>
                    <b>{item.value}</b>
                    <span>{item.change}</span>
                  </div>
                  <AppIcon
                    name={dashboardSummaryIconMap[key] || "grid_view"}
                    className={clsx(
                      "dashboard-summary-icon",
                      item.tone || "none",
                    )}
                    size={24}
                  />
                </div>
              );
            })}
          </div>

          {dashboardSummaryCards.every((key) => !dashboardSummaryData[key]) && (
            <section className="empty-state">
              <h3>
                {dashboardApiStatus === "loading"
                  ? "대시보드를 불러오는 중입니다."
                  : "표시할 대시보드 지표가 없습니다."}
              </h3>
              <p>
                {dashboardApiStatus === "unavailable"
                  ? "대시보드 API가 연결되지 않아 현재 이용할 수 없습니다."
                  : "사업장 데이터가 준비되면 요약 지표가 표시됩니다."}
              </p>
            </section>
          )}

          <div className="dashboard-section-heading dashboard-main-section-heading">
            <div>
              <small>내용을 확인하고 바로 실행</small>
              <h2>운영 메인</h2>
            </div>
            <p>
              진단·실행 계획·성과·상품처럼 상세 내용과 다음 행동이 필요한
              항목입니다.
            </p>
          </div>

          <div className="dashboard-widget-grid dashboard-main-2x2-grid">
            {mainCards.map((card) => (
              <section
                className={clsx(
                  "card",
                  "dashboard-widget-card",
                  "dashboard-main-summary-card",
                  `dashboard-card-${card.key}`,
                  card.layout === "wide"
                    ? "dashboard-card-wide"
                    : "dashboard-card-compact",
                  card.tone,
                )}
                key={card.key}
              >
                <div className="dashboard-card-summary-top">
                  <div className="dashboard-card-label-group">
                    <AppIcon
                      name={card.icon}
                      className={clsx("dashboard-card-icon", card.tone)}
                      size={23}
                    />
                    <small>{card.eyebrow}</small>
                  </div>
                  <div className="dashboard-card-meta-group">
                    <span className="dashboard-card-badge">{card.badge}</span>
                  </div>
                </div>
                <div className="dashboard-card-summary-body">
                  <h3>{card.title}</h3>
                  {(card.layout === "wide" ||
                    (card.key === "diagnosis" && !hasDiagnosis) ||
                    (card.key === "topProducts" &&
                      topProducts.length === 0)) && (
                    <p className="dashboard-card-description">
                      {card.description}
                    </p>
                  )}
                  {card.key === "diagnosis" && hasDiagnosis && (
                    <div className="dashboard-diagnosis-preview">
                      <span>
                        <small>진단 점수</small>
                        <b>{effectiveDiagnosis?.score ?? "-"}점</b>
                      </span>
                      <span>
                        <small>분석 기간</small>
                        <b>{effectiveDiagnosis?.period || "최근 기간"}</b>
                      </span>
                    </div>
                  )}
                  {card.key === "topProducts" && topProducts.length > 0 && (
                    <div className="dashboard-top-products-preview">
                      {topProducts.slice(0, 3).map((item, index) => (
                        <div
                          className={`dashboard-top-product-row dashboard-top-product-position-${index + 1}`}
                          key={item.productId ?? item.rank ?? index}
                        >
                          <span className="dashboard-top-product-rank">
                            {item.rank || index + 1}위
                          </span>
                          <b>{item.name || item.productName}</b>
                          <strong>
                            {formatDashboardWon(item.value ?? item.salesAmount)}
                          </strong>
                        </div>
                      ))}
                    </div>
                  )}
                  {card.key === "weeklyPlan" &&
                    hasSavedPlan &&
                    dashboardCurrentTask && (
                      <>
                        <div className="dashboard-card-plan-period">
                          <span>실행 기간</span>
                          <strong>{dashboardPlanPeriodLabel}</strong>
                        </div>
                        <div className="dashboard-card-weekly-overview">
                        <div
                          className="dashboard-card-inline-checklist"
                          aria-label="이번 주 체크리스트 바로 처리"
                        >
                          {dashboardChecklist.length > 0 ? (
                            dashboardChecklist.slice(0, 4).map((item, index) => {
                              const policy = getDashboardChecklistPolicy(
                                dashboardCurrentTask,
                                item,
                                index,
                              );
                              return (
                                <label
                                  key={item.id}
                                  className={clsx(
                                    "dashboard-card-checklist-item",
                                    item.isCompleted && "is-done",
                                    !policy.editable && "is-locked",
                                  )}
                                  title={!policy.editable ? policy.message : undefined}
                                  onClick={(event) => {
                                    if (!policy.editable) {
                                      event.preventDefault();
                                      showMessage?.(policy.message);
                                    }
                                  }}
                                >
                                  <input
                                    type="checkbox"
                                    checked={item.isCompleted}
                                    disabled={!policy.editable}
                                    onChange={() =>
                                      handleChecklistToggle(
                                        dashboardCurrentTask,
                                        item,
                                        index,
                                      )
                                    }
                                    aria-label={`${item.label} ${item.content}`}
                                  />
                                  <span className="dashboard-card-checklist-day">
                                    {item.label}
                                  </span>
                                  <span className="dashboard-card-checklist-text">
                                    {item.content}
                                  </span>
                                </label>
                              );
                            })
                          ) : (
                            <p className="dashboard-card-weekly-empty">
                              등록된 이번 주 체크리스트가 없습니다.
                            </p>
                          )}
                        </div>
                        <aside className="dashboard-card-routine-panel">
                          <small>매일 지켜야 할 루틴</small>
                          {dashboardRoutines.length > 0 ? (
                            <ul>
                              {dashboardRoutines.slice(0, 3).map((routine) => (
                                <li key={routine}>{routine}</li>
                              ))}
                            </ul>
                          ) : (
                            <p>등록된 매일 루틴이 없습니다.</p>
                          )}
                        </aside>
                        </div>
                      </>
                    )}
                </div>
                <button
                  className="ghost dashboard-card-detail-button"
                  onClick={card.onOpen}
                >
                  자세히 보기
                </button>
              </section>
            ))}
          </div>
        </Screen>
      )}

      {dashboardCustomizeOpen && (
        <DashboardModalPortal>
          <div
            className="dashboard-detail-modal-backdrop dashboard-customize-modal-backdrop"
            role="presentation"
            onMouseDown={closeDashboardCustomizer}
          >
            <section
              className="dashboard-detail-modal-card dashboard-customize-modal-card"
              role="dialog"
              aria-modal="true"
              aria-labelledby="dashboard-customize-modal-title"
              onMouseDown={(event) => event.stopPropagation()}
            >
              <div className="dashboard-detail-modal-header dashboard-customize-modal-header">
                <div>
                  <small>화면 구성 설정</small>
                  <h2 id="dashboard-customize-modal-title">
                    대시보드에 표시할 카드를 골라 주세요.
                  </h2>
                </div>
                <button
                  className="dashboard-detail-modal-close dashboard-modal-x"
                  onClick={closeDashboardCustomizer}
                  aria-label="편집 취소"
                >
                  ×
                </button>
              </div>
              <p className="dashboard-detail-modal-description dashboard-customize-modal-description">
                같은 정보가 두 번 보이지 않도록 요약은 수치, 메인은 실행과 상세
                내용으로 구분했습니다. 각 영역에서 필요한 카드만 선택해 주세요.
              </p>
              <div className="dashboard-customize-slot-summary">
                <span>
                  요약 카드 <b>{draftSummaryCards.length}/4개</b>
                </span>
                <span>
                  메인 카드 <b>{dashboardMainUsedSlots}/4칸</b>
                </span>
              </div>
              <div className="dashboard-customize-groups dashboard-customize-modal-groups">
                <DashboardOptionGroup
                  title="요약 카드"
                  description="금액과 증감률처럼 한눈에 비교할 수 있는 수치"
                  maxCount={4}
                  selected={draftSummaryCards}
                  options={dashboardSummaryOptionLabels}
                  onToggle={toggleDashboardSummaryCard}
                />
                <section className="dashboard-option-group dashboard-main-slot-option-group">
                  <div className="dashboard-option-group-head">
                    <div>
                      <b>메인 카드</b>
                      <small>
                        진단·계획·성과·상품처럼 상세 확인이 필요한 내용
                      </small>
                    </div>
                    <span>{dashboardMainUsedSlots}/4칸</span>
                  </div>
                  <div className="dashboard-option-list dashboard-main-slot-option-list">
                    {dashboardMainOptionLabels.map(([key, label]) => {
                      const weight = getDashboardMainSlotWeight(key);
                      const selected = draftWidgets.includes(key);
                      const disabled =
                        !selected && dashboardMainUsedSlots + weight > 4;
                      return (
                        <label
                          key={key}
                          className={clsx(
                            selected && "selected",
                            disabled && "disabled",
                          )}
                        >
                          <input
                            type="checkbox"
                            checked={selected}
                            disabled={disabled}
                            onChange={() => toggleDashboardMainWidget(key)}
                          />
                          <span className="dashboard-main-slot-label">
                            {label}
                          </span>
                          <em>{weight}칸</em>
                        </label>
                      );
                    })}
                  </div>
                  <p className="dashboard-main-slot-guide">
                    실행 계획과 성과 확인은 내용이 많아 2칸을 사용합니다. 최근
                    진단과 판매 상위 상품은 각각 1칸을 사용합니다.
                  </p>
                </section>
              </div>
              <div className="dashboard-detail-modal-actions dashboard-customize-modal-actions">
                <button className="ghost" onClick={closeDashboardCustomizer}>
                  취소
                </button>
                <button
                  className="primary"
                  type="button"
                  disabled={savingPreferences}
                  onClick={handleSavePreferences}
                >
                  {savingPreferences ? "저장 중..." : "적용하기"}
                </button>
              </div>
            </section>
          </div>
        </DashboardModalPortal>
      )}

      {activeModal && (
        <DashboardModalPortal>
          <div
            className="dashboard-detail-modal-backdrop"
            role="presentation"
            onMouseDown={() => setDashboardDetailModal(null)}
          >
            <section
              className="dashboard-detail-modal-card"
              role="dialog"
              aria-modal="true"
              aria-labelledby="dashboard-detail-modal-title"
              onMouseDown={(event) => event.stopPropagation()}
            >
              <div className="dashboard-detail-modal-header">
                <div>
                  <small>{activeModal.eyebrow}</small>
                  <h2 id="dashboard-detail-modal-title">{activeModal.title}</h2>
                </div>
                <button
                  className="dashboard-detail-modal-close dashboard-modal-x"
                  onClick={() => setDashboardDetailModal(null)}
                  aria-label="닫기"
                >
                  ×
                </button>
              </div>
              <p className="dashboard-detail-modal-description">
                {activeModal.description}
              </p>

              {dashboardDetailModal === "weeklyPlan" &&
                hasSavedPlan &&
                dashboardCurrentTask && (
                  <div className="dashboard-detail-modal-plan">
                    <div className="dashboard-detail-plan-period">
                      <span>실행 기간</span>
                      <strong>{dashboardPlanPeriodLabel}</strong>
                    </div>
                    <div className="today-action-box">
                      <small>오늘 할 일</small>
                      <p>{dashboardTodayAction}</p>
                    </div>
                    <div className="dashboard-detail-modal-two-column">
                      <div>
                        <h4>매일 지켜야 할 루틴</h4>
                        {dashboardRoutines.length > 0 ? (
                          <ol>
                            {dashboardRoutines.slice(0, 3).map((routine) => (
                              <li key={routine}>{routine}</li>
                            ))}
                          </ol>
                        ) : (
                          <p className="dashboard-detail-empty-copy">
                            등록된 매일 루틴이 없습니다.
                          </p>
                        )}
                      </div>
                      <div>
                        <h4>이번 주 체크리스트</h4>
                        <div className="visual-checklist-list structured-checklist-list">
                          {dashboardChecklist.slice(0, 4).map((item, index) => {
                            const policy = getDashboardChecklistPolicy(
                              dashboardCurrentTask,
                              item,
                              index,
                            );
                            return (
                              <label
                                key={item.id}
                                className={clsx(
                                  "structured-checklist-item",
                                  item.isCompleted && "checklist-item-done",
                                  !policy.editable && "checklist-item-locked",
                                )}
                                title={!policy.editable ? policy.message : undefined}
                                onClick={(event) => {
                                  if (!policy.editable) {
                                    event.preventDefault();
                                    showMessage?.(policy.message);
                                  }
                                }}
                              >
                                <input
                                  type="checkbox"
                                  checked={item.isCompleted}
                                  disabled={!policy.editable}
                                  onChange={() =>
                                    handleChecklistToggle(
                                      dashboardCurrentTask,
                                      item,
                                      index,
                                    )
                                  }
                                  aria-label={`${item.label} ${item.content}`}
                                />
                                <span className="checklist-day-label">
                                  {item.label}
                                </span>
                                <span className="checklist-content-text">
                                  {item.content}
                                </span>
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

              {activeModal.rows?.length > 0 && (
                <div className="dashboard-modal-info-list">
                  {activeModal.rows.map(([label, value]) => (
                    <div className="dashboard-modal-info-row" key={label}>
                      <span className="dashboard-modal-info-label">
                        {label}
                      </span>
                      <strong className="dashboard-modal-info-value">
                        {value}
                      </strong>
                    </div>
                  ))}
                </div>
              )}

              <div className="dashboard-detail-modal-actions">
                <button
                  className="ghost"
                  onClick={() => setDashboardDetailModal(null)}
                >
                  닫기
                </button>
                <button className="primary" onClick={activeModal.onAction}>
                  {activeModal.actionLabel}
                </button>
              </div>
            </section>
          </div>
        </DashboardModalPortal>
      )}
    </>
  );
}
