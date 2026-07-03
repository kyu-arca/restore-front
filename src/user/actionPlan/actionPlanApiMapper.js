function normalizeChecklistItem(item = {}, index = 0) {
  if (!item || typeof item !== "object") {
    return {
      dayNo: index + 1,
      dayOfWeek: "",
      content: String(item || ""),
      taskTitle: String(item || ""),
      taskDescription: String(item || ""),
      expectedOutput: "",
      isCompleted: false,
    };
  }

  return {
    ...item,
    dayNo: item.dayNo ?? item.day_no ?? index + 1,
    dayOfWeek: item.dayOfWeek || item.day_of_week || "",
    content: item.content || item.taskDescription || item.task_description || item.taskTitle || item.task_title || "",
    taskTitle: item.taskTitle || item.task_title || item.content || "",
    taskDescription: item.taskDescription || item.task_description || item.content || "",
    expectedOutput: item.expectedOutput || item.expected_output || "",
    isCompleted: Boolean(item.isCompleted ?? item.is_completed ?? false),
    completedAt: item.completedAt || item.completed_at || "",
    memo: item.memo || "",
  };
}

function normalizeChecklist(value = [], executed = false) {
  const completeByExecution = (item) => ({
    ...item,
    isCompleted: Boolean(item.isCompleted || item.is_completed || executed),
  });

  if (Array.isArray(value)) {
    return value.map((item, index) => completeByExecution(normalizeChecklistItem(item, index)));
  }

  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      return normalizeChecklist(parsed, executed);
    } catch {
      return value.trim()
        ? [completeByExecution(normalizeChecklistItem(value, 0))]
        : [];
    }
  }

  if (value && typeof value === "object") {
    const dailyTask = value.dailyTask || value.daily_task;
    const base = dailyTask && typeof dailyTask === "object"
      ? {
          ...dailyTask,
          memo: value.memo || value.execution_memo || "",
          executionReview: value.executionReview || value.execution_review || null,
        }
      : value;
    return [completeByExecution(normalizeChecklistItem(base, 0))];
  }

  return [];
}

function normalizeTrackingSeedJson(seed = {}) {
  if (!seed || typeof seed !== "object") return {};
  const actionPlan = seed.actionPlan || seed.action_plan || {};
  const trackingMetrics = seed.trackingMetrics || seed.tracking_metrics || seed.targetMetrics || seed.target_metrics || [];

  return {
    ...seed,
    actionPlan,
    action_plan: actionPlan,
    selectedProblem:
      seed.selectedProblem || seed.selected_problem || actionPlan.selected_problem || actionPlan.selectedProblem || "",
    selectedProblemId:
      seed.selectedProblemId || seed.selected_problem_id || actionPlan.selected_problem_id || actionPlan.selectedProblemId || "",
    reasonForSelection:
      seed.reasonForSelection || seed.reason_for_selection || actionPlan.reason_for_selection || actionPlan.reasonForSelection || "",
    expectedEffect:
      seed.expectedEffect || seed.expected_effect || actionPlan.expected_effect || actionPlan.expectedEffect || "",
    caution:
      seed.caution || actionPlan.caution || "",
    trackingMetrics,
    tracking_metrics: trackingMetrics,
  };
}

export function normalizePlanTaskResponse(task = {}, index = 0) {
  const executed = Boolean(task.executed);
  return {
    ...task,
    taskId: task.taskId || task.task_id || task.id || index + 1,
    weekNo: Number(task.weekNo ?? task.week_no ?? index + 1),
    taskOrder: Number(task.taskOrder ?? task.task_order ?? 1),
    category: task.category || "실행",
    taskTitle: task.taskTitle || task.task_title || task.title || `${index + 1}주차 실행`,
    taskContent: task.taskContent || task.task_content || task.description || "",
    expectedResult: task.expectedResult || task.expected_result || "",
    completionCriteria: task.completionCriteria || task.completion_criteria || "",
    metric: task.metric || "",
    checklistJson: normalizeChecklist(task.checklistJson ?? task.checklist_json, executed),
    executed,
    executedAt: task.executedAt || task.executed_at || "",
    memo: task.memo || "",
  };
}

export function normalizePlanDetailResponse(response = {}) {
  const planId = response.planId || response.plan_id || response.id || "";
  const trackingSeedJson = normalizeTrackingSeedJson(response.trackingSeedJson || response.tracking_seed_json || {});
  const tasks = Array.isArray(response.tasks)
    ? response.tasks.map(normalizePlanTaskResponse).sort((a, b) => a.weekNo - b.weekNo || a.taskOrder - b.taskOrder)
    : [];

  return {
    storageId: String(planId || `${response.diagnosisId || response.diagnosis_id || "DIAG"}-${response.planName || "PLAN"}`),
    source: "backend",
    planId,
    diagnosisId: response.diagnosisId || response.diagnosis_id || "",
    businessId: response.businessId || response.business_id || "",
    diagnosisName: response.diagnosisName || response.diagnosis_name || "AI 진단 결과",
    startDate: response.diagnosisStartDate || response.startDate || response.start_date || "",
    endDate: response.diagnosisEndDate || response.endDate || response.end_date || "",
    oneLine: trackingSeedJson.selectedProblem || response.oneLine || response.one_line || "",
    summary: response.summary || "",
    progress: response.progress || null,
    plan: {
      planId,
      planName: response.planName || response.plan_name || "AI 실행계획",
      planGoal: response.planGoal || response.plan_goal || "",
      startDate: response.startDate || response.start_date || "",
      endDate: response.endDate || response.end_date || "",
      status: response.status || "READY",
      trackingSeedJson,
      tasks,
    },
  };
}

export function normalizePlanListResponse(item = {}, index = 0) {
  return {
    ...item,
    listId: String(item.planId || item.plan_id || item.id || index),
    planId: item.planId || item.plan_id || item.id || "",
    diagnosisId: item.diagnosisId || item.diagnosis_id || "",
    businessId: item.businessId || item.business_id || "",
    title: item.planName || item.plan_name || "AI 실행계획",
    goal: item.planGoal || item.plan_goal || "진단 결과를 바탕으로 실행할 계획입니다.",
    period: item.startDate && item.endDate ? `${item.startDate} ~ ${item.endDate}` : "기간 미확인",
    status: item.status || "READY",
    taskCount: item.taskCount || item.task_count || 4,
    checklistCount: Number(item.totalChecklistCount ?? item.total_checklist_count ?? 0),
    completedCount: Number(item.completedChecklistCount ?? item.completed_checklist_count ?? 0),
    progress: Number(item.progress ?? 0),
    diagnosisName: item.diagnosisName || item.diagnosis_name || "AI 진단 결과",
    source: "backend",
  };
}
