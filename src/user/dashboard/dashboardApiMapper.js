import {
  dashboardMainKeys,
  dashboardMainSlotWeights,
  dashboardSummaryKeys,
  defaultDashboardSummaryCards,
  defaultDashboardWidgets,
} from "./dashboardUiData";

const summaryCardBackendToFrontend = {
  TODAY_SALES: "todaySales",
  MONTH_SALES: "monthSales",
  MONTH_EXPENSE: "monthExpense",
  MONTH_PROFIT: "monthProfit",
  AVERAGE_DAILY_SALES: "averageDailySales",
  REMAINING_TASKS: "remainingTasks",
  WASTE_AMOUNT: "wasteAmount",
  DIAGNOSIS_SCORE: "diagnosisScore",
};

const summaryCardFrontendToBackend = Object.fromEntries(
  Object.entries(summaryCardBackendToFrontend).map(([backend, frontend]) => [
    frontend,
    backend,
  ]),
);

const widgetBackendToFrontend = {
  DIAGNOSIS: "diagnosis",
  WEEKLY_PLAN: "weeklyPlan",
  TRACKING: "tracking",
  CASHFLOW: "cashflow",
  WASTE: "waste",
  TOP_PRODUCTS: "topProducts",
};

const widgetFrontendToBackend = Object.fromEntries(
  Object.entries(widgetBackendToFrontend).map(([backend, frontend]) => [
    frontend,
    backend,
  ]),
);

function finiteNumber(value, fallback = 0) {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
}

function formatWon(value) {
  return `${Math.round(finiteNumber(value)).toLocaleString()}원`;
}

function formatRate(value, { inverse = false } = {}) {
  const number = Number(value);
  if (!Number.isFinite(number)) {
    return { change: "비교 데이터 없음", tone: "none" };
  }

  const adjustedTone =
    number === 0 ? "none" : number > 0 ? "positive" : "negative";
  const tone = inverse
    ? adjustedTone === "positive"
      ? "negative"
      : adjustedTone === "negative"
        ? "positive"
        : "none"
    : adjustedTone;

  return {
    change: `${number > 0 ? "+" : ""}${number.toFixed(1)}%`,
    tone,
  };
}

function mapAmountCard(metric, label, options) {
  const comparison = formatRate(metric?.comparisonRate, options);
  return {
    label,
    value: formatWon(metric?.amount),
    change: comparison.change,
    tone: comparison.tone,
  };
}

function mapChecklist(taskId, checklist) {
  if (!Array.isArray(checklist)) return [];

  return checklist.map((item, index) => ({
    id: `${taskId || "task"}-${item?.dayNo ?? index + 1}`,
    dayNo: Number(item?.dayNo ?? index + 1),
    label: item?.label || `${index + 1}일차`,
    content: item?.content || "",
    isCompleted: Boolean(item?.completed ?? item?.isCompleted),
  }));
}

function mapDailyRoutines(value) {
  const source = Array.isArray(value) ? value : [];

  return source
    .map((item, index) => {
      if (typeof item === "string") {
        const content = item.trim();
        return content
          ? { title: `운영 루틴 ${index + 1}`, content, reason: "" }
          : null;
      }

      if (!item || typeof item !== "object") return null;
      const title = String(
        item.title || item.routineTitle || item.routine_title || "",
      ).trim();
      const content = String(
        item.content ||
          item.description ||
          item.routineContent ||
          item.routine_content ||
          "",
      ).trim();
      const reason = String(
        item.reason || item.routineReason || item.routine_reason || "",
      ).trim();

      if (!title && !content) return null;
      return {
        ...item,
        title: title || `운영 루틴 ${index + 1}`,
        content,
        reason,
      };
    })
    .filter(Boolean)
    .slice(0, 3);
}

function mapWeeklyPlan(value) {
  if (!value || value.availability !== "AVAILABLE" || !value.planId) {
    return null;
  }

  return {
    availability: value.availability,
    planId: value.planId,
    planName: value.planName || "실행계획",
    status: value.status || "",
    startDate: value.startDate || value.periodStart || "",
    endDate: value.endDate || value.periodEnd || "",
    currentWeekNo: finiteNumber(value.currentWeekNo, 1),
    dailyRoutines: mapDailyRoutines(
      value.dailyRoutines || value.daily_routines || [],
    ),
    tasks: Array.isArray(value.tasks)
      ? value.tasks.map((task, index) => ({
          id: task?.taskId ?? task?.id ?? index + 1,
          taskId: task?.taskId ?? task?.id ?? index + 1,
          weekNo: finiteNumber(task?.weekNo, index + 1),
          period: `${finiteNumber(task?.weekNo, index + 1)}주차`,
          title: task?.title || `실행 ${index + 1}`,
          description: task?.description || "",
          checklist: mapChecklist(task?.taskId ?? task?.id, task?.checklist),
          progress: {
            total: finiteNumber(task?.progress?.total),
            completed: finiteNumber(task?.progress?.completed),
            remaining: finiteNumber(task?.progress?.remaining),
          },
        }))
      : [],
  };
}

function mapLatestDiagnosis(value) {
  if (!value?.diagnosisId) return null;
  return {
    diagnosisId: value.diagnosisId,
    id: value.diagnosisId,
    oneLine: value.oneLine || "진단 결과를 확인해 주세요.",
    period: [value.startDate, value.endDate].filter(Boolean).join(" ~ "),
    startDate: value.startDate || "",
    endDate: value.endDate || "",
    purpose: value.purpose || "GENERAL",
    status: value.status || "",
    score: value.score ?? null,
  };
}

function mapPerformanceTracking(value) {
  if (!value?.trackingId) return null;
  return {
    trackingId: value.trackingId,
    id: value.trackingId,
    planId: value.planId,
    title: value.planName || "성과 확인",
    status: value.status || "",
    trackingStatus: value.status || "",
    trackingSummary: {
      title: value.planName || "성과 확인",
      planMonth: value.startMonth || "",
      trackingEndMonth: value.endMonth || "",
    },
    salesChangeRate: value.salesChangeRate ?? null,
    lossChangeRate: value.lossChangeRate ?? null,
    monthlyTrend: Array.isArray(value.monthlyTrend) ? value.monthlyTrend : [],
  };
}

function normalizeDashboardPreferenceKeys(
  values,
  backendToFrontend,
  allowedKeys,
  fallbackKeys,
  maxSlots,
  slotWeights = {},
) {
  const mappedValues = Array.isArray(values)
    ? values.map((item) => backendToFrontend[item] || item)
    : null;
  const hasUnsupportedKey = mappedValues?.some(
    (item) => !allowedKeys.includes(item),
  );
  const sourceKeys =
    mappedValues === null || hasUnsupportedKey
      ? fallbackKeys
      : allowedKeys.filter((key) => mappedValues.includes(key));
  const normalized = [];
  let usedSlots = 0;

  const appendWithinLimit = (key) => {
    if (!allowedKeys.includes(key) || normalized.includes(key)) return;
    const weight = slotWeights[key] || 1;
    if (usedSlots + weight > maxSlots) return;
    normalized.push(key);
    usedSlots += weight;
  };

  sourceKeys.forEach(appendWithinLimit);

  return normalized;
}

export function mapDashboardPreferences(preferences) {
  const summaryCards = normalizeDashboardPreferenceKeys(
    preferences?.summaryCards,
    summaryCardBackendToFrontend,
    dashboardSummaryKeys,
    defaultDashboardSummaryCards,
    4,
  );
  const widgets = normalizeDashboardPreferenceKeys(
    preferences?.widgets,
    widgetBackendToFrontend,
    dashboardMainKeys,
    defaultDashboardWidgets,
    4,
    dashboardMainSlotWeights,
  );

  return { summaryCards, widgets };
}

export function toDashboardPreferenceRequest(summaryCards, widgets) {
  return {
    summaryCards: (Array.isArray(summaryCards) ? summaryCards : [])
      .filter((item) => dashboardSummaryKeys.includes(item))
      .map((item) => summaryCardFrontendToBackend[item])
      .filter(Boolean),
    widgets: (Array.isArray(widgets) ? widgets : [])
      .filter((item) => dashboardMainKeys.includes(item))
      .map((item) => widgetFrontendToBackend[item])
      .filter(Boolean),
  };
}

export function mapDashboardResponse(response) {
  if (!response || typeof response !== "object") return null;

  const summary = response.summary || {};
  const monthProfitComparison = formatRate(summary.monthProfit?.comparisonRate);
  const wasteComparison = formatRate(summary.wasteAmount?.comparisonRate, {
    inverse: true,
  });

  return {
    ...response,
    summaryData: {
      todaySales: mapAmountCard(summary.todaySales, "오늘 매출"),
      monthSales: mapAmountCard(summary.monthSales, "이번 달 매출"),
      monthExpense: mapAmountCard(summary.monthExpense, "이번 달 지출", {
        inverse: true,
      }),
      monthProfit: {
        label: "이번 달 순이익",
        value: formatWon(summary.monthProfit?.amount),
        change: summary.monthProfit?.estimated
          ? `추정 · ${monthProfitComparison.change}`
          : monthProfitComparison.change,
        tone: monthProfitComparison.tone,
      },
      averageDailySales: {
        label: "일 평균 매출",
        value: formatWon(summary.averageDailySales?.amount),
        change: `${finiteNumber(summary.averageDailySales?.elapsedDayCount)}일 기준`,
        tone: "none",
      },
      remainingTasks: {
        label: "이번 주 남은 할 일",
        value: `${finiteNumber(summary.remainingTasks?.count)}개`,
        change: "현재 주차 체크리스트 기준",
        tone: "none",
      },
      wasteAmount: {
        label: "이번 달 손실 금액",
        value: formatWon(summary.wasteAmount?.amount),
        change: wasteComparison.change,
        tone: wasteComparison.tone,
      },
      diagnosisScore: {
        label: "최근 진단 점수",
        value:
          summary.diagnosisScore?.score === null ||
          summary.diagnosisScore?.score === undefined
            ? "-"
            : `${summary.diagnosisScore.score}점`,
        change: "최근 완료 진단 기준",
        tone: "none",
      },
    },
    latestDiagnosis: mapLatestDiagnosis(response.latestDiagnosis),
    weeklyPlan: mapWeeklyPlan(response.weeklyPlan),
    performanceTracking: mapPerformanceTracking(response.performanceTracking),
    topProducts: Array.isArray(response.topProducts)
      ? response.topProducts.map((item, index) => ({
          rank: finiteNumber(item?.rank, index + 1),
          productId: item?.productId ?? null,
          productName: item?.productName || "상품명 미확인",
          salesAmount: finiteNumber(item?.salesAmount),
        }))
      : [],
    preferences: mapDashboardPreferences(response.preferences),
  };
}
