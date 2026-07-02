import { readJsonStorage, writeJsonStorage } from "../../common/storage";

export const ACTION_PLAN_HISTORY_STORAGE_KEY = "restore-action-plan-history-list";
export const ACTION_PLAN_EXECUTION_STORAGE_KEY = "restore-action-plan-execution-state";
export const SELECTED_ACTION_PLAN_HISTORY_KEY = "restore-selected-action-plan-history";

function normalizeId(value, fallback = "") {
  return String(value ?? fallback ?? "").trim();
}

export function getPlanStorageId(payload = {}) {
  const plan = payload.plan || payload;
  const diagnosisId = normalizeId(payload.diagnosisId || payload.diagnosis_id || plan.diagnosisId || plan.diagnosis_id, "NO-DIAGNOSIS");
  const planId = normalizeId(plan.planId || plan.plan_id || plan.id, "");
  const planName = normalizeId(plan.planName || plan.plan_name || plan.title, "PLAN");
  const startDate = normalizeId(plan.startDate || plan.start_date, "");
  return planId || `${diagnosisId}-${planName}-${startDate}`;
}

function normalizeChecklist(item = {}, index = 0) {
  if (item && typeof item === "object") {
    return {
      ...item,
      dayOfWeek: item.dayOfWeek || item.day_of_week || "",
      dayNo: item.dayNo ?? item.day_no ?? index + 1,
      content: item.content || item.taskDescription || item.task_description || item.taskTitle || item.task_title || "",
      taskTitle: item.taskTitle || item.task_title || item.content || "",
      taskDescription: item.taskDescription || item.task_description || item.content || "",
      expectedOutput: item.expectedOutput || item.expected_output || "",
      isCompleted: Boolean(item.isCompleted ?? item.is_completed ?? false),
    };
  }

  return {
    dayOfWeek: "",
    dayNo: index + 1,
    content: String(item || ""),
    taskTitle: String(item || ""),
    taskDescription: String(item || ""),
    expectedOutput: "",
    isCompleted: false,
  };
}

function normalizeTask(task = {}, index = 0) {
  const checklist = task.checklistJson ?? task.checklist_json ?? task.checklist ?? [];
  return {
    ...task,
    taskId: task.taskId || task.task_id || task.id || index + 1,
    weekNo: Number(task.weekNo ?? task.week_no ?? index + 1),
    taskOrder: Number(task.taskOrder ?? task.task_order ?? 1),
    taskTitle: task.taskTitle || task.task_title || task.title || `${index + 1}주차 실행`,
    taskContent: task.taskContent || task.task_content || task.description || "",
    expectedResult: task.expectedResult || task.expected_result || task.weekGoal || "",
    completionCriteria: task.completionCriteria || task.completion_criteria || "",
    metric: task.metric || "",
    checklistJson: Array.isArray(checklist)
      ? checklist.map(normalizeChecklist)
      : [],
  };
}

export function normalizePlanPayloadForStorage(payload = {}) {
  const plan = payload.plan || payload;
  const tasks = Array.isArray(plan.tasks)
    ? plan.tasks.map(normalizeTask).sort((a, b) => a.weekNo - b.weekNo || a.taskOrder - b.taskOrder)
    : [];

  return {
    ...payload,
    storageId: getPlanStorageId(payload),
    savedAt: payload.savedAt || new Date().toISOString(),
    diagnosisId: payload.diagnosisId || payload.diagnosis_id || "",
    diagnosisName: payload.diagnosisName || payload.diagnosis_name || "AI 진단 결과",
    startDate: payload.startDate || payload.start_date || "",
    endDate: payload.endDate || payload.end_date || "",
    oneLine: payload.oneLine || payload.one_line || "",
    summary: payload.summary || "",
    plan: {
      ...plan,
      planId: plan.planId || plan.plan_id || plan.id || "",
      planName: plan.planName || plan.plan_name || plan.title || "AI 실행계획",
      planGoal: plan.planGoal || plan.plan_goal || plan.goal || "",
      startDate: plan.startDate || plan.start_date || "",
      endDate: plan.endDate || plan.end_date || "",
      status: plan.status || "READY",
      trackingSeedJson: plan.trackingSeedJson || plan.tracking_seed_json || {},
      tasks,
    },
  };
}

export function readActionPlanHistory() {
  const list = readJsonStorage(ACTION_PLAN_HISTORY_STORAGE_KEY, []);
  return Array.isArray(list) ? list : [];
}

export function writeActionPlanHistory(list = []) {
  writeJsonStorage(ACTION_PLAN_HISTORY_STORAGE_KEY, Array.isArray(list) ? list : []);
}

export function upsertActionPlanHistory(payload = {}) {
  const normalized = normalizePlanPayloadForStorage(payload);
  const list = readActionPlanHistory();
  const nextList = [
    normalized,
    ...list.filter((item) => getPlanStorageId(item) !== normalized.storageId),
  ].slice(0, 30);

  writeActionPlanHistory(nextList);
  return normalized;
}

export function readSelectedActionPlanHistory() {
  return readJsonStorage(SELECTED_ACTION_PLAN_HISTORY_KEY, null);
}

export function writeSelectedActionPlanHistory(payload) {
  writeJsonStorage(SELECTED_ACTION_PLAN_HISTORY_KEY, payload);
}

export function readExecutionState() {
  const value = readJsonStorage(ACTION_PLAN_EXECUTION_STORAGE_KEY, {});
  return value && typeof value === "object" ? value : {};
}

export function writeExecutionState(value = {}) {
  writeJsonStorage(ACTION_PLAN_EXECUTION_STORAGE_KEY, value);
}

export function getChecklistExecutionKey(planStorageId, taskId, dayNo) {
  return `${planStorageId}::${taskId}::${dayNo}`;
}

export function isChecklistCompleted(planStorageId, taskId, dayNo) {
  const state = readExecutionState();
  return Boolean(state[getChecklistExecutionKey(planStorageId, taskId, dayNo)]?.isCompleted);
}

export function toggleChecklistCompleted(planStorageId, taskId, dayNo, nextCompleted) {
  const state = readExecutionState();
  const key = getChecklistExecutionKey(planStorageId, taskId, dayNo);
  state[key] = {
    isCompleted: Boolean(nextCompleted),
    updatedAt: new Date().toISOString(),
  };
  writeExecutionState(state);
  return state;
}

export function getPlanExecutionSummary(payload = {}) {
  const normalized = normalizePlanPayloadForStorage(payload);
  const planStorageId = normalized.storageId;
  const state = readExecutionState();

  let total = 0;
  let completed = 0;

  (normalized.plan.tasks || []).forEach((task) => {
    (task.checklistJson || []).forEach((item, index) => {
      total += 1;
      const dayNo = item.dayNo ?? index + 1;
      const key = getChecklistExecutionKey(planStorageId, task.taskId, dayNo);
      if (state[key]?.isCompleted || item.isCompleted) completed += 1;
    });
  });

  return {
    total,
    completed,
    progress: total ? Math.round((completed / total) * 100) : 0,
  };
}
