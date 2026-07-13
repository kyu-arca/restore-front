import {
  buildFallbackChecklist,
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

function getTrackingMetrics(plan = {}) {
  const seed = plan.trackingSeedJson || {};
  return Array.isArray(seed.trackingMetrics)
    ? seed.trackingMetrics
    : Array.isArray(seed.tracking_metrics)
      ? seed.tracking_metrics
      : [];
}

export function buildDailyRoutinesForPlan(plan = {}, trackingSeed = {}) {
  const actionPlan = trackingSeed.actionPlan || trackingSeed.action_plan || {};
  const source =
    trackingSeed.dailyRoutines ||
    trackingSeed.daily_routines ||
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

  const selectedProblem = trackingSeed.selectedProblem || "선정된 문제";
  const metrics = getTrackingMetrics(plan);
  const mainMetric =
    metrics[0]?.metric_name || metrics[0]?.metricName || "주요 변화";

  return [
    {
      title: "마감 전 기록",
      content: `${selectedProblem}와 관련된 판매량, 남은 수량, 폐기 또는 손실 금액을 마감 전에 간단히 기록합니다.`,
      reason:
        "매일 같은 기준으로 기록해야 실행 전후 변화를 비교할 수 있습니다.",
      isFallback: true,
    },
    {
      title: "다음 영업일 준비량 조정",
      content:
        "오늘 기록한 판매량과 남은 수량을 보고 다음 영업일의 준비량이나 발주량을 한 번 조정합니다.",
      reason:
        "판매 기회를 놓치지 않으면서 과다 준비를 줄이기 위한 기본 루틴입니다.",
      isFallback: true,
    },
    {
      title: "변화 확인",
      content: `${mainMetric}이 계획한 방향으로 움직이는지 하루 단위로 짧게 확인합니다.`,
      reason:
        "주차별 실행계획이 실제 운영 변화로 이어지는지 빠르게 확인하기 위함입니다.",
      isFallback: true,
    },
  ];
}

export function normalizeChecklistForDisplay(task, closedDays = []) {
  const baseChecklist =
    Array.isArray(task?.checklist) && task.checklist.length > 0
      ? task.checklist
      : buildFallbackChecklist(task);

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
        content: item?.content || String(item || "확인할 내용을 기록합니다."),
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

export function isEditablePlanWeek(weekNo, currentWeekNo) {
  return Number(weekNo) === Number(currentWeekNo);
}
