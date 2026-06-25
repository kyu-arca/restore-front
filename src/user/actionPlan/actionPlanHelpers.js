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

export function getRecommendedTaskGroups(tasks) {
  const weekTasks = [tasks[0], tasks[1], tasks[2], tasks[3]].filter(Boolean);

  return [0, 1, 2, 3].map((index) => {
    const task = weekTasks[index];
    return {
      key: `recommend-week${index + 1}`,
      title: `${index + 1}주차`,
      period: recommendedWeekPeriods[index],
      goal: task?.weekGoal || recommendedWeekDefaultGoals[index],
      tasks: task ? [task] : [],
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
