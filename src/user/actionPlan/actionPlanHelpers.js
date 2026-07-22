import {
  defaultChecklistWeekdays,
  planCalendarDays,
  planTwoWeekPeriods,
  planWeekPeriods,
  recommendedWeekDefaultGoals,
  recommendedWeekPeriods,
} from "./actionPlanUiData";

const EXECUTION_ORDER_LABELS = [
  "첫 번째",
  "두 번째",
  "세 번째",
  "네 번째",
  "다섯 번째",
  "여섯 번째",
  "일곱 번째",
  "여덟 번째",
  "아홉 번째",
  "열 번째",
  "열한 번째",
  "열두 번째",
];

export function formatActionPlanPeriod(startDate, endDate) {
  if (startDate && endDate) return `${startDate} ~ ${endDate}`;
  if (startDate) return `${startDate} ~`;
  if (endDate) return `~ ${endDate}`;
  return "기간 미확인";
}

export function formatActionPlanStatus(
  status = "",
  startDate = "",
  endDate = "",
  baseDate = new Date(),
) {
  const normalizedStatus = String(status || "").toUpperCase();
  if (normalizedStatus === "DONE" || normalizedStatus === "COMPLETED")
    return "완료";
  if (normalizedStatus === "CANCELLED") return "취소";

  const start = toLocalDateOnly(startDate);
  const end = toLocalDateOnly(endDate);
  const today = toLocalDateOnly(baseDate);

  if (start && today && today < start) return "진행 예정";
  if (end && today && today > end) return "기간 종료";
  if (start && end && today && today >= start && today <= end) return "진행 중";

  if (normalizedStatus === "IN_PROGRESS") return "진행 중";
  if (normalizedStatus === "READY") return "진행 예정";
  return "상태 확인 필요";
}

export function getExecutionOrderLabel(order) {
  const number = Number(order);
  if (!Number.isFinite(number) || number < 1) return "실행";
  return `${EXECUTION_ORDER_LABELS[number - 1] || `${number}번째`} 실행`;
}

export function getActionPlanSummary(payload, fallbackSummary) {
  if (!payload) return { total: 0, completed: 0, progress: 0 };

  if (payload.progress) {
    return {
      total: Number(payload.progress.totalChecklistCount || 0),
      completed: Number(payload.progress.completedChecklistCount || 0),
      progress: Number(payload.progress.progress || 0),
    };
  }

  return typeof fallbackSummary === "function"
    ? fallbackSummary(payload)
    : { total: 0, completed: 0, progress: 0 };
}

export function buildDailyRoutinesForPlan(plan = {}, trackingSeed = {}) {
  let normalizedTrackingSeed = trackingSeed;
  if (typeof normalizedTrackingSeed === "string") {
    try {
      normalizedTrackingSeed = JSON.parse(normalizedTrackingSeed);
    } catch {
      normalizedTrackingSeed = {};
    }
  }
  if (!normalizedTrackingSeed || typeof normalizedTrackingSeed !== "object") {
    normalizedTrackingSeed = {};
  }

  let actionPlan =
    normalizedTrackingSeed.actionPlan ||
    normalizedTrackingSeed.action_plan ||
    {};
  if (typeof actionPlan === "string") {
    try {
      actionPlan = JSON.parse(actionPlan);
    } catch {
      actionPlan = {};
    }
  }

  const source =
    normalizedTrackingSeed.dailyRoutines ||
    normalizedTrackingSeed.daily_routines ||
    actionPlan.dailyRoutines ||
    actionPlan.daily_routines ||
    plan.dailyRoutines ||
    plan.daily_routines;

  if (Array.isArray(source) && source.length) {
    return source.slice(0, 3).map((item, index) => {
      if (!item || typeof item !== "object") {
        return {
          title: `운영 루틴 ${index + 1}`,
          content: String(item || ""),
          reason: "",
          isFallback: false,
        };
      }

      return {
        title:
          item.title ||
          item.routineTitle ||
          item.routine_title ||
          `운영 루틴 ${index + 1}`,
        content:
          item.content ||
          item.routineContent ||
          item.routine_content ||
          item.description ||
          "",
        reason: item.reason || item.routineReason || item.routine_reason || "",
        isFallback: false,
      };
    });
  }

  return [];
}

export function normalizeChecklistForDisplay(task, closedDays = []) {
  const baseChecklist = Array.isArray(task?.checklist) ? task.checklist : [];

  return baseChecklist
    .map((item, index) => {
      const dayOfWeek =
        typeof item === "object" && item !== null
          ? item.dayOfWeek ||
            defaultChecklistWeekdays[index % defaultChecklistWeekdays.length]
          : defaultChecklistWeekdays[index % defaultChecklistWeekdays.length];
      return {
        id: item?.id || `${task?.id || "TASK"}-${index + 1}`,
        dayOfWeek,
        label: item?.label || `${dayOfWeek}요일`,
        content: item?.content || String(item || ""),
        isCompleted: Boolean(item?.isCompleted),
      };
    })
    .filter((item) => !closedDays.includes(item.dayOfWeek));
}

export function getChecklistProgressFromItems(items = []) {
  const total = items.length;
  const completed = items.filter((item) => item.isCompleted).length;
  const status =
    completed === 0 ? "진행 전" : completed === total ? "완료" : "진행 중";
  return {
    total,
    completed,
    remaining: total - completed,
    percent: total ? Math.round((completed / total) * 100) : 0,
    status,
  };
}

export function getChecklistItemsForTask(task = {}) {
  if (Array.isArray(task.checklistJson) && task.checklistJson.length) {
    return task.checklistJson;
  }

  return [
    {
      dayNo: task.taskOrder || 1,
      dayOfWeek: "",
      taskTitle: task.taskTitle,
      content: task.taskContent,
      expectedOutput: task.expectedResult,
      isCompleted: Boolean(task.executed),
    },
  ];
}

function normalizeChecklistText(value = "") {
  return String(value || "")
    .replace(/\s+/g, " ")
    .trim();
}

export function getChecklistItemDisplay(task = {}, item = {}) {
  const taskTitle = normalizeChecklistText(
    task.taskTitle || task.task_title || "",
  );
  const taskContent = normalizeChecklistText(
    task.taskContent || task.task_content || "",
  );
  const rawTitle = normalizeChecklistText(
    item.taskTitle ||
      item.task_title ||
      item.title ||
      item.content ||
      taskTitle ||
      "실행 여부 체크",
  );
  const rawContent = normalizeChecklistText(
    item.taskDescription ||
      item.task_description ||
      item.description ||
      item.content ||
      taskContent ||
      "",
  );
  const expectedOutput =
    item.expectedOutput ||
    item.expected_output ||
    task.expectedResult ||
    task.expected_result ||
    "";

  const duplicatedTitle = Boolean(taskTitle) && rawTitle === taskTitle;
  const duplicatedContent = Boolean(taskContent) && rawContent === taskContent;
  const shouldCompact = duplicatedTitle && (!rawContent || duplicatedContent);

  return {
    title: shouldCompact ? "실행 여부 체크" : rawTitle,
    content: shouldCompact ? "" : rawContent,
    expectedOutput,
  };
}

export function getWeekChecklistSummary(tasks = [], isCompletedResolver) {
  const summary = tasks.reduce(
    (acc, task) => {
      const checklistItems = getChecklistItemsForTask(task);

      checklistItems.forEach((item, index) => {
        acc.total += 1;
        const resolved =
          typeof isCompletedResolver === "function"
            ? isCompletedResolver(task, item, index)
            : Boolean(item.isCompleted);
        if (resolved) acc.completed += 1;
      });

      return acc;
    },
    { executionCount: tasks.length, total: 0, completed: 0 },
  );

  return {
    ...summary,
    text: `${summary.executionCount}개 실행 묶음 · 체크 ${summary.completed}/${summary.total}개`,
  };
}

export function getTaskGroupForDate(format, date, tasks) {
  const planGroups = getPlanGroups(format);
  const taskGroups = getRecommendedTaskGroups(tasks);

  const planGroupIndex = planGroups.findIndex((group) =>
    group.days.includes(date),
  );
  if (planGroupIndex < 0) {
    return { title: "선택한 기간", period: date, tasks: [] };
  }

  return (
    taskGroups[planGroupIndex] || {
      title: planGroups[planGroupIndex].title,
      period: planGroups[planGroupIndex].period,
      tasks: [],
    }
  );
}

export function getRecommendedTaskGroups(tasks = []) {
  const grouped = new Map();

  tasks.forEach((task, index) => {
    if (!task) return;
    const weekNo = Number(
      task.weekNo ?? task.week_no ?? Math.floor(index / 3) + 1,
    );
    const safeWeekNo =
      Number.isFinite(weekNo) && weekNo > 0 ? Math.min(4, weekNo) : 1;
    if (!grouped.has(safeWeekNo)) grouped.set(safeWeekNo, []);
    grouped.get(safeWeekNo).push(task);
  });

  return [0, 1, 2, 3].map((index) => {
    const weekNo = index + 1;
    const weekTasks = (grouped.get(weekNo) || []).sort(
      (a, b) =>
        Number(a.taskOrder ?? a.task_order ?? 0) -
        Number(b.taskOrder ?? b.task_order ?? 0),
    );
    const firstTask = weekTasks[0];
    return {
      key: `recommend-week${weekNo}`,
      title: `${weekNo}주차`,
      period: recommendedWeekPeriods[index],
      goal:
        firstTask?.weekGoal ||
        firstTask?.weeklyGoal ||
        recommendedWeekDefaultGoals[index],
      tasks: weekTasks,
    };
  });
}

export function getPlanGroups(format) {
  if (format === "2주차 단위") {
    return planTwoWeekPeriods.map((item) => ({
      key: item.key,
      title: item.title,
      period: item.period,
      days: planCalendarDays.slice(item.start, item.end),
    }));
  }
  return [0, 1, 2, 3].map((index) => ({
    key: `week${index + 1}`,
    title: `${index + 1}주차`,
    period: planWeekPeriods[index],
    days: planCalendarDays.slice(index * 7, index * 7 + 7),
  }));
}

export function getWeeklyCompletionCriteria(task) {
  if (task.completionCriteria) return task.completionCriteria;
  if (task.completion) return task.completion;
  if (task.title.includes("손실") || task.category.includes("재고"))
    return "운영 손실 상위 품목과 처리 상태를 정리";
  if (task.title.includes("원가") || task.title.includes("저수익"))
    return "확인 대상 상품과 기준 수치를 기록";
  if (task.category.includes("분석")) return "확인 지표를 장부에 기록";
  return "이번 주 안에 실행 여부와 다음 확인 항목을 기록";
}

export function getWeeklyCheckMetric(task) {
  if (Array.isArray(task.compareItems) && task.compareItems.length > 0)
    return task.compareItems.join(" · ");
  if (task.metric) return task.metric;
  if (task.title.includes("손실") || task.category.includes("재고"))
    return "운영 손실액 · 손실 수량";
  if (task.title.includes("원가") || task.title.includes("저수익"))
    return "상품별 판매액";
  return task.expected;
}

function toLocalDateOnly(value) {
  if (!value) return null;

  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return new Date(value.getFullYear(), value.getMonth(), value.getDate());
  }

  const matched = String(value).match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!matched) return null;

  const [, year, month, day] = matched;
  return new Date(Number(year), Number(month) - 1, Number(day));
}

export function getCurrentPlanWeekNo(
  startDate,
  endDate,
  baseDate = new Date(),
) {
  const start = toLocalDateOnly(startDate);
  const end = toLocalDateOnly(endDate);
  const today = toLocalDateOnly(baseDate);

  if (!start || !end || !today) return null;
  if (today < start) return null;
  if (today > end) return null;

  const diffDays = Math.floor(
    (today.getTime() - start.getTime()) / (24 * 60 * 60 * 1000),
  );
  return Math.min(4, Math.floor(diffDays / 7) + 1);
}

export function getPlanWeekLockMessage(
  weekNo,
  currentWeekNo,
  startDate,
  endDate,
) {
  const week = Number(weekNo);

  if (!currentWeekNo) {
    const start = toLocalDateOnly(startDate);
    const end = toLocalDateOnly(endDate);
    const today = toLocalDateOnly(new Date());

    if (start && today && today < start)
      return "계획 시작일 이후 체크할 수 있습니다.";
    if (end && today && today > end)
      return "실행 기간이 지난 계획은 수정할 수 없습니다.";
    return "실행 기간 정보 확인 후 체크할 수 있습니다.";
  }

  if (week === currentWeekNo) return "";
  if (week < currentWeekNo) return "지난 주차는 수정할 수 없습니다.";
  return "해당 주차가 시작되면 체크할 수 있습니다.";
}

const WEEKDAY_LABELS = [
  "일요일",
  "월요일",
  "화요일",
  "수요일",
  "목요일",
  "금요일",
  "토요일",
];

const WEEKDAY_ALIASES = {
  일: 0,
  일요일: 0,
  SUNDAY: 0,
  SUN: 0,
  월: 1,
  월요일: 1,
  MONDAY: 1,
  MON: 1,
  화: 2,
  화요일: 2,
  TUESDAY: 2,
  TUE: 2,
  수: 3,
  수요일: 3,
  WEDNESDAY: 3,
  WED: 3,
  목: 4,
  목요일: 4,
  THURSDAY: 4,
  THU: 4,
  금: 5,
  금요일: 5,
  FRIDAY: 5,
  FRI: 5,
  토: 6,
  토요일: 6,
  SATURDAY: 6,
  SAT: 6,
};

function addLocalDays(date, days) {
  const next = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  next.setDate(next.getDate() + days);
  return next;
}

function getWeekdayIndex(value) {
  const raw = String(value || "").trim();
  if (!raw) return null;
  return WEEKDAY_ALIASES[raw] ?? WEEKDAY_ALIASES[raw.toUpperCase()] ?? null;
}

export function formatChecklistWeekdayLabel(value, fallback = "") {
  const index = getWeekdayIndex(value);
  if (index !== null) return WEEKDAY_LABELS[index];
  return String(value || fallback || "").trim();
}

export function resolveChecklistExecutionDate({
  planStartDate,
  weekNo,
  item = {},
  itemIndex = 0,
}) {
  const explicitDate = toLocalDateOnly(
    item.date ||
      item.executionDate ||
      item.execution_date ||
      item.scheduledDate ||
      item.scheduled_date,
  );
  if (explicitDate) return explicitDate;

  const planStart = toLocalDateOnly(planStartDate);
  const normalizedWeekNo = Number(weekNo);
  if (!planStart || !Number.isFinite(normalizedWeekNo) || normalizedWeekNo < 1) {
    return null;
  }

  const weekStart = addLocalDays(planStart, (normalizedWeekNo - 1) * 7);
  const weekdayIndex = getWeekdayIndex(
    item.dayOfWeek ||
      item.day_of_week ||
      item.weekday ||
      item.dayLabel ||
      item.day_label ||
      item.label,
  );

  if (weekdayIndex !== null) {
    const offset = (weekdayIndex - weekStart.getDay() + 7) % 7;
    return addLocalDays(weekStart, offset);
  }

  const dayNo = Number(item.dayNo ?? item.day_no ?? itemIndex + 1);
  const fallbackOffset = Number.isFinite(dayNo)
    ? Math.min(6, Math.max(0, dayNo - 1))
    : Math.min(6, Math.max(0, itemIndex));
  return addLocalDays(weekStart, fallbackOffset);
}

export function getChecklistEditPolicy({
  planStartDate,
  planEndDate,
  weekNo,
  item = {},
  itemIndex = 0,
  baseDate = new Date(),
}) {
  const currentWeekNo = getCurrentPlanWeekNo(
    planStartDate,
    planEndDate,
    baseDate,
  );
  const weekMessage = getPlanWeekLockMessage(
    weekNo,
    currentWeekNo,
    planStartDate,
    planEndDate,
  );
  const executionDate = resolveChecklistExecutionDate({
    planStartDate,
    weekNo,
    item,
    itemIndex,
  });
  const rawWeekday =
    item.dayOfWeek ||
    item.day_of_week ||
    item.weekday ||
    item.dayLabel ||
    item.day_label ||
    item.label;
  const label = formatChecklistWeekdayLabel(
    rawWeekday,
    executionDate ? WEEKDAY_LABELS[executionDate.getDay()] : "",
  );

  if (weekMessage) {
    return { editable: false, message: weekMessage, executionDate, label };
  }

  const today = toLocalDateOnly(baseDate);
  if (executionDate && today && executionDate > today) {
    return {
      editable: false,
      message: `${label || "해당 요일"} 계획은 실행일이 된 뒤 체크할 수 있습니다.`,
      executionDate,
      label,
    };
  }

  return { editable: true, message: "", executionDate, label };
}

export function getCurrentWeekChecklistEditPolicy({
  currentWeekNo,
  weekNo,
  item = {},
  itemIndex = 0,
  baseDate = new Date(),
}) {
  const normalizedCurrentWeekNo = Number(currentWeekNo);
  const normalizedWeekNo = Number(weekNo);
  const rawWeekday =
    item.dayOfWeek ||
    item.day_of_week ||
    item.weekday ||
    item.dayLabel ||
    item.day_label ||
    item.label;
  const explicitWeekdayIndex = getWeekdayIndex(rawWeekday);
  const fallbackDayNo = Number(item.dayNo ?? item.day_no ?? itemIndex + 1);
  const fallbackWeekdayIndex = Number.isFinite(fallbackDayNo)
    ? Math.min(7, Math.max(1, fallbackDayNo)) % 7
    : null;
  const weekdayIndex =
    explicitWeekdayIndex !== null ? explicitWeekdayIndex : fallbackWeekdayIndex;
  const label =
    formatChecklistWeekdayLabel(rawWeekday) ||
    (weekdayIndex !== null ? WEEKDAY_LABELS[weekdayIndex] : "");

  if (
    !Number.isFinite(normalizedCurrentWeekNo) ||
    !Number.isFinite(normalizedWeekNo)
  ) {
    return {
      editable: false,
      message: "실행 주차 정보 확인 후 체크할 수 있습니다.",
      label,
    };
  }

  if (normalizedWeekNo < normalizedCurrentWeekNo) {
    return { editable: false, message: "지난 주차는 수정할 수 없습니다.", label };
  }
  if (normalizedWeekNo > normalizedCurrentWeekNo) {
    return {
      editable: false,
      message: "해당 주차가 시작되면 체크할 수 있습니다.",
      label,
    };
  }

  const today = toLocalDateOnly(baseDate);
  if (!today || weekdayIndex === null) {
    return { editable: true, message: "", label };
  }

  const todayMondayBased = today.getDay() === 0 ? 7 : today.getDay();
  const targetMondayBased = weekdayIndex === 0 ? 7 : weekdayIndex;
  if (targetMondayBased > todayMondayBased) {
    return {
      editable: false,
      message: `${label || "해당 요일"} 계획은 실행일이 된 뒤 체크할 수 있습니다.`,
      label,
    };
  }

  return { editable: true, message: "", label };
}

export function isEditablePlanWeek(weekNo, currentWeekNo) {
  return Number(weekNo) === Number(currentWeekNo);
}
