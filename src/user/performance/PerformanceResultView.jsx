import { useCallback, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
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
import {
  chartColors,
  getConfidenceLabel,
  getJudgementLabel,
  getMetricJudgementLabel,
  granularityLabels,
  metricLabels,
  unitByMetricKey,
} from "./performanceConstants";

const GRAPH_GRANULARITY_OPTIONS = ["monthly", "weekly"];

function ModalPortal({ children }) {
  if (typeof document === "undefined") return null;
  return createPortal(children, document.body);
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
  return parsed && typeof parsed === "object" && !Array.isArray(parsed)
    ? parsed
    : {};
}

function pick(...values) {
  return values.find(
    (value) => value !== undefined && value !== null && value !== "",
  );
}

function toCamelFinancial(row = {}) {
  return {
    salesTotal: pick(row.salesTotal, row.total_sales_amount, row.sales_amount),
    expenseTotal: pick(
      row.expenseTotal,
      row.total_expense_amount,
      row.expense_amount,
    ),
    lossTotal: pick(row.lossTotal, row.total_loss_amount, row.loss_amount),
    orderCount: pick(row.orderCount, row.total_order_count, row.order_count),
    avgOrderValue: pick(
      row.avgOrderValue,
      row.average_order_value,
      row.avg_order_value,
    ),
    profitEstimate: pick(
      row.profitEstimate,
      row.estimated_profit_amount,
      row.profit_amount,
    ),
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
    metric_result_json: parseJsonLike(
      result.metric_result_json,
      result.metric_result_json,
    ),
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

function hasValue(row, key) {
  return (
    row &&
    row[key] !== null &&
    row[key] !== undefined &&
    row[key] !== "" &&
    Number.isFinite(Number(row[key]))
  );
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
  if (Math.abs(numeric) >= 10000)
    return `${Math.round(numeric / 10000).toLocaleString("ko-KR")}만`;
  if (Math.abs(numeric) >= 1000)
    return `${Math.round(numeric / 1000).toLocaleString("ko-KR")}천`;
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
  return (
    metric?.label ||
    metric?.metricName ||
    metric?.metric_name ||
    metricLabels[key] ||
    "확인 지표"
  );
}

function getMetricUnit(metric) {
  const key = getMetricKey(metric);
  return (
    metric?.unit ||
    metric?.baselineUnit ||
    metric?.baseline_unit ||
    unitByMetricKey[key] ||
    ""
  );
}

function getMetricIdentity(metric) {
  return String(getMetricKey(metric) || getMetricName(metric));
}

function normalizeMetricResults(metricResultJson) {
  const parsed = parseJsonLike(metricResultJson, metricResultJson);
  if (Array.isArray(parsed)) {
    return parsed.map((item) => {
      const metricKey = getMetricKey(item);
      const unit =
        getMetricUnit(item) || item.after_unit || item.baseline_unit || "";
      const beforeValue = pick(
        item.beforeValue,
        item.comparison_basis_value,
        item.baseline_value,
      );
      const afterValue = pick(item.afterValue, item.after_value);
      const changeValue = pick(item.changeValue, item.change_amount);
      const changeRate = pick(item.changeRate, item.change_rate);
      const result = pick(item.judgement, item.result);
      const tone =
        result === "ACHIEVED" || result === "IMPROVED"
          ? "positive"
          : result === "NOT_ACHIEVED" || result === "NOT_IMPROVED"
            ? "warning"
            : item.tone || "neutral";
      return {
        ...item,
        metricKey,
        label: getMetricName(item),
        unit,
        positiveDirection:
          item.positiveDirection ||
          item.targetDirection ||
          item.target_direction,
        targetDirection: item.targetDirection || item.target_direction,
        beforeValue,
        afterValue,
        changeValue,
        changeRate,
        displayBeforeValue:
          item.displayBeforeValue || formatMetricValue(beforeValue, unit),
        displayAfterValue:
          item.displayAfterValue || formatMetricValue(afterValue, unit),
        displayChangeValue:
          item.displayChangeValue ||
          (changeValue !== undefined
            ? `${Number(changeValue) > 0 ? "+" : ""}${formatMetricValue(changeValue, unit)}`
            : "-"),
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
    [
      "sales_total",
      "총 매출",
      "원",
      "INCREASE",
      "salesChangeRate",
      "salesTotal",
    ],
    [
      "expense_total",
      "총 지출",
      "원",
      "DECREASE",
      "expenseChangeRate",
      "expenseTotal",
    ],
    ["loss_total", "총 손실", "원", "DECREASE", "lossChangeRate", "lossTotal"],
    [
      "order_count",
      "주문 수",
      "건",
      "INCREASE",
      "orderCountChangeRate",
      "orderCount",
    ],
    [
      "avg_order_value",
      "객단가",
      "원",
      "INCREASE",
      "avgOrderValueChangeRate",
      "avgOrderValue",
    ],
    [
      "profit_amount",
      "추정 이익",
      "원",
      "INCREASE",
      "profitChangeRate",
      "profitEstimate",
    ],
  ];

  return specs
    .filter(
      ([, , , , rateKey, valueKey]) =>
        before[valueKey] !== undefined ||
        after[valueKey] !== undefined ||
        parsed[rateKey] !== undefined,
    )
    .map(([metricKey, label, unit, positiveDirection, rateKey, valueKey]) => {
      const beforeValue = before[valueKey];
      const afterValue = after[valueKey];
      const changeRate =
        parsed[rateKey] ??
        (Number(beforeValue)
          ? ((Number(afterValue || 0) - Number(beforeValue || 0)) /
              Number(beforeValue)) *
            100
          : null);
      const changeValue = Number(afterValue || 0) - Number(beforeValue || 0);
      const improved =
        positiveDirection === "DECREASE"
          ? Number(changeRate) < 0
          : Number(changeRate) > 0;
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
  const trackingSeed =
    result.plan?.tracking_seed_json || result.plan?.trackingSeedJson || {};
  const trackingMetrics = asArray(
    trackingSeed.trackingMetrics || trackingSeed.tracking_metrics,
  );
  const targetMetrics = asArray(
    trackingSeed.targetMetrics || trackingSeed.target_metrics,
  );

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
  const rawByKey = new Map(
    rawMetrics.map((item) => [getMetricKey(item), item]),
  );
  const definitions = getPlanMetricDefinitions(result);
  const usedKeys = new Set();

  const focused = definitions.map((definition) => {
    const raw = rawByKey.get(definition.metricKey) || {};
    usedKeys.add(definition.metricKey);
    return {
      ...raw,
      metricKey: definition.metricKey,
      label:
        raw.label ||
        definition.metricName ||
        metricLabels[definition.metricKey],
      unit:
        raw.unit ||
        definition.baselineUnit ||
        unitByMetricKey[definition.metricKey] ||
        "",
      positiveDirection: raw.positiveDirection || definition.targetDirection,
      targetDirection: definition.targetDirection || raw.positiveDirection,
      baselineValue: definition.baselineValue,
      baselineUnit: definition.baselineUnit,
      reason: definition.reason || raw.description,
      description: raw.description || definition.reason,
      source: definition.source,
    };
  });

  const leftovers = rawMetrics.filter(
    (item) => !usedKeys.has(getMetricKey(item)),
  );
  return [...focused, ...leftovers];
}

function getTaskExecution(result) {
  const input = result.input_json || {};
  const resultJson = result.result_json || {};
  const weeklyReviews = asArray(resultJson.weekly_execution_review);
  const task = input.taskExecution || input.task_execution || {};

  if (weeklyReviews.length && !task.totalTaskCount && !task.total_task_count) {
    const averageRate = Math.round(
      weeklyReviews.reduce(
        (sum, item) => sum + Number(item.completion_rate || 0),
        0,
      ) / weeklyReviews.length,
    );
    return {
      totalTaskCount: weeklyReviews.length,
      completedTaskCount: weeklyReviews.filter(
        (item) => Number(item.completion_rate || 0) >= 80,
      ).length,
      completionRate: averageRate,
      completedTasks: weeklyReviews.map(
        (item) =>
          `${item.week_no}주차 ${item.completion_rate}% · ${item.review}`,
      ),
      incompleteTasks: weeklyReviews
        .filter((item) => Number(item.completion_rate || 0) < 80)
        .map((item) => `${item.week_no}주차 보완 필요 · ${item.impact}`),
    };
  }

  const completed = asArray(task.completedTasks || task.completed_tasks);
  const incomplete = asArray(task.incompleteTasks || task.incomplete_tasks);
  const total =
    task.totalTaskCount ??
    task.total_task_count ??
    completed.length + incomplete.length;
  const completedCount =
    task.completedTaskCount ?? task.completed_task_count ?? completed.length;
  const completionRate =
    task.completionRate ??
    task.completion_rate ??
    (total ? Math.round((completedCount / total) * 100) : 0);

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
  const avgOrderValue = pick(
    row.avg_order_value,
    row.average_order_value,
    orderCount ? Math.round(sales / orderCount) : undefined,
  );
  const changeRateValue = pick(row.changeRate, row.change_rate);
  const completionRateValue = pick(row.completionRate, row.completion_rate);

  return {
    ...row,
    period: pick(
      row.period,
      row.label,
      row.month,
      row.period_label,
      row.week_label,
    ),
    metric: pick(row.metric, row.metric_name, row.metricName, row.label),
    metricKey: pick(row.metricKey, row.metric_key),
    changeRate:
      changeRateValue !== undefined ? toNumber(changeRateValue) : undefined,
    completionRate:
      completionRateValue !== undefined
        ? toNumber(completionRateValue)
        : undefined,
    sales_amount: sales,
    expense_amount: expense,
    loss_amount: loss,
    order_count: orderCount,
    avg_order_value:
      avgOrderValue !== undefined ? toNumber(avgOrderValue) : undefined,
    average_order_value:
      avgOrderValue !== undefined ? toNumber(avgOrderValue) : undefined,
    profit_amount: profit,
    estimated_profit_amount: profit,
    loss_rate: hasValue(row, "loss_rate")
      ? toNumber(row.loss_rate)
      : sales
        ? Number(((loss / sales) * 100).toFixed(2))
        : undefined,
    expense_rate: hasValue(row, "expense_rate")
      ? toNumber(row.expense_rate)
      : sales
        ? Number(((expense / sales) * 100).toFixed(2))
        : undefined,
    profit_margin: hasValue(row, "profit_margin")
      ? toNumber(row.profit_margin)
      : sales
        ? Number(((profit / sales) * 100).toFixed(2))
        : undefined,
  };
}

function getChartGroups(chartJson) {
  const groups = asArray(chartJson?.chartGroups || chartJson?.chart_groups);
  return groups.map((group) => ({
    ...group,
    chartId: group.chartId || group.chart_id,
    groupKey: group.groupKey || group.group_key,
    groupType: group.groupType || group.group_type,
    xKey: group.xKey || group.x_key,
    series: asArray(group.series),
    granularities: asObject(group.granularities),
  }));
}

function getGroupRows(group, granularity) {
  const granularities = group?.granularities || {};
  const selected =
    granularities[granularity] ||
    granularities.monthly ||
    granularities.weekly ||
    granularities.daily ||
    Object.values(granularities)[0];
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
    rows.push(
      addDerivedFields({
        period: month,
        sales_amount: sales,
        loss_amount: loss,
        expense_amount: expense,
        profit_amount: sales - expense - loss,
        phase: "before",
      }),
    );
  });

  asArray(after.months).forEach((month, index) => {
    const sales = toNumber(after.sales?.[index]);
    const loss = toNumber(after.loss?.[index]);
    const expense = toNumber(after.expense?.[index]);
    rows.push(
      addDerivedFields({
        period: month,
        sales_amount: sales,
        loss_amount: loss,
        expense_amount: expense,
        profit_amount: sales - expense - loss,
        phase: "after",
      }),
    );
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
  const declared = asArray(
    chartJson?.availableGranularities || chartJson?.available_granularities,
  );
  const keys = new Set(declared);
  getChartGroups(chartJson).forEach((group) => {
    Object.keys(group.granularities || {}).forEach((key) => keys.add(key));
  });

  const available = GRAPH_GRANULARITY_OPTIONS.filter((item) => keys.has(item));
  return available.length ? available : ["monthly"];
}

function getChartDefaultGranularity(chartJson) {
  const available = getAvailableGranularities(chartJson);
  const requested =
    chartJson?.defaultGranularity || chartJson?.default_granularity;
  if (requested && available.includes(requested)) return requested;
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
  const trackingPeriod =
    trackingContext.tracking_period ||
    resultJson.performance_summary?.period ||
    {};
  const formatPeriod = (period) => {
    if (!period) return "-";
    if (typeof period === "string") return period;
    if (period.start_date || period.end_date)
      return `${period.start_date || "-"} ~ ${period.end_date || "-"}`;
    if (period.month) return period.month;
    return "-";
  };

  return {
    beforePeriod:
      input.beforePeriod ||
      input.before_period ||
      resultJson.beforePeriod ||
      formatPeriod(baselinePeriod),
    afterPeriod:
      input.afterPeriod ||
      input.after_period ||
      resultJson.afterPeriod ||
      formatPeriod(trackingPeriod) ||
      getDisplayPeriod(result.analysis_start_month, result.analysis_end_month),
  };
}

function getBeforeAfterSummary(result) {
  const input = result.input_json || {};
  const resultJson = result.result_json || {};
  const financialComparison = resultJson.financial_comparison || {};
  const before =
    input.before ||
    resultJson.before ||
    financialComparison.baseline_last_completed_month ||
    {};
  const after =
    input.after ||
    resultJson.after ||
    financialComparison.after_execution_month ||
    {};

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
          실행 기간: {plan.start_date || plan.startDate || "-"} ~{" "}
          {plan.end_date || plan.endDate || "-"} · 성과 확인 기간:{" "}
          {getDisplayPeriod(
            result.analysis_start_month,
            result.analysis_end_month,
          )}
        </small>
      </div>
      <div className="performance-target-metric-list">
        <b>이 계획에서 확인할 지표</b>
        <p>
          매출·손실 전체 흐름도 함께 보되, 이 계획과 직접 연결된 지표를 먼저
          확인합니다.
        </p>
        <div>
          {focusedMetrics.map((metric) => (
            <span key={metric.metricKey || metric.label}>
              {getMetricName(metric)}
            </span>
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
  const limitations = asArray(
    input.dataLimitations ||
      input.data_limitations ||
      result.result_json?.data_limitations,
  );

  return (
    <section className="card performance-analysis-basis-card performance-result-block">
      <div className="section-heading-row performance-section-title-row">
        <div>
          <h3>분석 기준 데이터</h3>
          <p className="muted">
            성과를 판단할 때 사용한 기준입니다. 없는 데이터는 억지로 추정하지
            않습니다.
          </p>
        </div>
        <span className="tag beige">
          {getConfidenceLabel(
            result.result_json?.performance_summary?.confidence || input.mode,
          )}
        </span>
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
          <b>
            {task.completedTaskCount} / {task.totalTaskCount}
          </b>
          <p>
            완료율 {task.completionRate}% · 주차별 실행 기록을 함께 참고합니다.
          </p>
        </article>
      </div>
      {limitations.length > 0 && (
        <p className="performance-data-limit-note">
          데이터 한계: {limitations.join(" · ")}
        </p>
      )}
    </section>
  );
}

function TrackingJudgement({ result }) {
  return (
    <section className="card performance-conclusion-banner performance-plan-conclusion-banner performance-result-block">
      <div className="performance-conclusion-main">
        <span className="tag green">성과 판단</span>
        <h2>{getJudgementLabel(result.ai_judgement, "-")}</h2>
        <p>{result.ai_summary}</p>
        <small>
          계획 실행 이후 관찰된 지표 흐름으로 표시합니다. 다른 요인의 영향도
          있을 수 있습니다.
        </small>
      </div>
      <div className="performance-conclusion-reasons">
        <b>좋아진 부분</b>
        <ul>
          {asArray(result.improvement_factors)
            .slice(0, 4)
            .map((item) => (
              <li key={item}>{item}</li>
            ))}
        </ul>
        <b>주의할 부분</b>
        <ul>
          {asArray(result.risk_factors)
            .slice(0, 4)
            .map((item) => (
              <li key={item}>{item}</li>
            ))}
        </ul>
      </div>
    </section>
  );
}

function FocusedMetricCards({
  metrics,
  result,
  selectedMetricKey,
  trendableMetricKeys,
  onOpenMetric,
  granularity,
}) {
  if (!metrics.length) return null;
  const periods = getInputPeriods(result);

  return (
    <div className="performance-metric-grid performance-target-metric-grid performance-selectable-metric-grid">
      {metrics.map((metric) => {
        const judgement = metric.judgement || metric.result || metric.tone;
        const unit = getMetricUnit(metric);
        const metricIdentity = getMetricIdentity(metric);
        const canShowTrend = trendableMetricKeys.has(metricIdentity);
        const isSelected = canShowTrend && selectedMetricKey === metricIdentity;

        return (
          <button
            type="button"
            className={`card performance-metric-card performance-selectable-metric-card ${metric.tone || "neutral"} ${isSelected ? "selected" : ""} ${canShowTrend ? "" : "no-trend"}`}
            key={metricIdentity}
            onClick={() => canShowTrend && onOpenMetric(metricIdentity)}
            disabled={!canShowTrend}
            aria-pressed={isSelected}
            aria-label={
              canShowTrend
                ? `${getMetricName(metric)} 기간별 흐름 보기`
                : `${getMetricName(metric)} 기간별 상세 데이터 없음`
            }
          >
            <div className="performance-metric-card-head">
              <small>{getMetricName(metric)}</small>
              <span>
                {getMetricJudgementLabel(
                  judgement,
                  metric.tone === "positive"
                    ? "개선"
                    : metric.tone === "warning"
                      ? "주의"
                      : "확인",
                )}
              </span>
            </div>
            <b>{metric.displayChangeRate || formatRate(metric.changeRate)}</b>
            <div className="performance-metric-card-comparison">
              <span>
                <small>기준</small>
                {formatDisplayValue(
                  metric.beforeValue ?? metric.baselineValue,
                  unit,
                  metric.displayBeforeValue,
                )}
              </span>
              <span>
                <small>이후</small>
                {formatDisplayValue(
                  metric.afterValue,
                  unit,
                  metric.displayAfterValue,
                )}
              </span>
            </div>
            <p>
              {metric.reason ||
                metric.description ||
                "이 실행계획의 목표와 연결된 지표입니다."}
            </p>
            <div
              className={`performance-metric-card-action ${canShowTrend ? "" : "unavailable"}`}
            >
              <span>
                {canShowTrend
                  ? isSelected
                    ? "상세 그래프 열림"
                    : "기간별 그래프 보기"
                  : `${granularityLabels[granularity] || "선택 단위"} 상세 데이터 없음`}
              </span>
              {canShowTrend && <i aria-hidden="true">→</i>}
            </div>
            <span className="sr-only">
              기준 기간 {periods.beforePeriod}, 성과 확인 기간{" "}
              {periods.afterPeriod}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function FinanceSummaryCards({
  result,
  groups,
  rows,
  financeGroups,
  granularity,
  setGranularity,
}) {
  const { before, after } = getBeforeAfterSummary(result);
  const periods = getInputPeriods(result);
  const [selectedMetricKey, setSelectedMetricKey] = useState("");
  const [isComparisonModalOpen, setIsComparisonModalOpen] = useState(false);
  const specs = [
    [
      "sales_amount",
      "salesTotal",
      "총 매출",
      "원",
      result.sales_change_rate,
      false,
      "전체 매출이 기간별로 어떻게 변했는지 확인합니다.",
    ],
    [
      "expense_amount",
      "expenseTotal",
      "총 지출",
      "원",
      null,
      true,
      "전체 지출이 기간별로 늘거나 줄었는지 확인합니다.",
    ],
    [
      "loss_amount",
      "lossTotal",
      "총 손실",
      "원",
      result.loss_change_rate,
      true,
      "장부에 기록된 전체 손실 금액의 흐름을 확인합니다.",
    ],
    [
      "profit_amount",
      "profitEstimate",
      "추정 이익",
      "원",
      null,
      false,
      "매출에서 지출과 손실을 제외한 추정 이익 흐름을 확인합니다.",
    ],
  ];

  const cards = specs.map(
    ([metricKey, valueKey, label, unit, givenRate, inverse, reason]) => {
      const beforeValue = before[valueKey];
      const afterValue = after[valueKey];
      const rate =
        givenRate ??
        (Number(beforeValue)
          ? ((Number(afterValue || 0) - Number(beforeValue || 0)) /
              Number(beforeValue)) *
            100
          : null);
      const hasRate =
        rate !== null && rate !== undefined && Number.isFinite(Number(rate));
      const good = hasRate && (inverse ? Number(rate) < 0 : Number(rate) > 0);
      return {
        metricKey,
        label,
        unit,
        beforeValue,
        afterValue,
        changeRate: rate,
        displayBeforeValue: formatMetricValue(beforeValue, unit),
        displayAfterValue: formatMetricValue(afterValue, unit),
        displayChangeRate: formatRate(rate),
        tone: hasRate ? (good ? "positive" : "warning") : "neutral",
        reason,
      };
    },
  );

  const visibleCards = cards.filter(
    (item) => item.beforeValue !== undefined || item.afterValue !== undefined,
  );
  const selectedMetric =
    visibleCards.find((item) => item.metricKey === selectedMetricKey) || null;
  const hasComparisonCharts =
    financeGroups.some((group) =>
      GRAPH_GRANULARITY_OPTIONS.some((item) => {
        const groupRows = getGroupRows(group, item);
        return buildPairsFromGroup(group).some(
          ({ bar, line }) =>
            hasSeries(groupRows, getSeriesKey(bar)) &&
            hasSeries(groupRows, getSeriesKey(line)),
        );
      }),
    ) ||
    [
      ["sales_amount", "profit_amount"],
      ["expense_amount", "loss_amount"],
    ].some(
      ([barKey, lineKey]) =>
        hasSeries(rows, barKey) && hasSeries(rows, lineKey),
    );

  const closeMetricModal = useCallback(() => {
    setSelectedMetricKey("");
  }, []);

  const closeComparisonModal = useCallback(() => {
    setIsComparisonModalOpen(false);
  }, []);

  if (!visibleCards.length) return null;

  const openMetricModal = (metric) => {
    const supportedGranularities = getMetricTrendGranularities(groups, metric);
    if (!supportedGranularities.length) return;
    if (!supportedGranularities.includes(granularity)) {
      setGranularity(supportedGranularities[0]);
    }
    setSelectedMetricKey(metric.metricKey);
  };

  return (
    <section className="card performance-finance-summary-card performance-result-block">
      <div className="section-heading-row performance-section-title-row performance-finance-summary-heading">
        <div>
          <h3>종합 재무 흐름</h3>
          <p className="muted">
            요약 카드를 누르면 해당 재무 지표의 월별·주차별 흐름을 팝업에서
            확인할 수 있습니다.
          </p>
        </div>
        <button
          type="button"
          className="ghost small performance-finance-compare-button"
          onClick={() => setIsComparisonModalOpen(true)}
          disabled={!hasComparisonCharts}
          title={
            hasComparisonCharts
              ? "전체 재무 지표를 함께 비교합니다."
              : "함께 비교할 기간별 데이터가 없습니다."
          }
        >
          전체 비교 보기
        </button>
      </div>
      <div className="performance-metric-grid performance-finance-metric-grid">
        {visibleCards.map((item) => {
          const canShowTrend =
            getMetricTrendGranularities(groups, item).length > 0;
          return (
            <button
              type="button"
              className={`performance-finance-mini-card ${item.tone} ${canShowTrend ? "" : "no-trend"}`}
              key={item.metricKey}
              onClick={() => openMetricModal(item)}
              disabled={!canShowTrend}
              aria-label={
                canShowTrend
                  ? `${item.label} 기간별 흐름 보기`
                  : `${item.label} 기간별 상세 데이터 없음`
              }
            >
              <small>{item.label}</small>
              <b>{formatMetricValue(item.afterValue, item.unit)}</b>
              <span>{formatRate(item.changeRate)}</span>
              <p>
                기준 {formatMetricValue(item.beforeValue, item.unit)} → 이후{" "}
                {formatMetricValue(item.afterValue, item.unit)}
              </p>
              <div
                className={`performance-finance-card-action ${canShowTrend ? "" : "unavailable"}`}
              >
                <span>
                  {canShowTrend ? "기간별 그래프 보기" : "상세 데이터 없음"}
                </span>
                {canShowTrend && <i aria-hidden="true">→</i>}
              </div>
            </button>
          );
        })}
      </div>

      {selectedMetric && (
        <MetricTrendModal
          metric={selectedMetric}
          groups={groups}
          granularity={granularity}
          setGranularity={setGranularity}
          periods={periods}
          eyebrow="종합 재무 지표 상세"
          description="기준 기간과 성과 확인 기간의 실제 재무 값을 월별 또는 주차별로 비교합니다."
          onClose={closeMetricModal}
        />
      )}

      {isComparisonModalOpen && (
        <FinanceComparisonModal
          rows={rows}
          financeGroups={financeGroups}
          granularity={granularity}
          setGranularity={setGranularity}
          onClose={closeComparisonModal}
        />
      )}
    </section>
  );
}

function PairChart({
  title,
  description,
  rows,
  barKey,
  barLabel,
  barUnit = "원",
  lineKey,
  lineLabel,
  lineUnit = "원",
  lineColor = chartColors.linePrimary,
}) {
  const visibleRows = rows.filter(
    (row) => hasValue(row, barKey) || hasValue(row, lineKey),
  );
  if (!visibleRows.length) return null;

  return (
    <section className="card performance-chart-card performance-plan-chart-card performance-pair-chart-card">
      <div>
        <h3>{title}</h3>
        <p className="muted">{description}</p>
      </div>
      <p className="performance-axis-note">
        막대: {barLabel} · 선: {lineLabel}
      </p>
      <div className="performance-chart-box performance-fixed-chart-box performance-clean-chart-box">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={visibleRows}
            margin={{ top: 16, right: 18, bottom: 8, left: 2 }}
          >
            <CartesianGrid
              stroke={chartColors.grid}
              strokeDasharray="3 3"
              vertical={false}
            />
            <XAxis
              dataKey="period"
              tick={{ fill: chartColors.axis, fontSize: 12 }}
              tickLine={false}
              axisLine={false}
            />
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
                if (name === barLabel)
                  return tooltipFormatterByUnit(barUnit)(value, name);
                return tooltipFormatterByUnit(lineUnit)(value, name);
              }}
              labelFormatter={(label) => `기간: ${label}`}
            />
            <Legend />
            <Bar
              yAxisId="left"
              dataKey={barKey}
              name={barLabel}
              fill={chartColors.barPrimary}
              fillOpacity={0.88}
              radius={[8, 8, 0, 0]}
              maxBarSize={44}
            />
            <Line
              yAxisId="right"
              type="monotone"
              dataKey={lineKey}
              name={lineLabel}
              stroke={lineColor}
              strokeWidth={3}
              dot={{ r: 4 }}
              activeDot={{ r: 6 }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}

function normalizeTrendMetricKey(metricKey) {
  const aliases = {
    sales_total: "sales_amount",
    expense_total: "expense_amount",
    loss_total: "loss_amount",
    profit_total: "profit_amount",
    estimated_profit_amount: "profit_amount",
    average_order_value: "avg_order_value",
  };
  return aliases[metricKey] || metricKey;
}

function findTrendSource(groups, metricKey) {
  const normalizedKey = normalizeTrendMetricKey(metricKey);
  for (const group of groups) {
    if (group.xKey === "metric") continue;
    const series = asArray(group.series).find(
      (item) => normalizeTrendMetricKey(getSeriesKey(item)) === normalizedKey,
    );
    if (series) return { group, series, dataKey: getSeriesKey(series) };
  }
  return null;
}

function MetricTrendChart({ metric, groups, granularity, periods }) {
  const source = findTrendSource(groups, getMetricKey(metric));
  if (!source) return null;

  const rows = getGroupRows(source.group, granularity).filter(
    (row) => row.period && hasValue(row, source.dataKey),
  );
  if (!rows.length) return null;

  const unit = getMetricUnit(metric) || getSeriesUnit(source.series);
  const metricName = getMetricName(metric);
  const isWeekly = granularity === "weekly";

  return (
    <section className="card performance-chart-card performance-plan-chart-card performance-pair-chart-card performance-single-metric-chart-card performance-selected-metric-chart-card">
      <div className="performance-selected-metric-chart-heading">
        <div>
          <span className="performance-selected-metric-label">선택한 지표</span>
          <h3>{metricName} 변화 흐름</h3>
          <p className="muted">
            {isWeekly
              ? "성과 확인 기간 안에서 주차별 실제 값이 어떻게 움직였는지 보여줍니다."
              : "기준 기간부터 성과 확인 기간까지 월별 실제 값이 어떻게 움직였는지 보여줍니다."}
          </p>
        </div>
        <span className="performance-selected-metric-period-badge">
          {granularityLabels[granularity] || granularity}
        </span>
      </div>
      <div className="performance-metric-change-explanation">
        <article>
          <small>기준 기간</small>
          <b>{periods.beforePeriod}</b>
          <span>
            {formatDisplayValue(
              metric.beforeValue ?? metric.baselineValue,
              unit,
              metric.displayBeforeValue,
            )}
          </span>
        </article>
        <article>
          <small>성과 확인 기간</small>
          <b>{periods.afterPeriod}</b>
          <span>
            {formatDisplayValue(
              metric.afterValue,
              unit,
              metric.displayAfterValue,
            )}
          </span>
        </article>
        <article className={metric.tone === "warning" ? "warning" : "positive"}>
          <small>전체 기간 비교</small>
          <b>{metric.displayChangeRate || formatRate(metric.changeRate)}</b>
          <span>기준 기간 대비 변화율</span>
        </article>
      </div>
      {(metric.reason || metric.description) && (
        <p className="performance-selected-metric-purpose">
          <b>이 지표를 보는 이유</b>
          <span>{metric.reason || metric.description}</span>
        </p>
      )}
      <p className="performance-axis-note">선: {metricName} 실제 값</p>
      <div className="performance-chart-box performance-fixed-chart-box performance-clean-chart-box performance-selected-metric-chart-box">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={rows}
            margin={{ top: 16, right: 20, bottom: 8, left: 6 }}
          >
            <CartesianGrid
              stroke={chartColors.grid}
              strokeDasharray="3 3"
              vertical={false}
            />
            <XAxis
              dataKey="period"
              tick={{ fill: chartColors.axis, fontSize: 12 }}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              width={78}
              tick={{ fill: chartColors.axis, fontSize: 12 }}
              tickLine={false}
              axisLine={false}
              tickFormatter={tickFormatterByUnit(unit)}
            />
            <Tooltip
              formatter={tooltipFormatterByUnit(unit)}
              labelFormatter={(label) =>
                `${isWeekly ? "주차" : "월"}: ${label}`
              }
            />
            <Line
              type="monotone"
              dataKey={source.dataKey}
              name={metricName}
              stroke={chartColors.linePrimary}
              strokeWidth={3}
              dot={{ r: 5, strokeWidth: 2, fill: "#fffefa" }}
              activeDot={{ r: 7 }}
              connectNulls
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}

function getMetricTrendGranularities(groups, metric) {
  const source = findTrendSource(groups, getMetricKey(metric));
  if (!source) return [];
  return GRAPH_GRANULARITY_OPTIONS.filter((item) =>
    getGroupRows(source.group, item).some(
      (row) => row.period && hasValue(row, source.dataKey),
    ),
  );
}

function MetricTrendModal({
  metric,
  groups,
  granularity,
  setGranularity,
  periods,
  eyebrow = "계획 연결 지표 상세",
  description = "기준 기간과 성과 확인 기간의 실제 값을 월별 또는 주차별로 비교합니다.",
  onClose,
}) {
  const supportedGranularities = getMetricTrendGranularities(groups, metric);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  return (
    <ModalPortal>
      <div
        className="modal-backdrop performance-metric-modal-backdrop"
        onMouseDown={onClose}
      >
        <section
          className="crud-modal wide-modal performance-metric-trend-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="performance-metric-trend-modal-title"
          onMouseDown={(event) => event.stopPropagation()}
        >
          <div className="crud-modal-header performance-metric-modal-header">
            <div className="performance-metric-modal-heading">
              <small>{eyebrow}</small>
              <h2 id="performance-metric-trend-modal-title">
                {getMetricName(metric)} 변화 흐름
              </h2>
              <p>{description}</p>
            </div>
            <div className="performance-metric-modal-actions">
              <div className="performance-metric-modal-granularity">
                <span className="performance-granularity-label">조회 단위</span>
                <div
                  className="performance-granularity-toggle"
                  role="group"
                  aria-label="지표 상세 그래프 조회 단위"
                >
                  {GRAPH_GRANULARITY_OPTIONS.map((item) => {
                    const isAvailable = supportedGranularities.includes(item);
                    return (
                      <button
                        key={item}
                        type="button"
                        className={granularity === item ? "active" : ""}
                        onClick={() => setGranularity(item)}
                        disabled={!isAvailable}
                        aria-pressed={granularity === item}
                        title={
                          isAvailable
                            ? `${granularityLabels[item]} 그래프로 보기`
                            : `${granularityLabels[item]} 데이터가 없습니다.`
                        }
                      >
                        {granularityLabels[item] || item}
                      </button>
                    );
                  })}
                </div>
              </div>
              <button
                className="performance-metric-modal-close"
                type="button"
                onClick={onClose}
                aria-label="지표 상세 닫기"
              >
                ×
              </button>
            </div>
          </div>
          <div className="crud-modal-body performance-metric-modal-body">
            <MetricTrendChart
              metric={metric}
              groups={groups}
              granularity={granularity}
              periods={periods}
            />
          </div>
        </section>
      </div>
    </ModalPortal>
  );
}

function MetricTrendExplorer({
  metrics,
  groups,
  granularity,
  setGranularity,
  availableGranularities,
  result,
}) {
  const trendableMetrics = metrics.filter(
    (metric) => getMetricTrendGranularities(groups, metric).length > 0,
  );
  const trendableMetricKeys = new Set(trendableMetrics.map(getMetricIdentity));
  const [requestedMetricKey, setRequestedMetricKey] = useState("");
  const [isMetricModalOpen, setIsMetricModalOpen] = useState(false);
  const selectedMetric =
    metrics.find(
      (metric) => getMetricIdentity(metric) === requestedMetricKey,
    ) || null;
  const selectedMetricKey = selectedMetric
    ? getMetricIdentity(selectedMetric)
    : "";
  const periods = getInputPeriods(result);

  const closeMetricModal = useCallback(() => {
    setIsMetricModalOpen(false);
  }, []);

  if (!metrics.length) return null;

  const openMetricModal = (metricIdentity) => {
    const metric = metrics.find(
      (item) => getMetricIdentity(item) === metricIdentity,
    );
    if (!metric) return;

    const supportedGranularities = getMetricTrendGranularities(groups, metric);
    if (!supportedGranularities.length) return;

    if (!supportedGranularities.includes(granularity)) {
      setGranularity(supportedGranularities[0]);
    }
    setRequestedMetricKey(metricIdentity);
    setIsMetricModalOpen(true);
  };

  return (
    <section className="performance-metric-explorer performance-result-block">
      <div className="section-heading-row performance-section-title-row performance-metric-explorer-heading">
        <div>
          <h3>계획 연결 지표 변화</h3>
          <p className="muted">
            지표 카드를 누르면 월별·주차별 상세 흐름을 팝업에서 확인할 수
            있습니다.
          </p>
        </div>
        <div className="performance-granularity-control">
          <span className="performance-granularity-label">기본 조회 단위</span>
          <div
            className="performance-granularity-toggle"
            role="group"
            aria-label="성과 확인 그래프 기본 조회 단위"
          >
            {GRAPH_GRANULARITY_OPTIONS.map((item) => {
              const isAvailable = availableGranularities.includes(item);
              return (
                <button
                  key={item}
                  type="button"
                  className={granularity === item ? "active" : ""}
                  onClick={() => setGranularity(item)}
                  disabled={!isAvailable}
                  aria-pressed={granularity === item}
                  title={
                    isAvailable
                      ? `${granularityLabels[item]} 그래프로 보기`
                      : `${granularityLabels[item]} 데이터가 없습니다.`
                  }
                >
                  {granularityLabels[item] || item}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <FocusedMetricCards
        metrics={metrics}
        result={result}
        selectedMetricKey={isMetricModalOpen ? selectedMetricKey : ""}
        trendableMetricKeys={trendableMetricKeys}
        onOpenMetric={openMetricModal}
        granularity={granularity}
      />

      {isMetricModalOpen && selectedMetric && (
        <MetricTrendModal
          metric={selectedMetric}
          groups={groups}
          granularity={granularity}
          setGranularity={setGranularity}
          periods={periods}
          onClose={closeMetricModal}
        />
      )}
    </section>
  );
}

function getSeriesUnit(series) {
  const key = series?.metricKey || series?.dataKey;
  return series?.unit || unitByMetricKey[key] || "";
}

function getSeriesLabel(series) {
  const key = series?.metricKey || series?.dataKey;
  return series?.label || metricLabels[key] || "확인 지표";
}

function getSeriesKey(series) {
  return series?.metricKey || series?.dataKey;
}

function buildPairsFromGroup(group) {
  const series = asArray(group.series).filter((item) => getSeriesKey(item));
  const bars = series.filter((item) => item.chartType !== "line");
  const lines = series.filter((item) => item.chartType === "line");

  if (bars.length && lines.length) {
    return bars
      .slice(0, 2)
      .map((bar, index) => ({ bar, line: lines[index] || lines[0] }));
  }

  if (series.length >= 2) {
    return [{ bar: series[0], line: series[1] }];
  }

  return [];
}

function ChartGroupPairs({
  title,
  description,
  groups,
  granularity,
  embedded = false,
}) {
  const charts = [];

  groups.forEach((group) => {
    if (group.xKey === "metric") return;
    const rows = getGroupRows(group, granularity);
    const pairs = buildPairsFromGroup(group);
    pairs.forEach((pair, index) => {
      const barKey = getSeriesKey(pair.bar);
      const lineKey = getSeriesKey(pair.line);
      if (
        !barKey ||
        !lineKey ||
        !hasSeries(rows, barKey) ||
        !hasSeries(rows, lineKey)
      )
        return;
      charts.push({ group, rows, pair, index });
    });
  });

  if (!charts.length) return null;

  return (
    <section
      className={`performance-plan-related-section performance-result-block ${embedded ? "embedded" : ""}`}
    >
      {!embedded && (
        <div className="section-heading-row performance-section-title-row">
          <div>
            <h3>{title}</h3>
            <p className="muted">{description}</p>
          </div>
        </div>
      )}
      <div className="performance-plan-chart-grid">
        {charts.map(({ group, rows, pair, index }) => {
          const barKey = getSeriesKey(pair.bar);
          const lineKey = getSeriesKey(pair.line);
          return (
            <PairChart
              key={`${group.chartId}-${barKey}-${lineKey}-${index}`}
              title={
                index === 0
                  ? group.title
                  : `${group.title} · ${getSeriesLabel(pair.bar)}`
              }
              description={group.description || "성과 확인 지표 흐름입니다."}
              rows={rows}
              barKey={barKey}
              barLabel={getSeriesLabel(pair.bar)}
              barUnit={getSeriesUnit(pair.bar)}
              lineKey={lineKey}
              lineLabel={getSeriesLabel(pair.line)}
              lineUnit={getSeriesUnit(pair.line)}
              lineColor={
                index % 2 === 0
                  ? chartColors.linePrimary
                  : chartColors.lineSecondary
              }
            />
          );
        })}
      </div>
    </section>
  );
}

function OverallFinanceCharts({
  rows,
  financeGroups,
  granularity,
  embedded = false,
}) {
  const hasFinanceGroupCharts = financeGroups.some(
    (group) => buildPairsFromGroup(group).length > 0,
  );
  if (hasFinanceGroupCharts) {
    return (
      <ChartGroupPairs
        title="종합 재무 흐름"
        description="사장님이 함께 봐야 할 전체 매출·지출·손실·추정 이익은 참고 지표로 따로 보여줍니다. 그래프 하나에는 2개 지표만 표시합니다."
        groups={financeGroups}
        granularity={granularity}
        embedded={embedded}
      />
    );
  }

  if (!rows.length) return null;
  const fallbackPairs = [
    [
      "sales_amount",
      "매출",
      "원",
      "profit_amount",
      "추정 이익",
      "원",
      "매출과 추정 이익",
      "전체 매출은 막대, 추정 이익은 선으로 분리해 수익성 흐름을 봅니다.",
    ],
    [
      "expense_amount",
      "지출",
      "원",
      "loss_amount",
      "손실",
      "원",
      "지출과 손실",
      "전체 지출은 막대, 손실은 선으로 분리해 비용·손실 흐름을 봅니다.",
    ],
  ];
  const validPairs = fallbackPairs.filter(
    ([barKey, , , lineKey]) =>
      hasSeries(rows, barKey) && hasSeries(rows, lineKey),
  );
  if (!validPairs.length) return null;

  return (
    <section
      className={`performance-plan-related-section performance-result-block ${embedded ? "embedded" : ""}`}
    >
      {!embedded && (
        <div className="section-heading-row performance-section-title-row">
          <div>
            <h3>종합 재무 흐름</h3>
            <p className="muted">
              사장님이 함께 봐야 할 전체 매출·지출·손실·추정 이익은 참고 지표로
              따로 보여줍니다.
            </p>
          </div>
        </div>
      )}
      <div className="performance-plan-chart-grid">
        {validPairs.map(
          ([
            barKey,
            barLabel,
            barUnit,
            lineKey,
            lineLabel,
            lineUnit,
            title,
            description,
          ]) => (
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
          ),
        )}
      </div>
    </section>
  );
}

function FinanceComparisonModal({
  rows,
  financeGroups,
  granularity,
  setGranularity,
  onClose,
}) {
  const availableGranularities = GRAPH_GRANULARITY_OPTIONS.filter((item) => {
    const hasGroupRows = financeGroups.some(
      (group) => getGroupRows(group, item).length > 0,
    );
    return hasGroupRows || (item === granularity && rows.length > 0);
  });

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  return (
    <ModalPortal>
      <div
        className="modal-backdrop performance-metric-modal-backdrop"
        onMouseDown={onClose}
      >
        <section
          className="crud-modal wide-modal performance-metric-trend-modal performance-finance-comparison-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="performance-finance-comparison-modal-title"
          onMouseDown={(event) => event.stopPropagation()}
        >
          <div className="crud-modal-header performance-metric-modal-header">
            <div className="performance-metric-modal-heading">
              <small>종합 재무 참고</small>
              <h2 id="performance-finance-comparison-modal-title">
                전체 재무 흐름 비교
              </h2>
              <p>
                매출·지출·손실·추정 이익의 기간별 흐름을 함께 비교합니다. 계획의
                직접 효과로 단정하지 않습니다.
              </p>
            </div>
            <div className="performance-metric-modal-actions">
              <div className="performance-metric-modal-granularity">
                <span className="performance-granularity-label">조회 단위</span>
                <div
                  className="performance-granularity-toggle"
                  role="group"
                  aria-label="전체 재무 비교 조회 단위"
                >
                  {GRAPH_GRANULARITY_OPTIONS.map((item) => {
                    const isAvailable = availableGranularities.includes(item);
                    return (
                      <button
                        key={item}
                        type="button"
                        className={granularity === item ? "active" : ""}
                        onClick={() => setGranularity(item)}
                        disabled={!isAvailable}
                        aria-pressed={granularity === item}
                        title={
                          isAvailable
                            ? `${granularityLabels[item]} 그래프로 보기`
                            : `${granularityLabels[item]} 데이터가 없습니다.`
                        }
                      >
                        {granularityLabels[item] || item}
                      </button>
                    );
                  })}
                </div>
              </div>
              <button
                className="performance-metric-modal-close"
                type="button"
                onClick={onClose}
                aria-label="전체 재무 흐름 비교 닫기"
              >
                ×
              </button>
            </div>
          </div>
          <div className="crud-modal-body performance-metric-modal-body performance-finance-comparison-modal-body">
            <OverallFinanceCharts
              rows={rows}
              financeGroups={financeGroups}
              granularity={granularity}
              embedded
            />
          </div>
        </section>
      </div>
    </ModalPortal>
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
  const hasTaskData =
    task.totalTaskCount > 0 ||
    task.completedTasks.length > 0 ||
    task.incompleteTasks.length > 0;
  if (!hasTaskData) return null;

  return (
    <section className="card performance-execution-link-card performance-result-block">
      <div className="section-heading-row performance-section-title-row">
        <div>
          <h3>실행 여부 참고</h3>
          <p className="muted">
            계획을 얼마나 실행했는지도 성과 해석에 함께 참고합니다.
          </p>
        </div>
        <span className="tag green">완료율 {task.completionRate}%</span>
      </div>
      <div className="performance-execution-link-list">
        <article>
          <span className="performance-execution-link-status">완료한 실행</span>
          <ul>
            {task.completedTasks.length ? (
              task.completedTasks.map((item) => <li key={item}>{item}</li>)
            ) : (
              <li>완료 기록 없음</li>
            )}
          </ul>
        </article>
        <article>
          <span
            className={`performance-execution-link-status ${task.incompleteTasks.length ? "incomplete" : "empty"}`}
          >
            보완할 실행
          </span>
          <ul>
            {task.incompleteTasks.length ? (
              task.incompleteTasks.map((item) => <li key={item}>{item}</li>)
            ) : (
              <li>추가 보완 항목 없음</li>
            )}
          </ul>
        </article>
      </div>
    </section>
  );
}

function TrackingResultMeta({ result }) {
  const limitations = asArray(
    result.result_json?.data_limitations || result.input_json?.data_limitations,
  );

  return (
    <section className="card performance-detail-table-card performance-result-block owner-readable-note-card">
      <div className="section-heading-row">
        <div>
          <h3>결과를 볼 때 참고할 점</h3>
          <p className="muted">
            성과 확인 결과는 실행 이후의 장부 흐름을 정리한 참고자료입니다.
          </p>
        </div>
      </div>
      <ul className="owner-readable-note-list">
        <li>
          매출, 지출, 손실, 상품 판매 기록처럼 현재 장부에 있는 데이터만
          사용했습니다.
        </li>
        <li>
          날씨, 경쟁사, 리뷰, 외부 배달앱 상세 데이터처럼 연결되지 않은 정보는
          판단에 넣지 않았습니다.
        </li>
        <li>
          좋아진 변화가 보이더라도 실행계획만이 원인이라고 단정하지 않습니다.
        </li>
        {limitations.slice(0, 3).map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  );
}

export default function PerformanceResultView({
  result: rawResult,
  footerActions,
}) {
  const result = useMemo(() => normalizeResultShape(rawResult), [rawResult]);
  const chartJson = result.chart_json;
  const [granularity, setGranularity] = useState(
    getChartDefaultGranularity(chartJson),
  );
  const availableGranularities = getAvailableGranularities(chartJson);
  const groups = useMemo(() => getChartGroups(chartJson), [chartJson]);
  const focusedMetrics = useMemo(() => mergeFocusedMetrics(result), [result]);
  const mergedRows = useMemo(
    () =>
      mergeRowsByPeriod(
        groups.filter(
          (group) =>
            group.xKey !== "metric" &&
            group.groupKey !== "focused_metric_change" &&
            group.group_key !== "focused_metric_change" &&
            group.groupKey !== "weekly_execution_rate" &&
            group.group_key !== "weekly_execution_rate",
        ),
        granularity,
        chartJson,
      ),
    [chartJson, granularity, groups],
  );
  const financeGroups = groups.filter(
    (group) => group.groupType === "FINANCE_REFERENCE",
  );
  const hasAnyGraph =
    groups.some(
      (group) =>
        group.xKey !== "metric" &&
        group.groupKey !== "weekly_execution_rate" &&
        group.group_key !== "weekly_execution_rate" &&
        getGroupRows(group, granularity).length > 0,
    ) || mergedRows.length > 0;

  return (
    <>
      <TrackingPlanSummary result={result} />
      <AnalysisBasis result={result} />
      <TrackingJudgement result={result} />
      <MetricTrendExplorer
        metrics={focusedMetrics}
        groups={groups}
        granularity={granularity}
        setGranularity={setGranularity}
        availableGranularities={availableGranularities}
        result={result}
      />
      <FinanceSummaryCards
        result={result}
        groups={groups}
        rows={mergedRows}
        financeGroups={financeGroups}
        granularity={granularity}
        setGranularity={setGranularity}
      />
      {!hasAnyGraph && !focusedMetrics.length && (
        <NoChartData chartJson={chartJson} />
      )}
      <ExecutionEvidence result={result} />
      <TrackingResultMeta result={result} />
      {footerActions}
    </>
  );
}
