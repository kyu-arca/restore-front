import { useMemo } from "react";
import { defaultChecklistWeekdays } from "./actionPlanUiData";
import { getTaskGroupForDate } from "./components";

export default function usePlanChecklistState({
  activeBusinessData,
  activeClosedDays,
  activeRecommendedTasks,
  assignmentModal,
  assignments,
  checklistCompletionMap,
  planConfig,
  savedPlan,
  selectedPlanHistory,
  selectedTaskIds,
}) {
  const getChecklistItemKey = (taskId, checklistItemId) =>
    `${taskId}::${checklistItemId}`;

  const getChecklistItemsByOpenDays = (task) => {
    const baseChecklist = Array.isArray(task?.checklist) ? task.checklist : [];

    return baseChecklist
      .map((item, index) => {
        const dayOfWeek =
          typeof item === "object" && item !== null
            ? item.dayOfWeek ||
              defaultChecklistWeekdays[index % defaultChecklistWeekdays.length]
            : defaultChecklistWeekdays[index % defaultChecklistWeekdays.length];
        const id = item?.id || `${task?.id || "TASK"}-${index + 1}`;
        const key = getChecklistItemKey(task?.id || "TASK", id);
        return {
          id,
          taskId: task?.id || "TASK",
          dayOfWeek,
          label: item?.label || `${dayOfWeek}요일`,
          content: item?.content || String(item || ""),
          isCompleted:
            checklistCompletionMap[key] ?? Boolean(item?.isCompleted),
        };
      })
      .filter((item) => !activeClosedDays.includes(item.dayOfWeek));
  };

  const getTaskChecklistProgress = (task) => {
    const items = getChecklistItemsByOpenDays(task);
    const completed = items.filter((item) => item.isCompleted).length;
    return {
      total: items.length,
      completed,
      remaining: items.length - completed,
      isDone: items.length > 0 && completed === items.length,
    };
  };

  const selectedTasks = useMemo(
    () =>
      activeRecommendedTasks.filter((task) =>
        selectedTaskIds.includes(task.id),
      ),
    [activeRecommendedTasks, selectedTaskIds],
  );

  const selectedTasksForSummary = activeRecommendedTasks.filter((task) =>
    selectedTaskIds.includes(task.id),
  );
  const currentWeekTaskForSummary =
    selectedTasksForSummary.find(
      (task) => !getTaskChecklistProgress(task).isDone,
    ) || selectedTasksForSummary[0];
  const currentWeekChecklistForSummary =
    savedPlan && currentWeekTaskForSummary
      ? getChecklistItemsByOpenDays(currentWeekTaskForSummary)
      : [];
  const remainingThisWeekTodos =
    savedPlan && currentWeekTaskForSummary
      ? currentWeekChecklistForSummary
          .slice(0, 4)
          .filter((item) => !item.isCompleted).length
      : 0;

  const unassignedTasks = selectedTasks.filter((task) => !assignments[task.id]);
  const assignedTasks = selectedTasks.filter((task) => assignments[task.id]);

  const selectedTaskChecklistItems = selectedTasks.flatMap((task) =>
    getChecklistItemsByOpenDays(task),
  );
  const currentPlanComplete =
    savedPlan &&
    selectedTaskChecklistItems.length > 0 &&
    selectedTaskChecklistItems.every((item) => item.isCompleted);
  const currentPlanProgress =
    savedPlan && selectedTaskChecklistItems.length > 0
      ? Math.round(
          (selectedTaskChecklistItems.filter((item) => item.isCompleted)
            .length /
            selectedTaskChecklistItems.length) *
            100,
        )
      : 0;
  const currentPlanResult = activeBusinessData.planResult || null;
  const selectedPlanResult =
    selectedPlanHistory?.result ||
    activeBusinessData.planResultByPlanId?.[selectedPlanHistory?.id] ||
    currentPlanResult;

  const assignmentTaskGroup = useMemo(
    () =>
      getTaskGroupForDate(
        planConfig.format,
        assignmentModal.date,
        activeRecommendedTasks,
      ),
    [planConfig.format, assignmentModal.date, activeRecommendedTasks],
  );

  const availableTasksForSelectedWeek = useMemo(() => {
    const allowedIds = new Set(
      assignmentTaskGroup.tasks.map((task) => task.id),
    );

    return selectedTasks.filter(
      (task) => allowedIds.has(task.id) && !assignments[task.id],
    );
  }, [assignmentTaskGroup, selectedTasks, assignments]);

  return {
    assignedTasks,
    assignmentTaskGroup,
    availableTasksForSelectedWeek,
    currentPlanComplete,
    currentPlanProgress,
    currentPlanResult,
    currentWeekTaskForSummary,
    getChecklistItemKey,
    getChecklistItemsByOpenDays,
    getTaskChecklistProgress,
    remainingThisWeekTodos,
    selectedPlanResult,
    selectedTasks,
    unassignedTasks,
  };
}
