import { formatBusinessLabel, formatDiagnosisPurpose, formatDiagnosisPeriodType } from "./diagnosisDisplayUtils";
function pick(source, camelKey, snakeKey, fallback = undefined) {
  if (source?.[camelKey] !== undefined && source?.[camelKey] !== null) return source[camelKey];
  if (source?.[snakeKey] !== undefined && source?.[snakeKey] !== null) return source[snakeKey];
  return fallback;
}

function hasPick(source, camelKey, snakeKey) {
  if (!source || typeof source !== "object") return false;
  return Object.prototype.hasOwnProperty.call(source, camelKey) ||
    Object.prototype.hasOwnProperty.call(source, snakeKey);
}

function hasMeaningfulValue(value) {
  if (value === undefined || value === null) return false;
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return false;
    if (trimmed === "{}" || trimmed === "[]") return false;
    return true;
  }
  if (typeof value === "number") return Number.isFinite(value);
  if (typeof value === "boolean") return true;
  if (Array.isArray(value)) return value.length > 0;
  if (typeof value === "object") return Object.keys(value).length > 0;
  return false;
}

function pickMeaningful(source, camelKey, snakeKey) {
  if (!hasPick(source, camelKey, snakeKey)) return undefined;
  return pick(source, camelKey, snakeKey, undefined);
}

function hasDiagnosisResultShape(value) {
  return [
    ["diagnosisId", "diagnosis_id"],
    ["score", "score"],
    ["summary", "summary"],
    ["oneLine", "one_line"],
    ["detailJson", "detail_json"],
    ["metricJson", "metric_json"],
    ["plans", "plans"],
  ].some(([camelKey, snakeKey]) => hasPick(value, camelKey, snakeKey));
}

function unwrapDiagnosisResultResponse(response) {
  if (!response || typeof response !== "object" || Array.isArray(response)) return response;

  const wrapperKeys = [
    "data",
    "result",
    "payload",
    "content",
    "diagnosis",
    "diagnosisResult",
    "diagnosis_result",
  ];

  for (const key of wrapperKeys) {
    const value = response[key];
    if (
      value &&
      typeof value === "object" &&
      !Array.isArray(value) &&
      hasDiagnosisResultShape(value)
    ) {
      return value;
    }
  }

  return response;
}

export function isValidDiagnosisResultResponse(response) {
  const source = unwrapDiagnosisResultResponse(response);
  if (!source || typeof source !== "object" || Array.isArray(source)) return false;

  const meaningfulFields = [
    pickMeaningful(source, "diagnosisId", "diagnosis_id"),
    pickMeaningful(source, "score", "score"),
    pickMeaningful(source, "summary", "summary"),
    pickMeaningful(source, "oneLine", "one_line"),
    pickMeaningful(source, "detailJson", "detail_json"),
    pickMeaningful(source, "metricJson", "metric_json"),
  ];

  return meaningfulFields.some(hasMeaningfulValue);
}

function toNumber(value, fallback = 0) {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
}

function formatCurrency(value) {
  return `${toNumber(value).toLocaleString("ko-KR")}원`;
}

function formatCount(value) {
  return `${toNumber(value).toLocaleString("ko-KR")}건`;
}

function formatDateRange(startDate, endDate) {
  if (startDate && endDate) return `${startDate} ~ ${endDate}`;
  if (startDate) return `${startDate} ~`;
  if (endDate) return `~ ${endDate}`;
  return "분석 기간 미확인";
}

function stringifyJson(value) {
  if (value === undefined || value === null) return "표시할 데이터가 없습니다.";
  if (typeof value === "string") return value;
  return JSON.stringify(value, null, 2);
}

function parseMaybeJson(value, fallback = value) {
  if (typeof value !== "string") return value ?? fallback;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

function formatTrendDirection(targetDirection) {
  const value = String(targetDirection || "").toUpperCase();
  if (value === "DECREASE") return "줄이는 지표";
  if (value === "INCREASE") return "늘리는 지표";
  if (value === "MAINTAIN_OR_INCREASE") return "유지 또는 증가 지표";
  if (value === "MAINTAIN") return "유지 지표";
  return targetDirection || "확인 지표";
}

function formatAmountWithDelta(label, monthly = {}) {
  const entries = Object.entries(monthly || {}).sort(([left], [right]) => left.localeCompare(right));
  if (!entries.length) return `${label}: 월별 데이터가 없습니다.`;

  const [firstMonth, firstValue] = entries[0];
  const [lastMonth, lastValue] = entries[entries.length - 1];
  const firstAmount = toNumber(firstValue?.amount);
  const lastAmount = toNumber(lastValue?.amount);
  const diff = lastAmount - firstAmount;
  const diffRate = firstAmount ? (diff / firstAmount) * 100 : 0;
  const sign = diff > 0 ? "+" : "";

  return [
    `${label}: ${firstMonth} ${formatCurrency(firstAmount)} → ${lastMonth} ${formatCurrency(lastAmount)}`,
    `변화: ${sign}${formatCurrency(diff)} (${sign}${diffRate.toFixed(1)}%)`,
  ].join("\n");
}

function formatEvidenceMetric(metric = {}) {
  if (!metric || typeof metric !== "object") return "";
  const name = metric.metric_name || metric.metricName || "지표";
  const value = metric.value ?? metric.amount ?? "";
  const unit = metric.unit || "";
  return `  · ${name}: ${toNumber(value).toLocaleString("ko-KR")}${unit}`;
}

function formatKeyFindings(keyFindings = []) {
  if (!Array.isArray(keyFindings) || !keyFindings.length) return "핵심 확인 포인트가 없습니다.";

  return keyFindings
    .map((finding, index) => {
      if (!finding || typeof finding !== "object") return `${index + 1}. ${String(finding || "")}`;
      const metrics = Array.isArray(finding.evidence_metrics)
        ? finding.evidence_metrics.map(formatEvidenceMetric).filter(Boolean).join("\n")
        : "";
      return [
        `${index + 1}. ${finding.title || "확인 포인트"}`,
        finding.description || "",
        metrics ? `근거 지표\n${metrics}` : "",
      ].filter(Boolean).join("\n");
    })
    .join("\n\n");
}

function formatProblemCandidates(problemCandidates = [], selectedProblemId = "") {
  if (!Array.isArray(problemCandidates) || !problemCandidates.length) return "문제 후보 데이터가 없습니다.";

  return problemCandidates
    .map((problem, index) => {
      if (!problem || typeof problem !== "object") return `${index + 1}. ${String(problem || "")}`;
      const selectedMark = selectedProblemId && problem.problem_id === selectedProblemId ? "선정" : "후보";
      const evidence = Array.isArray(problem.evidence_metrics)
        ? problem.evidence_metrics.map((item) => `- ${item}`).join("\n")
        : "";
      const limitations = Array.isArray(problem.data_limitations)
        ? problem.data_limitations.map((item) => `- ${item}`).join("\n")
        : "";

      return [
        `${index + 1}. [${selectedMark}] ${problem.problem_title || problem.problem_id || "문제 후보"}`,
        problem.reason || "",
        evidence ? `근거\n${evidence}` : "",
        limitations ? `확인 한계\n${limitations}` : "",
      ].filter(Boolean).join("\n");
    })
    .join("\n\n");
}

function formatTrackingMetrics(trackingMetrics = []) {
  if (!Array.isArray(trackingMetrics) || !trackingMetrics.length) return "추적 지표 데이터가 없습니다.";

  return trackingMetrics
    .map((metric, index) => {
      if (!metric || typeof metric !== "object") return `${index + 1}. ${String(metric || "")}`;
      const baseline = metric.baseline_value !== undefined && metric.baseline_value !== null
        ? `${toNumber(metric.baseline_value).toLocaleString("ko-KR")}${metric.baseline_unit || ""}`
        : "기준값 없음";
      return [
        `${index + 1}. ${metric.metric_name || metric.metric_key || "추적 지표"}`,
        `방향: ${formatTrendDirection(metric.target_direction)}`,
        `기준값: ${baseline}`,
        metric.related_target_name ? `대상: ${metric.related_target_name}` : "",
        metric.reason ? `이유: ${metric.reason}` : "",
      ].filter(Boolean).join("\n");
    })
    .join("\n\n");
}

function buildMonthlyFlowContent(metricJson = {}, inputJson = {}) {
  if (metricJson && typeof metricJson === "object") {
    const hasMetricMonthly = metricJson.salesMonthly || metricJson.sales_monthly || metricJson.expensesMonthly || metricJson.expenses_monthly || metricJson.lossesMonthly || metricJson.losses_monthly;
    if (hasMetricMonthly) {
      return [
        formatAmountWithDelta("매출", metricJson.salesMonthly || metricJson.sales_monthly),
        formatAmountWithDelta("지출", metricJson.expensesMonthly || metricJson.expenses_monthly),
        formatAmountWithDelta("손실", metricJson.lossesMonthly || metricJson.losses_monthly),
        metricJson.profitEstimate !== undefined || metricJson.profit_estimate !== undefined
          ? `추정 잔여 이익: ${formatCurrency(metricJson.profitEstimate ?? metricJson.profit_estimate)}`
          : "",
      ].filter(Boolean).join("\n\n");
    }
  }

  const rows = getMonthlyFromInput(inputJson);
  if (!rows.length) return "월별 흐름 데이터가 없습니다.";
  const first = rows[0];
  const last = rows[rows.length - 1];
  const line = (label, key) => {
    const diff = toNumber(last[key]) - toNumber(first[key]);
    const rate = toNumber(first[key]) ? (diff / toNumber(first[key])) * 100 : 0;
    return `${label}: ${first.month} ${formatCurrency(first[key])} → ${last.month} ${formatCurrency(last[key])}\n변화: ${diff > 0 ? "+" : ""}${formatCurrency(diff)} (${diff > 0 ? "+" : ""}${rate.toFixed(1)}%)`;
  };
  return [line("매출", "sales"), line("지출", "expenses"), line("손실", "losses")].join("\n\n");
}

function getMonthlyAmountMap(monthly = {}) {
  if (!monthly || typeof monthly !== "object") return {};

  return Object.fromEntries(
    Object.entries(monthly).map(([month, value]) => [
      month,
      toNumber(value?.amount ?? value),
    ])
  );
}

function formatMonthLabel(month = "") {
  const match = String(month).match(/^(\d{4})-(\d{2})/);
  if (!match) return String(month);
  return `${Number(match[2])}월`;
}

function getMonthlyFromInput(inputJson = {}) {
  const input = inputJson && typeof inputJson === "object" ? inputJson : {};
  const salesRows = input.sales_aggregates?.monthly || input.salesAggregates?.monthly || [];
  const expenseRows = input.expense_aggregates?.monthly || input.expenseAggregates?.monthly || [];
  const lossRows = input.loss_aggregates?.monthly || input.lossAggregates?.monthly || [];

  const byMonth = new Map();
  salesRows.forEach((row) => {
    const month = row.month;
    if (!month) return;
    byMonth.set(month, {
      ...(byMonth.get(month) || {}),
      month,
      sales: toNumber(row.sales_amount ?? row.salesAmount),
      orderCount: toNumber(row.order_count ?? row.orderCount),
      averageOrderValue: toNumber(row.average_order_value ?? row.averageOrderValue),
    });
  });
  expenseRows.forEach((row) => {
    const month = row.month;
    if (!month) return;
    byMonth.set(month, {
      ...(byMonth.get(month) || {}),
      month,
      expenses: toNumber(row.expense_amount ?? row.expenseAmount),
    });
  });
  lossRows.forEach((row) => {
    const month = row.month;
    if (!month) return;
    byMonth.set(month, {
      ...(byMonth.get(month) || {}),
      month,
      losses: toNumber(row.loss_amount ?? row.lossAmount),
    });
  });

  return Array.from(byMonth.values())
    .sort((left, right) => String(left.month).localeCompare(String(right.month)))
    .map((row) => ({
      month: row.month,
      monthLabel: formatMonthLabel(row.month),
      sales: row.sales || 0,
      expenses: row.expenses || 0,
      losses: row.losses || 0,
      orderCount: row.orderCount || 0,
      averageOrderValue: row.averageOrderValue || 0,
    }));
}

function buildMonthlyFlowData(metricJson = {}, inputJson = {}) {
  if (!metricJson || typeof metricJson !== "object") return getMonthlyFromInput(inputJson);

  const salesMap = getMonthlyAmountMap(metricJson.salesMonthly || metricJson.sales_monthly);
  const expensesMap = getMonthlyAmountMap(metricJson.expensesMonthly || metricJson.expenses_monthly);
  const lossesMap = getMonthlyAmountMap(metricJson.lossesMonthly || metricJson.losses_monthly);

  const months = Array.from(new Set([
    ...Object.keys(salesMap),
    ...Object.keys(expensesMap),
    ...Object.keys(lossesMap),
  ])).sort((left, right) => left.localeCompare(right));

  if (!months.length) return getMonthlyFromInput(inputJson);

  return months.map((month) => ({
    month,
    monthLabel: formatMonthLabel(month),
    sales: salesMap[month] || 0,
    expenses: expensesMap[month] || 0,
    losses: lossesMap[month] || 0,
  }));
}

function normalizeChecklistItem(item, index = 0) {
  if (item && typeof item === "object") {
    return {
      dayOfWeek: item.dayOfWeek || item.day_of_week || "",
      content: item.content || item.taskDescription || item.task_description || item.taskTitle || item.task_title || "",
      isCompleted: Boolean(item.isCompleted ?? item.is_completed ?? false),
      dayNo: item.dayNo ?? item.day_no ?? index + 1,
      taskTitle: item.taskTitle || item.task_title || "",
      taskDescription: item.taskDescription || item.task_description || "",
      expectedOutput: item.expectedOutput || item.expected_output || "",
      relatedMetric: item.relatedMetric || item.related_metric || "",
      relatedMetricKeys: Array.isArray(item.relatedMetricKeys)
        ? item.relatedMetricKeys
        : Array.isArray(item.related_metric_keys)
          ? item.related_metric_keys
          : [],
    };
  }

  return {
    dayOfWeek: "",
    content: String(item || ""),
    isCompleted: false,
    dayNo: index + 1,
    taskTitle: String(item || ""),
    taskDescription: String(item || ""),
    expectedOutput: "",
    relatedMetric: "",
    relatedMetricKeys: [],
  };
}

function normalizeChecklist(value) {
  if (Array.isArray(value)) return value.map((item, index) => normalizeChecklistItem(item, index));
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) return parsed.map((item, index) => normalizeChecklistItem(item, index));
    } catch {
      return [normalizeChecklistItem(value, 0)];
    }
  }
  return [];
}

function normalizeTasks(tasks = []) {
  if (!Array.isArray(tasks)) return [];

  return tasks.map((task, index) => ({
    taskId: pick(task, "taskId", "task_id", index + 1),
    weekNo: pick(task, "weekNo", "week_no", "-"),
    taskOrder: pick(task, "taskOrder", "task_order", index + 1),
    category: pick(task, "category", "category", "실행"),
    taskTitle: pick(task, "taskTitle", "task_title", "실행 항목"),
    taskContent: pick(task, "taskContent", "task_content", ""),
    expectedResult: pick(task, "expectedResult", "expected_result", ""),
    completionCriteria: pick(task, "completionCriteria", "completion_criteria", ""),
    metric: pick(task, "metric", "metric", ""),
    checklistJson: normalizeChecklist(pick(task, "checklistJson", "checklist_json", [])),
    executed: Boolean(pick(task, "executed", "executed", false)),
  }));
}

function normalizePlans(plans = []) {
  if (!Array.isArray(plans)) return [];

  return plans.map((plan, index) => ({
    planId: pick(plan, "planId", "plan_id", index + 1),
    planName: pick(plan, "planName", "plan_name", "실행계획"),
    planGoal: pick(plan, "planGoal", "plan_goal", ""),
    startDate: pick(plan, "startDate", "start_date", ""),
    endDate: pick(plan, "endDate", "end_date", ""),
    status: pick(plan, "status", "status", "READY"),
    trackingSeedJson: parseMaybeJson(pick(plan, "trackingSeedJson", "tracking_seed_json", null), null),
    tasks: normalizeTasks(pick(plan, "tasks", "tasks", [])),
  }));
}

function buildMetricCards(result) {
  const salesTotal = pick(result, "salesTotal", "sales_total", 0);
  const expenseTotal = pick(result, "expenseTotal", "expense_total", 0);
  const lossTotal = pick(result, "lossTotal", "loss_total", 0);
  const salesCount = pick(result, "salesCount", "sales_count", 0);
  const expenseCount = pick(result, "expenseCount", "expense_count", 0);
  const lossCount = pick(result, "lossCount", "loss_count", 0);
  const profitEstimate = toNumber(salesTotal) - toNumber(expenseTotal) - toNumber(lossTotal);

  return [
    {
      label: "총 매출",
      value: formatCurrency(salesTotal),
      change: `매출 ${formatCount(salesCount)}`,
      tone: "none",
    },
    {
      label: "총 지출",
      value: formatCurrency(expenseTotal),
      change: `지출 ${formatCount(expenseCount)}`,
      tone: "warning",
    },
    {
      label: "총 손실",
      value: formatCurrency(lossTotal),
      change: `손실 ${formatCount(lossCount)}`,
      tone: "danger",
    },
    {
      label: "추정 잔여 이익",
      value: formatCurrency(profitEstimate),
      change: "매출 - 지출 - 손실",
      tone: profitEstimate < 0 ? "danger" : "none",
    },
  ];
}

function buildDetailItems(result, plans = []) {
  const startDate = pick(result, "startDate", "start_date", "");
  const endDate = pick(result, "endDate", "end_date", "");
  const purpose = formatDiagnosisPurpose(pick(result, "purpose", "purpose", ""), "");
  const concern = pick(result, "concern", "concern", "");
  const checkNote = pick(result, "checkNote", "check_note", "");
  const detailJson = parseMaybeJson(pick(result, "detailJson", "detail_json", {}), {}) || {};
  const metricJson = parseMaybeJson(pick(result, "metricJson", "metric_json", {}), {}) || {};
  const inputJson = parseMaybeJson(pick(result, "inputJson", "input_json", {}), {}) || {};
  const diagnosisJson = detailJson?.diagnosis || {};
  const mainIssue = formatBusinessLabel(detailJson?.mainIssue || detailJson?.main_issue || diagnosisJson?.main_problem_type || "", "");
  const keyFindings = Array.isArray(detailJson?.keyFindings)
    ? detailJson.keyFindings
    : Array.isArray(detailJson?.key_findings)
      ? detailJson.key_findings
      : Array.isArray(metricJson?.keyFindings)
        ? metricJson.keyFindings
        : Array.isArray(metricJson?.key_findings)
          ? metricJson.key_findings
          : Array.isArray(diagnosisJson?.key_findings)
            ? diagnosisJson.key_findings
            : [];
  const problemCandidates = Array.isArray(detailJson?.problemCandidates)
    ? detailJson.problemCandidates
    : Array.isArray(detailJson?.problem_candidates)
      ? detailJson.problem_candidates
      : Array.isArray(metricJson?.problemCandidates)
        ? metricJson.problemCandidates
        : Array.isArray(metricJson?.problem_candidates)
          ? metricJson.problem_candidates
          : Array.isArray(diagnosisJson?.problem_candidates)
            ? diagnosisJson.problem_candidates
            : [];
  const selectedProblem = detailJson?.selectedProblem || detailJson?.selected_problem || detailJson?.action_plan || {};
  const selectedProblemId = selectedProblem?.selectedProblemId || selectedProblem?.selected_problem_id || "";
  const firstPlan = plans[0] || {};
  const trackingSeed = firstPlan.trackingSeedJson || {};
  const trackingMetrics = Array.isArray(metricJson?.trackingMetrics)
    ? metricJson.trackingMetrics
    : Array.isArray(metricJson?.tracking_metrics)
      ? metricJson.tracking_metrics
      : Array.isArray(trackingSeed?.trackingMetrics)
        ? trackingSeed.trackingMetrics
        : [];

  return [
    {
      title: "데이터로 확인된 내용",
      content: [
        `분석 기간: ${formatDateRange(startDate, endDate)}`,
        purpose ? `진단 목적: ${purpose}` : "",
        concern ? `사장님 고민: ${formatBusinessLabel(concern, concern)}` : "",
        mainIssue ? `중점 확인 영역: ${mainIssue}` : "",
        checkNote ? `데이터 한계: ${checkNote}` : "",
      ].filter(Boolean).join("\n"),
    },
    {
      title: "핵심 확인 포인트",
      content: formatKeyFindings(keyFindings),
    },
    {
      title: "우선 해결할 문제",
      content: formatProblemCandidates(problemCandidates, selectedProblemId),
    },
    {
      title: "월별 흐름",
      content: buildMonthlyFlowContent(metricJson, inputJson),
    },
    {
      title: "AI 추천 1순위 실행",
      content: [
        firstPlan.planName ? `추천 실행: ${firstPlan.planName}` : "",
        firstPlan.planGoal ? `목표: ${firstPlan.planGoal}` : "",
        trackingSeed.selectedProblem ? `선정 문제: ${trackingSeed.selectedProblem}` : "",
        trackingSeed.reasonForSelection ? `선정 이유: ${trackingSeed.reasonForSelection}` : "",
        trackingSeed.expectedEffect ? `기대 효과: ${trackingSeed.expectedEffect}` : "",
        trackingSeed.caution ? `주의 사항: ${trackingSeed.caution}` : "",
      ].filter(Boolean).join("\n\n") || "추천 실행계획 데이터가 없습니다.",
    },
    {
      title: "실행 계획으로 넘길 항목",
      content: [
        trackingMetrics.length ? "성과 확인 기준 지표" : "성과 확인 기준 지표가 없습니다.",
        formatTrackingMetrics(trackingMetrics),
      ].filter(Boolean).join("\n\n"),
    },
  ];
}

export function mapDiagnosisResultResponse(response = {}) {
  if (!isValidDiagnosisResultResponse(response)) return null;

  response = unwrapDiagnosisResultResponse(response);
  const diagnosisId = pick(response, "diagnosisId", "diagnosis_id", "");
  const businessId = pick(response, "businessId", "business_id", response?.inputJson?.javaLikeInput?.business_context?.business_id || "");
  const diagnosisName = pick(response, "diagnosisName", "diagnosis_name", "AI 진단 결과");
  const startDate = pick(response, "startDate", "start_date", "");
  const endDate = pick(response, "endDate", "end_date", "");
  const oneLine = pick(response, "oneLine", "one_line", "진단 한줄평이 없습니다.");
  const summary = pick(response, "summary", "summary", "진단 요약이 없습니다.");
  const scoreNote = pick(response, "scoreNote", "score_note", "");
  const checkNote = pick(response, "checkNote", "check_note", "");
  const metricJson = parseMaybeJson(pick(response, "metricJson", "metric_json", {}), {});
  const detailJson = parseMaybeJson(pick(response, "detailJson", "detail_json", {}), {});
  const rawJson = parseMaybeJson(pick(response, "rawJson", "raw_json", null), null);
  const inputJson = parseMaybeJson(pick(response, "inputJson", "input_json", null), null);
  const normalizedResponse = {
    ...response,
    metricJson,
    metric_json: metricJson,
    detailJson,
    detail_json: detailJson,
    inputJson,
    input_json: inputJson,
    rawJson,
    raw_json: rawJson,
  };
  const plans = normalizePlans(pick(normalizedResponse, "plans", "plans", []));
  const metricCards = buildMetricCards(normalizedResponse);
  const detailItems = buildDetailItems(normalizedResponse, plans);
  const monthlyFlowData = buildMonthlyFlowData(metricJson, inputJson);

  return {
    ...response,
    id: diagnosisId ? `DIA-${diagnosisId}` : "DIA-UNKNOWN",
    diagnosisId,
    businessId,
    diagnosisName,
    diagnosis_name: diagnosisName,
    status: pick(response, "status", "status", "COMPLETED"),
    step: pick(response, "step", "step", "COMPLETED"),
    periodType: formatDiagnosisPeriodType(pick(response, "periodType", "period_type", ""), ""),
    startDate,
    endDate,
    start_date: startDate,
    end_date: endDate,
    period: formatDateRange(startDate, endDate),
    purpose: formatDiagnosisPurpose(pick(response, "purpose", "purpose", ""), ""),
    concern: pick(response, "concern", "concern", ""),
    salesTotal: pick(response, "salesTotal", "sales_total", 0),
    expenseTotal: pick(response, "expenseTotal", "expense_total", 0),
    lossTotal: pick(response, "lossTotal", "loss_total", 0),
    salesCount: pick(response, "salesCount", "sales_count", 0),
    expenseCount: pick(response, "expenseCount", "expense_count", 0),
    lossCount: pick(response, "lossCount", "loss_count", 0),
    score: pick(response, "score", "score", 0),
    grade: pick(response, "status", "status", "COMPLETED"),
    oneLine,
    one_line: oneLine,
    summary,
    mainSummary: summary,
    scoreNote,
    score_note: scoreNote,
    scoreDescription: scoreNote,
    checkNote,
    check_note: checkNote,
    scoreCheckSummary: checkNote,
    promptVersion: pick(response, "promptVersion", "prompt_version", ""),
    inputJson,
    input_json: inputJson,
    metricJson,
    metric_json: metricCards,
    metrics: metricCards,
    detailJson,
    detail_json: detailItems,
    monthlyFlowData,
    monthly_flow_data: monthlyFlowData,
    rawJson,
    raw_json: rawJson,
    plans,
  };
}

export function formatDiagnosisJson(value) {
  return stringifyJson(value);
}
