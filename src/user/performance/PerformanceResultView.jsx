import { useMemo, useState } from "react";
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const judgementLabels = {
  IMPROVED: "좋아지는 흐름",
  PARTIAL_KEEP: "일부 유지",
  NEED_CHECK: "확인 필요",
  LACK: "데이터 부족",
  IMPROVED_WITH_CAUTION: "좋아지는 중 · 주의 필요",
  MIXED: "일부 개선",
  NEEDS_ADJUSTMENT: "조정 필요",
  NOT_IMPROVED: "개선 미흡",
  INSUFFICIENT_DATA: "데이터 부족",
};

const metricJudgementLabels = {
  IMPROVED: "개선",
  ACHIEVED: "달성",
  PARTIAL: "부분 달성",
  NOT_IMPROVED: "미달성",
  NOT_ACHIEVED: "미달성",
  NEED_CHECK: "확인 필요",
  UNCLEAR: "판단 보류",
};

const granularityLabels = {
  daily: "일별",
  weekly: "주차별",
  monthly: "월별",
};

const chartColors = {
  barPrimary: "#2f6b4f",
  barSecondary: "#8aaa7c",
  linePrimary: "#b4573e",
  lineSecondary: "#7a6a4f",
  grid: "#e7e1d8",
  axis: "#7a756d",
};

const metricLabels = {
  sales_total: "총 매출",
  sales_amount: "매출",
  expense_total: "총 지출",
  expense_amount: "지출",
  loss_total: "총 손실",
  loss_amount: "손실",
  loss_rate: "손실률",
  order_count: "주문 수",
  avg_order_value: "객단가",
  profit_amount: "추정 이익",
  estimated_profit_amount: "추정 이익",
  changeRate: "변화율",
};

const unitByMetricKey = {
  sales_total: "원",
  sales_amount: "원",
  expense_total: "원",
  expense_amount: "원",
  loss_total: "원",
  loss_amount: "원",
  order_count: "건",
  avg_order_value: "원",
  profit_amount: "원",
  estimated_profit_amount: "원",
  loss_rate: "%",
  expense_rate: "%",
  profit_margin: "%",
  changeRate: "%",
};

function getConfidenceLabel(value) {
  const normalized = String(value || "").toUpperCase();
  if (normalized === "HIGH") return "신뢰도 높음";
  if (normalized === "MEDIUM") return "참고용";
  if (normalized === "LOW") return "추가 확인 필요";
  if (normalized === "LLM_RESULT") return "AI 분석 결과";
  return value || "AI 분석 결과";
}

function parseJsonLike(value, fallback) {
  if (value === null || value === undefined || value === "") return fallback;
  if (typeof value !== "string") return value;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

function asArray(value) {
  const parsed = parseJsonLike(value, value);
  return Array.isArray(parsed) ? parsed : [];
}

function asObject(value) {
  const parsed = parseJsonLike(value, value);
  return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
}

function pick(...values) {
  return values.find((value) => value !== undefined && value !== null && value !== "");
}

function toCamelFinancial(row = {}) {
  return {
    salesTotal: pick(row.salesTotal, row.total_sales_amount, row.sales_amount),
    expenseTotal: pick(row.expenseTotal, row.total_expense_amount, row.expense_amount),
    lossTotal: pick(row.lossTotal, row.total_loss_amount, row.loss_amount),
    orderCount: pick(row.orderCount, row.total_order_count, row.order_count),
    avgOrderValue: pick(row.avgOrderValue, row.average_order_value, row.avg_order_value),
    profitEstimate: pick(row.profitEstimate, row.estimated_profit_amount, row.profit_amount),
  };
}

function normalizeResultShape(rawResult = {}) {
  const result = asObject(rawResult);
  const plan = asObject(result.plan);
  return {
    ...result,
    plan: {
      ...plan,
      tracking_seed_json: asObject(plan.tracking_seed_json),
    },
    metric_result_json: parseJsonLike(result.metric_result_json, result.metric_result_json),
    chart_json: asObject(result.chart_json),
    input_json: asObject(result.input_json),
    result_json: asObject(result.result_json),
    improvement_factors: asArray(result.improvement_factors),
    risk_factors: asArray(result.risk_factors),
  };
}

function toNumber(value) {
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : 0;
}

function toOptionalNumber(value) {
  if (value === null || value === undefined || value === "") return undefined;
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : undefined;
}

function hasValue(row, key) {
  return row && row[key] !== null && row[key] !== undefined && row[key] !== "" && Number.isFinite(Number(row[key]));
}

function formatNumber(value) {
  return Number(value || 0).toLocaleString("ko-KR");
}

function formatCurrency(value) {
  return `${formatNumber(value)}원`;
}

function formatRate(value) {
  if (value === null || value === undefined || value === "") return "-";
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return "-";
  return `${numeric > 0 ? "+" : ""}${numeric.toFixed(1)}%`;
}

function formatMetricValue(value, unit) {
  if (value === null || value === undefined || value === "") return "-";
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return String(value);
  if (unit === "원") return formatCurrency(numeric);
  if (unit === "%") return `${numeric.toFixed(1)}%`;
  return `${formatNumber(numeric)}${unit || ""}`;
}

function formatDisplayValue(value, unit, fallback) {
  if (fallback) return fallback;
  return formatMetricValue(value, unit);
}

function getDisplayPeriod(startMonth, endMonth) {
  if (!startMonth && !endMonth) return "-";
  if (startMonth === endMonth) return startMonth;
  return `${startMonth} ~ ${endMonth}`;
}

function moneyTick(value) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return value;
  if (Math.abs(numeric) >= 10000) return `${Math.round(numeric / 10000).toLocaleString("ko-KR")}만`;
  if (Math.abs(numeric) >= 1000) return `${Math.round(numeric / 1000).toLocaleString("ko-KR")}천`;
  return numeric.toLocaleString("ko-KR");
}

function tickFormatterByUnit(unit) {
  if (unit === "원") return moneyTick;
  if (unit === "%") return (value) => `${Number(value || 0).toFixed(1)}%`;
  if (unit === "건") return (value) => `${formatNumber(value)}건`;
  return (value) => formatNumber(value);
}

function tooltipFormatterByUnit(unit) {
  return (value, name) => [formatMetricValue(value, unit), name];
}

function getMetricKey(metric) {
  return metric?.metricKey || metric?.metric_key || metric?.key;
}

function getMetricName(metric) {
  const key = getMetricKey(metric);
  return metric?.label || metric?.metricName || metric?.metric_name || metricLabels[key] || key || "지표";
}

function getMetricUnit(metric) {
  const key = getMetricKey(metric);
  return metric?.unit || metric?.baselineUnit || metric?.baseline_unit || unitByMetricKey[key] || "";
}

function normalizeMetricResults(metricResultJson) {
  const parsed = parseJsonLike(metricResultJson, metricResultJson);
  if (Array.isArray(parsed)) {
    return parsed.map((item) => {
      const metricKey = getMetricKey(item);
      const unit = getMetricUnit(item) || item.after_unit || item.baseline_unit || "";
      const beforeValue = pick(item.beforeValue, item.comparison_basis_value, item.baseline_value);
      const afterValue = pick(item.afterValue, item.after_value);
      const changeValue = pick(item.changeValue, item.change_amount);
      const changeRate = pick(item.changeRate, item.change_rate);
      const result = pick(item.judgement, item.result);
      const tone = result === "ACHIEVED" || result === "IMPROVED"
        ? "positive"
        : result === "NOT_ACHIEVED" || result === "NOT_IMPROVED"
          ? "warning"
          : item.tone || "neutral";
      return {
        ...item,
        metricKey,
        label: getMetricName(item),
        unit,
        positiveDirection: item.positiveDirection || item.targetDirection || item.target_direction,
        targetDirection: item.targetDirection || item.target_direction,
        beforeValue,
        afterValue,
        changeValue,
        changeRate,
        displayBeforeValue: item.displayBeforeValue || formatMetricValue(beforeValue, unit),
        displayAfterValue: item.displayAfterValue || formatMetricValue(afterValue, unit),
        displayChangeValue: item.displayChangeValue || (changeValue !== undefined ? `${Number(changeValue) > 0 ? "+" : ""}${formatMetricValue(changeValue, unit)}` : "-"),
        displayChangeRate: item.displayChangeRate || formatRate(changeRate),
        tone,
        description: item.description || item.interpretation || item.reason,
      };
    });
  }
  if (!parsed || typeof parsed !== "object") return [];

  const before = parsed.before || {};
  const after = parsed.after || {};
  const specs = [
    ["sales_total", "총 매출", "원", "INCREASE", "salesChangeRate", "salesTotal"],
    ["expense_total", "총 지출", "원", "DECREASE", "expenseChangeRate", "expenseTotal"],
    ["loss_total", "총 손실", "원", "DECREASE", "lossChangeRate", "lossTotal"],
    ["order_count", "주문 수", "건", "INCREASE", "orderCountChangeRate", "orderCount"],
    ["avg_order_value", "객단가", "원", "INCREASE", "avgOrderValueChangeRate", "avgOrderValue"],
    ["profit_amount", "추정 이익", "원", "INCREASE", "profitChangeRate", "profitEstimate"],
  ];

  return specs
    .filter(([, , , , rateKey, valueKey]) => before[valueKey] !== undefined || after[valueKey] !== undefined || parsed[rateKey] !== undefined)
    .map(([metricKey, label, unit, positiveDirection, rateKey, valueKey]) => {
      const beforeValue = before[valueKey];
      const afterValue = after[valueKey];
      const changeRate = parsed[rateKey] ?? (Number(beforeValue) ? ((Number(afterValue || 0) - Number(beforeValue || 0)) / Number(beforeValue)) * 100 : null);
      const changeValue = Number(afterValue || 0) - Number(beforeValue || 0);
      const improved = positiveDirection === "DECREASE" ? Number(changeRate) < 0 : Number(changeRate) > 0;
      return {
        metricKey,
        label,
        unit,
        positiveDirection,
        beforeValue,
        afterValue,
        changeValue,
        changeRate,
        displayBeforeValue: formatMetricValue(beforeValue, unit),
        displayAfterValue: formatMetricValue(afterValue, unit),
        displayChangeValue: `${changeValue > 0 ? "+" : ""}${formatMetricValue(changeValue, unit)}`,
        displayChangeRate: formatRate(changeRate),
        tone: improved ? "positive" : "warning",
        description: `${label} 기준 실행 전후 변화입니다.`,
      };
    });
}

function getPlanMetricDefinitions(result) {
  const trackingSeed = result.plan?.tracking_seed_json || result.plan?.trackingSeedJson || {};
  const trackingMetrics = asArray(trackingSeed.trackingMetrics || trackingSeed.tracking_metrics);
  const targetMetrics = asArray(trackingSeed.targetMetrics || trackingSeed.target_metrics);

  if (trackingMetrics.length) {
    return trackingMetrics.map((item) => ({
      metricKey: item.metric_key || item.metricKey,
      metricName: item.metric_name || item.metricName,
      targetDirection: item.target_direction || item.positiveDirection,
      baselineValue: item.baseline_value,
      baselineUnit: item.baseline_unit || item.unit,
      reason: item.reason,
      source: item.source,
    }));
  }

  return targetMetrics.map((item) => ({
    metricKey: item.metricKey || item.metric_key,
    metricName: item.metricName || item.metric_name,
    targetDirection: item.positiveDirection || item.target_direction,
    baselineValue: item.baseline_value,
    baselineUnit: item.unit || item.baseline_unit,
    reason: `${item.metricName || item.metric_name} 지표는 이 실행계획의 목표와 연결되어 있습니다.`,
    source: item.source,
  }));
}

function mergeFocusedMetrics(result) {
  const rawMetrics = normalizeMetricResults(result.metric_result_json);
  const rawByKey = new Map(rawMetrics.map((item) => [getMetricKey(item), item]));
  const definitions = getPlanMetricDefinitions(result);
  const usedKeys = new Set();

  const focused = definitions.map((definition) => {
    const raw = rawByKey.get(definition.metricKey) || {};
    usedKeys.add(definition.metricKey);
    return {
      ...raw,
      metricKey: definition.metricKey,
      label: raw.label || definition.metricName || metricLabels[definition.metricKey],
      unit: raw.unit || definition.baselineUnit || unitByMetricKey[definition.metricKey] || "",
      positiveDirection: raw.positiveDirection || definition.targetDirection,
      targetDirection: definition.targetDirection || raw.positiveDirection,
      baselineValue: definition.baselineValue,
      baselineUnit: definition.baselineUnit,
      reason: definition.reason || raw.description,
      description: raw.description || definition.reason,
      source: definition.source,
    };
  });

  const leftovers = rawMetrics.filter((item) => !usedKeys.has(getMetricKey(item)));
  return [...focused, ...leftovers];
}

function getTaskExecution(result) {
  const input = result.input_json || {};
  const resultJson = result.result_json || {};
  const weeklyReviews = asArray(resultJson.weekly_execution_review);
  const task = input.taskExecution || input.task_execution || {};

  if (weeklyReviews.length && !task.totalTaskCount && !task.total_task_count) {
    const averageRate = Math.round(
      weeklyReviews.reduce((sum, item) => sum + Number(item.completion_rate || 0), 0) / weeklyReviews.length
    );
    return {
      totalTaskCount: weeklyReviews.length,
      completedTaskCount: weeklyReviews.filter((item) => Number(item.completion_rate || 0) >= 80).length,
      completionRate: averageRate,
      completedTasks: weeklyReviews.map((item) => `${item.week_no}주차 ${item.completion_rate}% · ${item.review}`),
      incompleteTasks: weeklyReviews
        .filter((item) => Number(item.completion_rate || 0) < 80)
        .map((item) => `${item.week_no}주차 보완 필요 · ${item.impact}`),
    };
  }

  const completed = asArray(task.completedTasks || task.completed_tasks);
  const incomplete = asArray(task.incompleteTasks || task.incomplete_tasks);
  const total = task.totalTaskCount ?? task.total_task_count ?? completed.length + incomplete.length;
  const completedCount = task.completedTaskCount ?? task.completed_task_count ?? completed.length;
  const completionRate = task.completionRate ?? task.completion_rate ?? (total ? Math.round((completedCount / total) * 100) : 0);

  return {
    totalTaskCount: total,
    completedTaskCount: completedCount,
    completionRate,
    completedTasks: completed,
    incompleteTasks: incomplete,
  };
}

function addDerivedFields(row = {}) {
  const sales = toNumber(row.sales_amount ?? row.total_sales_amount);
  const expense = toNumber(row.expense_amount ?? row.total_expense_amount);
  const loss = toNumber(row.loss_amount ?? row.total_loss_amount);
  const orderCount = toNumber(row.order_count ?? row.total_order_count);
  const profit = hasValue(row, "profit_amount")
    ? toNumber(row.profit_amount)
    : hasValue(row, "estimated_profit_amount")
      ? toNumber(row.estimated_profit_amount)
      : sales - expense - loss;
  const avgOrderValue = pick(row.avg_order_value, row.average_order_value, orderCount ? Math.round(sales / orderCount) : undefined);
  const changeRateValue = pick(row.changeRate, row.change_rate);
  const completionRateValue = pick(row.completionRate, row.completion_rate);

  return {
    ...row,
    period: pick(row.period, row.label, row.month, row.period_label, row.week_label),
    metric: pick(row.metric, row.metric_name, row.metricName, row.label),
    metricKey: pick(row.metricKey, row.metric_key),
    changeRate: changeRateValue !== undefined ? toNumber(changeRateValue) : undefined,
    completionRate: completionRateValue !== undefined ? toNumber(completionRateValue) : undefined,
    sales_amount: sales,
    expense_amount: expense,
    loss_amount: loss,
    order_count: orderCount,
    avg_order_value: avgOrderValue !== undefined ? toNumber(avgOrderValue) : undefined,
    average_order_value: avgOrderValue !== undefined ? toNumber(avgOrderValue) : undefined,
    profit_amount: profit,
    estimated_profit_amount: profit,
    loss_rate: hasValue(row, "loss_rate") ? toNumber(row.loss_rate) : (sales ? Number(((loss / sales) * 100).toFixed(2)) : undefined),
    expense_rate: hasValue(row, "expense_rate") ? toNumber(row.expense_rate) : (sales ? Number(((expense / sales) * 100).toFixed(2)) : undefined),
    profit_margin: hasValue(row, "profit_margin") ? toNumber(row.profit_margin) : (sales ? Number(((profit / sales) * 100).toFixed(2)) : undefined),
  };
}

function getChartGroups(chartJson) {
  const groups = asArray(chartJson?.chartGroups);
  return groups.map((group) => ({
    ...group,
    series: asArray(group.series),
    granularities: asObject(group.granularities),
  }));
}

function getGroupRows(group, granularity) {
  const granularities = group?.granularities || {};
  const selected = granularities[granularity] || granularities.monthly || granularities.weekly || granularities.daily || Object.values(granularities)[0];
  return asArray(selected?.rows).map(addDerivedFields);
}

function getRowsFromLegacyChart(chartJson) {
  const before = chartJson?.before || {};
  const after = chartJson?.after || {};
  const rows = [];

  asArray(before.months).forEach((month, index) => {
    const sales = toNumber(before.sales?.[index]);
    const loss = toNumber(before.loss?.[index]);
    const expense = toNumber(before.expense?.[index]);
    rows.push(addDerivedFields({
      period: month,
      sales_amount: sales,
      loss_amount: loss,
      expense_amount: expense,
      profit_amount: sales - expense - loss,
      phase: "before",
    }));
  });

  asArray(after.months).forEach((month, index) => {
    const sales = toNumber(after.sales?.[index]);
    const loss = toNumber(after.loss?.[index]);
    const expense = toNumber(after.expense?.[index]);
    rows.push(addDerivedFields({
      period: month,
      sales_amount: sales,
      loss_amount: loss,
      expense_amount: expense,
      profit_amount: sales - expense - loss,
      phase: "after",
    }));
  });

  return rows;
}

function mergeRowsByPeriod(groups, granularity, chartJson) {
  const byPeriod = new Map();

  groups.forEach((group) => {
    getGroupRows(group, granularity).forEach((row) => {
      if (!row.period) return;
      const current = byPeriod.get(row.period) || { period: row.period };
      byPeriod.set(row.period, { ...current, ...row });
    });
  });

  if (!byPeriod.size) {
    getRowsFromLegacyChart(chartJson).forEach((row) => {
      if (row.period) byPeriod.set(row.period, row);
    });
  }

  return Array.from(byPeriod.values()).map(addDerivedFields);
}

function getAvailableGranularities(chartJson) {
  if (asArray(chartJson?.availableGranularities).length) return asArray(chartJson.availableGranularities);
  const groups = getChartGroups(chartJson);
  const keys = new Set();
  groups.forEach((group) => Object.keys(group.granularities || {}).forEach((key) => keys.add(key)));
  return keys.size ? Array.from(keys) : ["monthly"];
}

function getChartDefaultGranularity(chartJson) {
  if (chartJson?.defaultGranularity) return chartJson.defaultGranularity;
  const available = getAvailableGranularities(chartJson);
  if (available.includes("monthly")) return "monthly";
  return available[0] || "monthly";
}

function hasSeries(rows, key) {
  return rows.some((row) => hasValue(row, key));
}

function getInputPeriods(result) {
  const input = result.input_json || {};
  const resultJson = result.result_json || {};
  const trackingContext = input.tracking_context || {};
  const baselinePeriod = trackingContext.baseline_period || {};
  const trackingPeriod = trackingContext.tracking_period || resultJson.performance_summary?.period || {};
  const formatPeriod = (period) => {
    if (!period) return "-";
    if (typeof period === "string") return period;
    if (period.start_date || period.end_date) return `${period.start_date || "-"} ~ ${period.end_date || "-"}`;
    if (period.month) return period.month;
    return "-";
  };

  return {
    beforePeriod: input.beforePeriod || input.before_period || resultJson.beforePeriod || formatPeriod(baselinePeriod),
    afterPeriod: input.afterPeriod || input.after_period || resultJson.afterPeriod || formatPeriod(trackingPeriod) || getDisplayPeriod(result.analysis_start_month, result.analysis_end_month),
  };
}

function getBeforeAfterSummary(result) {
  const input = result.input_json || {};
  const resultJson = result.result_json || {};
  const financialComparison = resultJson.financial_comparison || {};
  const before = input.before || resultJson.before || financialComparison.baseline_last_completed_month || {};
  const after = input.after || resultJson.after || financialComparison.after_execution_month || {};

  return {
    before: toCamelFinancial(before),
    after: toCamelFinancial(after),
  };
}

function TrackingPlanSummary({ result }) {
  const plan = result.plan || {};
  const focusedMetrics = mergeFocusedMetrics(result).slice(0, 6);

  return (
    <section className="card performance-plan-target-card performance-result-block">
      <div className="performance-plan-target-main">
        <span className="tag green">실행계획 목표</span>
        <h2>{plan.plan_name || plan.planName || "연결 실행계획"}</h2>
        <p>{plan.plan_goal || plan.planGoal || ""}</p>
        <small>
          실행 기간: {plan.start_date || plan.startDate || "-"} ~ {plan.end_date || plan.endDate || "-"} · 성과 확인 기간: {getDisplayPeriod(result.analysis_start_month, result.analysis_end_month)}
        </small>
      </div>
      <div className="performance-target-metric-list">
        <b>이 계획에서 확인할 지표</b>
        <p>매출·손실 전체 흐름도 함께 보되, 이 계획과 직접 연결된 지표를 먼저 확인합니다.</p>
        <div>
          {focusedMetrics.map((metric) => (
            <span key={metric.metricKey || metric.label}>{getMetricName(metric)}</span>
          ))}
        </div>
      </div>
    </section>
  );
}

function AnalysisBasis({ result }) {
  const plan = result.plan || {};
  const input = result.input_json || {};
  const task = getTaskExecution(result);
  const periods = getInputPeriods(result);
  const limitations = asArray(input.dataLimitations || input.data_limitations || result.result_json?.data_limitations);

  return (
    <section className="card performance-analysis-basis-card performance-result-block">
      <div className="section-heading-row performance-section-title-row">
        <div>
          <h3>분석 기준 데이터</h3>
          <p className="muted">성과를 판단할 때 사용한 기준입니다. 없는 데이터는 억지로 추정하지 않습니다.</p>
        </div>
        <span className="tag beige">{getConfidenceLabel(result.result_json?.performance_summary?.confidence || input.mode)}</span>
      </div>
      <div className="performance-analysis-basis-grid">
        <article>
          <small>선택한 실행계획</small>
          <b>{plan.plan_name || plan.planName || "-"}</b>
          <p>{plan.plan_goal || plan.planGoal || "-"}</p>
        </article>
        <article>
          <small>기준 기간</small>
          <b>{periods.beforePeriod}</b>
          <p>실행 전 비교 기준으로 사용한 기간입니다.</p>
        </article>
        <article>
          <small>성과 확인 기간</small>
          <b>{periods.afterPeriod}</b>
          <p>실행 이후 장부가 정리된 기간으로 계산합니다.</p>
        </article>
        <article>
          <small>실행 체크</small>
          <b>{task.completedTaskCount} / {task.totalTaskCount}</b>
          <p>완료율 {task.completionRate}% · 주차별 실행 기록을 함께 참고합니다.</p>
        </article>
      </div>
      {limitations.length > 0 && (
        <p className="performance-data-limit-note">데이터 한계: {limitations.join(" · ")}</p>
      )}
    </section>
  );
}

function TrackingJudgement({ result }) {
  return (
    <section className="card performance-conclusion-banner performance-plan-conclusion-banner performance-result-block">
      <div className="performance-conclusion-main">
        <span className="tag green">성과 판단</span>
        <h2>{judgementLabels[result.ai_judgement] || result.ai_judgement || "-"}</h2>
        <p>{result.ai_summary}</p>
        <small>계획 실행 이후 관찰된 지표 흐름으로 표시합니다. 다른 요인의 영향도 있을 수 있습니다.</small>
      </div>
      <div className="performance-conclusion-reasons">
        <b>좋아진 부분</b>
        <ul>{asArray(result.improvement_factors).slice(0, 4).map((item) => <li key={item}>{item}</li>)}</ul>
        <b>주의할 부분</b>
        <ul>{asArray(result.risk_factors).slice(0, 4).map((item) => <li key={item}>{item}</li>)}</ul>
      </div>
    </section>
  );
}

function FocusedMetricCards({ metrics }) {
  if (!metrics.length) return null;

  return (
    <section className="performance-result-block">
      <div className="section-heading-row performance-section-title-row">
        <div>
          <h3>계획과 연결된 주요 지표</h3>
          <p className="muted">이번 실행계획이 집중한 지표의 전후 변화를 먼저 보여줍니다.</p>
        </div>
      </div>
      <div className="performance-metric-grid performance-target-metric-grid">
        {metrics.map((metric) => {
          const judgement = metric.judgement || metric.result || metric.tone;
          const unit = getMetricUnit(metric);
          return (
            <article className={`card performance-metric-card ${metric.tone || "neutral"}`} key={`${metric.metricKey}-${metric.label}`}>
              <div className="performance-metric-card-head">
                <small>{getMetricName(metric)}</small>
                <span>{metricJudgementLabels[judgement] || (metric.tone === "positive" ? "개선" : metric.tone === "warning" ? "주의" : "확인")}</span>
              </div>
              <b>{metric.displayChangeRate || formatRate(metric.changeRate)}</b>
              <span>기준 {formatDisplayValue(metric.beforeValue ?? metric.baselineValue, unit, metric.displayBeforeValue)}</span>
              <span>이후 {formatDisplayValue(metric.afterValue, unit, metric.displayAfterValue)}</span>
              <p>{metric.reason || metric.description || "이 실행계획의 목표와 연결된 지표입니다."}</p>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function FinanceSummaryCards({ result }) {
  const { before, after } = getBeforeAfterSummary(result);
  const specs = [
    ["salesTotal", "총 매출", "원", result.sales_change_rate, false],
    ["expenseTotal", "총 지출", "원", null, true],
    ["lossTotal", "총 손실", "원", result.loss_change_rate, true],
    ["profitEstimate", "추정 이익", "원", null, false],
  ];

  const cards = specs.map(([key, label, unit, givenRate, inverse]) => {
    const beforeValue = before[key];
    const afterValue = after[key];
    const rate = givenRate ?? (Number(beforeValue) ? ((Number(afterValue || 0) - Number(beforeValue || 0)) / Number(beforeValue)) * 100 : null);
    const good = inverse ? Number(rate) < 0 : Number(rate) > 0;
    return { key, label, unit, beforeValue, afterValue, rate, good };
  });

  if (!cards.some((item) => item.beforeValue !== undefined || item.afterValue !== undefined)) return null;

  return (
    <section className="card performance-finance-summary-card performance-result-block">
      <div className="section-heading-row performance-section-title-row">
        <div>
          <h3>전체 재무 흐름 참고</h3>
          <p className="muted">계획 연결 지표와 별도로, 전체 매출·지출·손실·추정 이익도 함께 확인합니다.</p>
        </div>
      </div>
      <div className="performance-metric-grid">
        {cards.map((item) => (
          <article className={`performance-finance-mini-card ${item.good ? "" : "warning"}`} key={item.key}>
            <small>{item.label}</small>
            <b>{formatMetricValue(item.afterValue, item.unit)}</b>
            <span>{formatRate(item.rate)}</span>
            <p>기준 {formatMetricValue(item.beforeValue, item.unit)} → 이후 {formatMetricValue(item.afterValue, item.unit)}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

function PairChart({ title, description, rows, barKey, barLabel, barUnit = "원", lineKey, lineLabel, lineUnit = "원", lineColor = chartColors.linePrimary }) {
  const visibleRows = rows.filter((row) => hasValue(row, barKey) || hasValue(row, lineKey));
  if (!visibleRows.length) return null;

  return (
    <section className="card performance-chart-card performance-plan-chart-card performance-pair-chart-card">
      <div>
        <h3>{title}</h3>
        <p className="muted">{description}</p>
      </div>
      <p className="performance-axis-note">막대: {barLabel} · 선: {lineLabel}</p>
      <div className="performance-chart-box performance-fixed-chart-box performance-clean-chart-box">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={visibleRows} margin={{ top: 16, right: 18, bottom: 8, left: 2 }}>
            <CartesianGrid stroke={chartColors.grid} strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="period" tick={{ fill: chartColors.axis, fontSize: 12 }} tickLine={false} axisLine={false} />
            <YAxis
              yAxisId="left"
              width={68}
              tick={{ fill: chartColors.axis, fontSize: 12 }}
              tickLine={false}
              axisLine={false}
              tickFormatter={tickFormatterByUnit(barUnit)}
            />
            <YAxis
              yAxisId="right"
              orientation="right"
              width={62}
              tick={{ fill: chartColors.axis, fontSize: 12 }}
              tickLine={false}
              axisLine={false}
              tickFormatter={tickFormatterByUnit(lineUnit)}
            />
            <Tooltip
              formatter={(value, name) => {
                if (name === barLabel) return tooltipFormatterByUnit(barUnit)(value, name);
                return tooltipFormatterByUnit(lineUnit)(value, name);
              }}
              labelFormatter={(label) => `기간: ${label}`}
            />
            <Legend />
            <Bar yAxisId="left" dataKey={barKey} name={barLabel} fill={chartColors.barPrimary} fillOpacity={0.88} radius={[8, 8, 0, 0]} maxBarSize={44} />
            <Line yAxisId="right" type="monotone" dataKey={lineKey} name={lineLabel} stroke={lineColor} strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}

function MetricChangeChart({ group, granularity }) {
  const rows = getGroupRows(group, granularity).filter((row) => row.metric && hasValue(row, "changeRate"));
  if (!rows.length) return null;

  return (
    <section className="card performance-chart-card performance-plan-chart-card performance-pair-chart-card performance-change-rate-chart-card">
      <div>
        <h3>{group.title || "계획 지표 변화율"}</h3>
        <p className="muted">{group.description || "이번 계획과 연결된 지표들이 얼마나 달라졌는지 보여줍니다."}</p>
      </div>
      <p className="performance-axis-note">막대: 변화율</p>
      <div className="performance-chart-box performance-fixed-chart-box performance-clean-chart-box">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={rows} margin={{ top: 16, right: 18, bottom: 8, left: 2 }}>
            <CartesianGrid stroke={chartColors.grid} strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="metric" tick={{ fill: chartColors.axis, fontSize: 12 }} tickLine={false} axisLine={false} interval={0} />
            <YAxis width={58} tick={{ fill: chartColors.axis, fontSize: 12 }} tickLine={false} axisLine={false} tickFormatter={tickFormatterByUnit("%")} />
            <Tooltip formatter={(value, name) => [`${Number(value || 0).toFixed(1)}%`, name]} labelFormatter={(label) => `지표: ${label}`} />
            <Legend />
            <Bar dataKey="changeRate" name="변화율" fill={chartColors.barPrimary} fillOpacity={0.88} radius={[8, 8, 0, 0]} maxBarSize={48} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}

function getSeriesUnit(series) {
  const key = series?.metricKey || series?.dataKey;
  return series?.unit || unitByMetricKey[key] || "";
}

function getSeriesLabel(series) {
  const key = series?.metricKey || series?.dataKey;
  return series?.label || metricLabels[key] || key;
}

function getSeriesKey(series) {
  return series?.metricKey || series?.dataKey;
}

function buildPairsFromGroup(group) {
  const series = asArray(group.series).filter((item) => getSeriesKey(item));
  const bars = series.filter((item) => item.chartType !== "line");
  const lines = series.filter((item) => item.chartType === "line");

  if (bars.length && lines.length) {
    return bars.slice(0, 2).map((bar, index) => ({ bar, line: lines[index] || lines[0] }));
  }

  if (series.length >= 2) {
    return [{ bar: series[0], line: series[1] }];
  }

  return [];
}

function ChartGroupPairs({ title, description, groups, granularity }) {
  const charts = [];

  groups.forEach((group) => {
    if (group.xKey === "metric") return;
    const rows = getGroupRows(group, granularity);
    const pairs = buildPairsFromGroup(group);
    pairs.forEach((pair, index) => {
      const barKey = getSeriesKey(pair.bar);
      const lineKey = getSeriesKey(pair.line);
      if (!barKey || !lineKey || !hasSeries(rows, barKey) || !hasSeries(rows, lineKey)) return;
      charts.push({ group, rows, pair, index });
    });
  });

  if (!charts.length) return null;

  return (
    <section className="performance-plan-related-section performance-result-block">
      <div className="section-heading-row performance-section-title-row">
        <div>
          <h3>{title}</h3>
          <p className="muted">{description}</p>
        </div>
      </div>
      <div className="performance-plan-chart-grid">
        {charts.map(({ group, rows, pair, index }) => {
          const barKey = getSeriesKey(pair.bar);
          const lineKey = getSeriesKey(pair.line);
          return (
            <PairChart
              key={`${group.chartId}-${barKey}-${lineKey}-${index}`}
              title={index === 0 ? group.title : `${group.title} · ${getSeriesLabel(pair.bar)}`}
              description={group.description || "성과 확인 지표 흐름입니다."}
              rows={rows}
              barKey={barKey}
              barLabel={getSeriesLabel(pair.bar)}
              barUnit={getSeriesUnit(pair.bar)}
              lineKey={lineKey}
              lineLabel={getSeriesLabel(pair.line)}
              lineUnit={getSeriesUnit(pair.line)}
              lineColor={index % 2 === 0 ? chartColors.linePrimary : chartColors.lineSecondary}
            />
          );
        })}
      </div>
    </section>
  );
}

function FallbackPlanFocusedCharts({ rows }) {
  if (!rows.length) return null;
  const fallbackPairs = [
    ["sales_amount", "매출", "원", "order_count", "주문 수", "건", "매출과 주문 수", "매출은 막대, 주문 수는 선으로 보며 실행 후 유입·판매량 흐름을 같이 확인합니다."],
    ["loss_amount", "손실", "원", "avg_order_value", "객단가", "원", "손실과 객단가", "손실은 막대, 객단가는 선으로 보며 계획이 손실·단가 지표에 어떻게 연결됐는지 확인합니다."],
  ];
  const validPairs = fallbackPairs.filter(([barKey, , , lineKey]) => hasSeries(rows, barKey) && hasSeries(rows, lineKey));
  if (!validPairs.length) return null;

  return (
    <section className="performance-plan-related-section performance-result-block">
      <div className="section-heading-row performance-section-title-row">
        <div>
          <h3>계획 연결 지표 흐름</h3>
          <p className="muted">한 그래프에는 막대 1개와 선 1개만 넣어 축이 과하게 섞이지 않도록 분리했습니다.</p>
        </div>
      </div>
      <div className="performance-plan-chart-grid">
        {validPairs.map(([barKey, barLabel, barUnit, lineKey, lineLabel, lineUnit, title, description]) => (
          <PairChart
            key={`${barKey}-${lineKey}`}
            title={title}
            description={description}
            rows={rows}
            barKey={barKey}
            barLabel={barLabel}
            barUnit={barUnit}
            lineKey={lineKey}
            lineLabel={lineLabel}
            lineUnit={lineUnit}
          />
        ))}
      </div>
    </section>
  );
}

function OverallFinanceCharts({ rows, financeGroups, granularity }) {
  const hasFinanceGroupCharts = financeGroups.some((group) => buildPairsFromGroup(group).length > 0);
  if (hasFinanceGroupCharts) {
    return (
      <ChartGroupPairs
        title="종합 재무 흐름"
        description="사장님이 함께 봐야 할 전체 매출·지출·손실·추정 이익은 참고 지표로 따로 보여줍니다. 그래프 하나에는 2개 지표만 표시합니다."
        groups={financeGroups}
        granularity={granularity}
      />
    );
  }

  if (!rows.length) return null;
  const fallbackPairs = [
    ["sales_amount", "매출", "원", "profit_amount", "추정 이익", "원", "매출과 추정 이익", "전체 매출은 막대, 추정 이익은 선으로 분리해 수익성 흐름을 봅니다."],
    ["expense_amount", "지출", "원", "loss_amount", "손실", "원", "지출과 손실", "전체 지출은 막대, 손실은 선으로 분리해 비용·손실 흐름을 봅니다."],
  ];
  const validPairs = fallbackPairs.filter(([barKey, , , lineKey]) => hasSeries(rows, barKey) && hasSeries(rows, lineKey));
  if (!validPairs.length) return null;

  return (
    <section className="performance-plan-related-section performance-result-block">
      <div className="section-heading-row performance-section-title-row">
        <div>
          <h3>종합 재무 흐름</h3>
          <p className="muted">사장님이 함께 봐야 할 전체 매출·지출·손실·추정 이익은 참고 지표로 따로 보여줍니다.</p>
        </div>
      </div>
      <div className="performance-plan-chart-grid">
        {validPairs.map(([barKey, barLabel, barUnit, lineKey, lineLabel, lineUnit, title, description]) => (
          <PairChart
            key={`${barKey}-${lineKey}`}
            title={title}
            description={description}
            rows={rows}
            barKey={barKey}
            barLabel={barLabel}
            barUnit={barUnit}
            lineKey={lineKey}
            lineLabel={lineLabel}
            lineUnit={lineUnit}
            lineColor={chartColors.lineSecondary}
          />
        ))}
      </div>
    </section>
  );
}

function MetricChangeCharts({ groups, granularity }) {
  const changeGroups = groups.filter((group) => group.xKey === "metric" || getGroupRows(group, granularity).some((row) => row.metric && hasValue(row, "changeRate")));
  if (!changeGroups.length) return null;

  return (
    <section className="performance-plan-related-section performance-result-block">
      <div className="section-heading-row performance-section-title-row">
        <div>
          <h3>지표별 변화율</h3>
          <p className="muted">계획이 집중한 지표별 전후 변화율을 한눈에 확인합니다.</p>
        </div>
      </div>
      <div className="performance-plan-chart-grid one-column">
        {changeGroups.map((group) => <MetricChangeChart key={group.chartId || group.title} group={group} granularity={granularity} />)}
      </div>
    </section>
  );
}

function WeeklyExecutionChart({ groups, granularity }) {
  const group = groups.find((item) => item.groupKey === "weekly_execution_rate" || item.group_key === "weekly_execution_rate" || String(item.title || "").includes("주차별 실행"));
  if (!group) return null;

  const rows = getGroupRows(group, granularity).filter((row) => row.period && hasValue(row, "completionRate"));
  if (!rows.length) return null;

  return (
    <section className="performance-plan-related-section performance-result-block">
      <div className="section-heading-row performance-section-title-row">
        <div>
          <h3>주차별 실행률</h3>
          <p className="muted">각 주차 실행률을 같이 보면 성과가 왜 그렇게 나왔는지 더 쉽게 볼 수 있습니다.</p>
        </div>
      </div>
      <div className="performance-plan-chart-grid one-column">
        <section className="card performance-chart-card performance-plan-chart-card performance-pair-chart-card performance-weekly-execution-chart-card">
          <div>
            <h3>주차별 계획 실행률</h3>
            <p className="muted">완료율이 낮은 주차는 성과 해석에서 주의해서 봅니다.</p>
          </div>
          <div className="performance-chart-box performance-fixed-chart-box performance-clean-chart-box">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={rows} margin={{ top: 16, right: 18, bottom: 8, left: 2 }}>
                <CartesianGrid stroke={chartColors.grid} strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="period" tick={{ fill: chartColors.axis, fontSize: 12 }} tickLine={false} axisLine={false} />
                <YAxis width={58} tick={{ fill: chartColors.axis, fontSize: 12 }} tickLine={false} axisLine={false} tickFormatter={(value) => `${Number(value || 0).toFixed(0)}%`} />
                <Tooltip formatter={(value) => [`${Number(value || 0).toFixed(0)}%`, "실행률"]} labelFormatter={(label) => `주차: ${label}`} />
                <Legend />
                <Bar dataKey="completionRate" name="실행률" fill={chartColors.barPrimary} fillOpacity={0.88} radius={[8, 8, 0, 0]} maxBarSize={48} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>
    </section>
  );
}


function NoChartData({ chartJson }) {
  const hasChartJson = chartJson && Object.keys(chartJson).length > 0;
  return (
    <section className="card performance-no-chart-card performance-result-block">
      <h3>그래프 데이터 없음</h3>
      <p>
        {hasChartJson
          ? "그래프에 표시할 기간별 데이터가 아직 부족합니다."
          : "그래프로 표시할 데이터가 아직 없습니다."}
      </p>
    </section>
  );
}

function ExecutionEvidence({ result }) {
  const task = getTaskExecution(result);
  const hasTaskData = task.totalTaskCount > 0 || task.completedTasks.length > 0 || task.incompleteTasks.length > 0;
  if (!hasTaskData) return null;

  return (
    <section className="card performance-execution-link-card performance-result-block">
      <div className="section-heading-row performance-section-title-row">
        <div>
          <h3>실행 여부 참고</h3>
          <p className="muted">계획을 얼마나 실행했는지도 성과 해석에 함께 참고합니다.</p>
        </div>
        <span className="tag green">완료율 {task.completionRate}%</span>
      </div>
      <div className="performance-execution-link-list">
        <article>
          <span className="performance-execution-link-status">완료한 실행</span>
          <ul>{task.completedTasks.length ? task.completedTasks.map((item) => <li key={item}>{item}</li>) : <li>완료 기록 없음</li>}</ul>
        </article>
        <article>
          <span className={`performance-execution-link-status ${task.incompleteTasks.length ? "incomplete" : ""}`}>보완할 실행</span>
          <ul>{task.incompleteTasks.length ? task.incompleteTasks.map((item) => <li key={item}>{item}</li>) : <li>추가 보완 항목 없음</li>}</ul>
        </article>
      </div>
    </section>
  );
}

function TrackingResultMeta({ result }) {
  const limitations = asArray(result.result_json?.data_limitations || result.input_json?.data_limitations);

  return (
    <section className="card performance-detail-table-card performance-result-block owner-readable-note-card">
      <div className="section-heading-row">
        <div>
          <h3>결과를 볼 때 참고할 점</h3>
          <p className="muted">성과 확인 결과는 실행 이후의 장부 흐름을 정리한 참고자료입니다.</p>
        </div>
      </div>
      <ul className="owner-readable-note-list">
        <li>매출, 지출, 손실, 상품 판매 기록처럼 현재 장부에 있는 데이터만 사용했습니다.</li>
        <li>날씨, 경쟁사, 리뷰, 외부 배달앱 상세 데이터처럼 연결되지 않은 정보는 판단에 넣지 않았습니다.</li>
        <li>좋아진 변화가 보이더라도 실행계획만이 원인이라고 단정하지 않습니다.</li>
        {limitations.slice(0, 3).map((item) => <li key={item}>{item}</li>)}
      </ul>
    </section>
  );
}

export default function PerformanceResultView({ result: rawResult, footerActions }) {
  const result = useMemo(() => normalizeResultShape(rawResult), [rawResult]);
  const chartJson = result.chart_json;
  const [granularity, setGranularity] = useState(getChartDefaultGranularity(chartJson));
  const availableGranularities = getAvailableGranularities(chartJson);
  const groups = useMemo(() => getChartGroups(chartJson), [chartJson]);
  const focusedMetrics = useMemo(() => mergeFocusedMetrics(result), [result]);
  const mergedRows = useMemo(() => mergeRowsByPeriod(
    groups.filter((group) => group.xKey !== "metric" && group.groupKey !== "focused_metric_change" && group.group_key !== "focused_metric_change" && group.groupKey !== "weekly_execution_rate" && group.group_key !== "weekly_execution_rate"),
    granularity,
    chartJson
  ), [chartJson, granularity, groups]);
  const planGroups = groups.filter((group) => group.groupType !== "FINANCE_REFERENCE" && group.xKey !== "metric" && group.groupKey !== "focused_metric_change" && group.group_key !== "focused_metric_change" && group.groupKey !== "weekly_execution_rate" && group.group_key !== "weekly_execution_rate");
  const financeGroups = groups.filter((group) => group.groupType === "FINANCE_REFERENCE");
  const hasAnyGraph = groups.some((group) => getGroupRows(group, granularity).length > 0) || mergedRows.length > 0;

  return (
    <>
      <TrackingPlanSummary result={result} />
      <AnalysisBasis result={result} />
      <TrackingJudgement result={result} />
      <FocusedMetricCards metrics={focusedMetrics} />
      {hasAnyGraph && (
        <section className="performance-result-block performance-graph-control-row">
          <div className="section-heading-row performance-section-title-row">
            <div>
              <h3>그래프 보기</h3>
              <p className="muted">계획 지표 변화, 주차별 실행률, 전체 재무 흐름을 나눠서 확인합니다.</p>
            </div>
            {availableGranularities.length > 1 ? (
              <div className="market-quarter-buttons" role="group" aria-label="성과 확인 그래프 단위 선택">
                {availableGranularities.map((item) => (
                  <button key={item} type="button" className={granularity === item ? "active" : ""} onClick={() => setGranularity(item)}>
                    {granularityLabels[item] || item}
                  </button>
                ))}
              </div>
            ) : (
              <span className="tag green">월별·주차별 그래프</span>
            )}
          </div>
        </section>
      )}
      {planGroups.length > 0 ? (
        <ChartGroupPairs
          title="계획 지표 흐름"
          description="선택한 실행계획과 직접 연결된 지표 흐름입니다. 전체 재무 흐름보다 먼저 확인합니다."
          groups={planGroups}
          granularity={granularity}
        />
      ) : (
        <FallbackPlanFocusedCharts rows={mergedRows} />
      )}
      <MetricChangeCharts groups={groups} granularity={granularity} />
      <WeeklyExecutionChart groups={groups} granularity={granularity} />
      <FinanceSummaryCards result={result} />
      <OverallFinanceCharts rows={mergedRows} financeGroups={financeGroups} granularity={granularity} />
      {!hasAnyGraph && <NoChartData chartJson={chartJson} />}
      <ExecutionEvidence result={result} />
      <TrackingResultMeta result={result} />
      {footerActions}
    </>
  );
}
