import {
  buildFallbackChecklist,
  defaultChecklistWeekdays,
  planCalendarDays,
  planTwoWeekPeriods,
  planWeekPeriods,
  recommendedWeekDefaultGoals,
  recommendedWeekPeriods,
} from "./actionPlanUiData";

export function normalizeChecklistForDisplay(task, closedDays = []) {
  const baseChecklist = Array.isArray(task?.checklist) && task.checklist.length > 0 ? task.checklist : buildFallbackChecklist(task);

  return baseChecklist
    .map((item, index) => {
      const dayOfWeek = typeof item === "object" && item !== null
        ? item.dayOfWeek || defaultChecklistWeekdays[index % defaultChecklistWeekdays.length]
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
  const status = completed === 0 ? "진행 전" : completed === total ? "완료" : "진행 중";
  return { total, completed, remaining: total - completed, percent: total ? Math.round((completed / total) * 100) : 0, status };
}

export function getTaskGroupForDate(format, date, tasks) {
  const planGroups = getPlanGroups(format);
  const taskGroups = getRecommendedTaskGroups(tasks);

  const planGroupIndex = planGroups.findIndex((group) => group.days.includes(date));
  if (planGroupIndex < 0) {
    return { title: "선택한 기간", period: date, tasks: [] };
  }

  return taskGroups[planGroupIndex] || {
    title: planGroups[planGroupIndex].title,
    period: planGroups[planGroupIndex].period,
    tasks: [],
  };
}

export function getRecommendedTaskGroups(tasks = []) {
  const grouped = new Map();

  tasks.forEach((task, index) => {
    if (!task) return;
    const weekNo = Number(task.weekNo ?? task.week_no ?? Math.floor(index / 3) + 1);
    const safeWeekNo = Number.isFinite(weekNo) && weekNo > 0 ? Math.min(4, weekNo) : 1;
    if (!grouped.has(safeWeekNo)) grouped.set(safeWeekNo, []);
    grouped.get(safeWeekNo).push(task);
  });

  return [0, 1, 2, 3].map((index) => {
    const weekNo = index + 1;
    const weekTasks = (grouped.get(weekNo) || []).sort((a, b) => Number(a.taskOrder ?? a.task_order ?? 0) - Number(b.taskOrder ?? b.task_order ?? 0));
    const firstTask = weekTasks[0];
    return {
      key: `recommend-week${weekNo}`,
      title: `${weekNo}주차`,
      period: recommendedWeekPeriods[index],
      goal: firstTask?.weekGoal || firstTask?.weeklyGoal || recommendedWeekDefaultGoals[index],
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
  if (task.title.includes("손실") || task.category.includes("재고")) return "운영 손실 상위 품목과 처리 상태를 정리";
  if (task.title.includes("원가") || task.title.includes("저수익")) return "확인 대상 상품과 기준 수치를 기록";
  if (task.category.includes("분석")) return "확인 지표를 장부에 기록";
  return "이번 주 안에 실행 여부와 다음 확인 항목을 기록";
}

export function getWeeklyCheckMetric(task) {
  if (Array.isArray(task.compareItems) && task.compareItems.length > 0) return task.compareItems.join(" · ");
  if (task.metric) return task.metric;
  if (task.title.includes("손실") || task.category.includes("재고")) return "운영 손실액 · 손실 수량";
  if (task.title.includes("원가") || task.title.includes("저수익")) return "상품별 판매액";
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

export function getCurrentPlanWeekNo(startDate, endDate, baseDate = new Date()) {
  const start = toLocalDateOnly(startDate);
  const end = toLocalDateOnly(endDate);
  const today = toLocalDateOnly(baseDate);

  if (!start || !end || !today) return null;
  if (today < start) return null;
  if (today > end) return null;

  const diffDays = Math.floor((today.getTime() - start.getTime()) / (24 * 60 * 60 * 1000));
  return Math.min(4, Math.floor(diffDays / 7) + 1);
}

export function getPlanWeekLockMessage(weekNo, currentWeekNo, startDate, endDate) {
  const week = Number(weekNo);

  if (!currentWeekNo) {
    const start = toLocalDateOnly(startDate);
    const end = toLocalDateOnly(endDate);
    const today = toLocalDateOnly(new Date());

    if (start && today && today < start) return '계획 시작일 이후 체크할 수 있습니다.';
    if (end && today && today > end) return '실행 기간이 지난 계획은 수정할 수 없습니다.';
    return '실행 기간 정보 확인 후 체크할 수 있습니다.';
  }

  if (week === currentWeekNo) return '';
  if (week < currentWeekNo) return '지난 주차는 수정할 수 없습니다.';
  return '해당 주차가 시작되면 체크할 수 있습니다.';
}

export function isEditablePlanWeek(weekNo, currentWeekNo) {
  return Number(weekNo) === Number(currentWeekNo);
}

