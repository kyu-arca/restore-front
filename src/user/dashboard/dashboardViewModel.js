import { SUMMARY_CONFIG, WIDGET_CONFIG } from "./dashboardConfig";

const wonFormatter = new Intl.NumberFormat("ko-KR", {
  maximumFractionDigits: 0,
});

function isNumber(value) {
  return (
    value !== null && value !== undefined && Number.isFinite(Number(value))
  );
}

export function formatWon(value) {
  return isNumber(value)
    ? `${wonFormatter.format(Number(value))}원`
    : "데이터 없음";
}

export function formatComparisonRate(value) {
  if (!isNumber(value)) return "비교 데이터 없음";
  const number = Number(value);
  if (number === 0) return "0%";
  return `${number > 0 ? "+" : ""}${number}%`;
}

function comparisonTone(value, inverse = false) {
  if (!isNumber(value) || Number(value) === 0) return "none";
  const positive = Number(value) > 0;
  if (inverse) return positive ? "danger" : "up";
  return positive ? "up" : "danger";
}

function formatDateLabel(value) {
  if (typeof value !== "string") return "-";
  const parts = value.split("-").map(Number);
  if (parts.length !== 3 || parts.some((part) => !Number.isFinite(part)))
    return value;
  return `${parts[1]}/${parts[2]}`;
}

function sanitizePreferenceKeys(values, supportedConfig) {
  if (!Array.isArray(values)) return [];
  return values.filter(
    (value, index) =>
      Object.hasOwn(supportedConfig, value) && values.indexOf(value) === index,
  );
}

function buildSummaryByKey(summary = {}) {
  const todaySales = summary.todaySales;
  const monthSales = summary.monthSales;
  const monthExpense = summary.monthExpense;
  const monthProfit = summary.monthProfit;
  const averageDailySales = summary.averageDailySales;
  const remainingTasks = summary.remainingTasks;
  const wasteAmount = summary.wasteAmount;
  const diagnosisScore = summary.diagnosisScore;

  return {
    TODAY_SALES: {
      value: formatWon(todaySales?.amount),
      change: formatComparisonRate(todaySales?.comparisonRate),
      tone: comparisonTone(todaySales?.comparisonRate),
    },
    MONTH_SALES: {
      value: formatWon(monthSales?.amount),
      change: formatComparisonRate(monthSales?.comparisonRate),
      tone: comparisonTone(monthSales?.comparisonRate),
    },
    MONTH_EXPENSE: {
      value: formatWon(monthExpense?.amount),
      change: formatComparisonRate(monthExpense?.comparisonRate),
      tone: comparisonTone(monthExpense?.comparisonRate, true),
    },
    MONTH_PROFIT: {
      value: formatWon(monthProfit?.amount),
      change: formatComparisonRate(monthProfit?.comparisonRate),
      tone: comparisonTone(monthProfit?.comparisonRate),
    },
    AVERAGE_DAILY_SALES: {
      value: formatWon(averageDailySales?.amount),
      change: isNumber(averageDailySales?.elapsedDayCount)
        ? `${averageDailySales.elapsedDayCount}일 기준`
        : "기간 데이터 없음",
      tone: "none",
    },
    REMAINING_TASKS: {
      value: isNumber(remainingTasks?.count)
        ? `${remainingTasks.count}개`
        : "데이터 없음",
      change: "현재 주차 체크리스트 기준",
      tone: "none",
    },
    WASTE_AMOUNT: {
      value: formatWon(wasteAmount?.amount),
      change: isNumber(wasteAmount?.count)
        ? `${wasteAmount.count}건 · ${formatComparisonRate(wasteAmount?.comparisonRate)}`
        : formatComparisonRate(wasteAmount?.comparisonRate),
      tone: comparisonTone(wasteAmount?.comparisonRate, true),
    },
    DIAGNOSIS_SCORE: {
      value: isNumber(diagnosisScore?.score)
        ? `${diagnosisScore.score}점`
        : "결과 없음",
      change: diagnosisScore ? "최근 완료 진단" : "완료된 진단 없음",
      tone: "none",
    },
  };
}

function buildLatestDiagnosis(diagnosis) {
  if (!diagnosis) return null;
  return {
    ...diagnosis,
    periodLabel:
      diagnosis.startDate && diagnosis.endDate
        ? `${diagnosis.startDate} ~ ${diagnosis.endDate}`
        : "기간 정보 없음",
  };
}

function buildWeeklyPlan(weeklyPlan) {
  if (!weeklyPlan) return null;
  return {
    ...weeklyPlan,
    tasks: Array.isArray(weeklyPlan.tasks)
      ? weeklyPlan.tasks.map((task) => ({
          ...task,
          checklist: Array.isArray(task.checklist)
            ? task.checklist.map((item) => ({ ...item }))
            : [],
        }))
      : [],
  };
}

function buildCashflow(cashflow) {
  if (!cashflow) return null;
  return {
    ...cashflow,
    salesAmountLabel: formatWon(cashflow.salesAmount),
    expenseAmountLabel: formatWon(cashflow.expenseAmount),
    estimatedProfitAmountLabel: formatWon(cashflow.estimatedProfitAmount),
    comparisonLabel: formatComparisonRate(cashflow.comparisonRate),
    rows: [
      ["매출", formatWon(cashflow.salesAmount)],
      ["지출", formatWon(cashflow.expenseAmount)],
      ["추정 이익", formatWon(cashflow.estimatedProfitAmount)],
    ],
    chartData: Array.isArray(cashflow.dailyTrend)
      ? cashflow.dailyTrend.map((point) => ({
          label: formatDateLabel(point.date),
          value: Number(point.amount) || 0,
        }))
      : [],
  };
}

function buildLoss(loss) {
  if (!loss) return null;
  return {
    ...loss,
    amountLabel: formatWon(loss.amount),
    comparisonLabel: formatComparisonRate(loss.comparisonRate),
  };
}

function buildTopProducts(products) {
  if (!Array.isArray(products)) return [];
  return products.map((product) => ({
    ...product,
    salesAmountLabel: formatWon(product.salesAmount),
  }));
}

function buildPerformanceTracking(tracking) {
  if (!tracking) return null;
  return {
    ...tracking,
    salesChangeLabel: formatComparisonRate(tracking.salesChangeRate),
    lossChangeLabel: formatComparisonRate(tracking.lossChangeRate),
    chartData: Array.isArray(tracking.monthlyTrend)
      ? tracking.monthlyTrend.map((point) => ({
          label: point.month,
          value: Number(point.salesAmount) || 0,
          secondaryValue: Number(point.lossAmount) || 0,
        }))
      : [],
  };
}

export function getWidgetSlotCount(widgetKeys = []) {
  return widgetKeys.reduce(
    (sum, key) => sum + (WIDGET_CONFIG[key]?.weight || 0),
    0,
  );
}

export function togglePreferenceItem(selected = [], key, limits = {}) {
  if (selected.includes(key)) return selected.filter((item) => item !== key);
  if (limits.maxItems && selected.length >= limits.maxItems) return selected;
  if (
    limits.maxSlots &&
    getWidgetSlotCount(selected) + (WIDGET_CONFIG[key]?.weight || 0) >
      limits.maxSlots
  ) {
    return selected;
  }
  return [...selected, key];
}

export function buildDashboardViewModel(response = {}) {
  const summaryByKey = buildSummaryByKey(response.summary);
  const preferences = {
    summaryCards: sanitizePreferenceKeys(
      response.preferences?.summaryCards,
      SUMMARY_CONFIG,
    ),
    widgets: sanitizePreferenceKeys(
      response.preferences?.widgets,
      WIDGET_CONFIG,
    ),
  };

  return {
    businessId: response.businessId ?? null,
    generatedAt: response.generatedAt ?? null,
    timezone: response.timezone ?? null,
    period: response.period ?? null,
    preferences,
    summaryByKey,
    summaryCards: preferences.summaryCards.map((key) => ({
      key,
      ...SUMMARY_CONFIG[key],
      ...summaryByKey[key],
    })),
    widgets: preferences.widgets.map((key) => ({ key, ...WIDGET_CONFIG[key] })),
    latestDiagnosis: buildLatestDiagnosis(response.latestDiagnosis),
    weeklyPlan: buildWeeklyPlan(response.weeklyPlan),
    cashflow: buildCashflow(response.cashflow),
    loss: buildLoss(response.loss),
    topProducts: buildTopProducts(response.topProducts),
    performanceTracking: buildPerformanceTracking(response.performanceTracking),
  };
}
