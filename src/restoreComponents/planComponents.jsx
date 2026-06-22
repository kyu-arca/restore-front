import { useState } from "react";
import { recommendedTasksSeed } from "../data/restoreMockData";

function normalizeChecklistForDisplay(task, closedDays = []) {
  const fallbackChecklist = [
    { id: `${task?.id || "TASK"}-01`, dayOfWeek: "화", label: "화요일", content: `${task?.category || "실행 항목"} 현재 상태를 확인합니다.`, isCompleted: false },
    { id: `${task?.id || "TASK"}-02`, dayOfWeek: "수", label: "수요일", content: `${task?.title || "이번 주 실행"}에 필요한 준비 내용을 정리합니다.`, isCompleted: false },
    { id: `${task?.id || "TASK"}-03`, dayOfWeek: "금", label: "금요일", content: `${task?.expected || "실행 항목"}을 반영하거나 유지 상태를 확인합니다.`, isCompleted: false },
    { id: `${task?.id || "TASK"}-04`, dayOfWeek: "일", label: "일요일", content: "적용 상태와 관련 지표를 기록합니다.", isCompleted: false },
  ];
  const baseChecklist = Array.isArray(task?.checklist) && task.checklist.length > 0 ? task.checklist : fallbackChecklist;

  return baseChecklist
    .map((item, index) => {
      const dayOfWeek = typeof item === "object" && item !== null
        ? item.dayOfWeek || ["화", "수", "금", "일"][index % 4]
        : ["화", "수", "금", "일"][index % 4];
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

function getChecklistProgressFromItems(items = []) {
  const total = items.length;
  const completed = items.filter((item) => item.isCompleted).length;
  const status = completed === 0 ? "진행 전" : completed === total ? "완료" : "진행 중";
  return { total, completed, remaining: total - completed, percent: total ? Math.round((completed / total) * 100) : 0, status };
}

// eslint-disable-next-line react-refresh/only-export-components
export function getTaskGroupForDate(format, date, tasks) {
  const planGroups = getPlanGroups(format);
  const taskGroups = getRecommendedTaskGroups(format, tasks);

  const planGroupIndex = planGroups.findIndex((group) => group.days.includes(date));
  if (planGroupIndex < 0) {
    return {
      title: "선택한 기간",
      period: date,
      tasks: [],
    };
  }

  return taskGroups[planGroupIndex] || {
    title: planGroups[planGroupIndex].title,
    period: planGroups[planGroupIndex].period,
    tasks: [],
  };
}

// eslint-disable-next-line react-refresh/only-export-components
export function getRecommendedTaskGroups(format, tasks) {
  const weekTasks = [tasks[0], tasks[1], tasks[2], tasks[3]].filter(Boolean);
  const periods = [
    "2026.07.01 ~ 2026.07.07",
    "2026.07.08 ~ 2026.07.14",
    "2026.07.15 ~ 2026.07.21",
    "2026.07.22 ~ 2026.07.28",
  ];
  const defaultGoals = [
    "진단에서 추천된 실행을 첫 채널에 적용할 준비를 합니다.",
    "같은 기준을 다른 채널에도 확장하고 기록 기준을 맞춥니다.",
    "중간에 다른 변수를 만들지 않고 적용 상태를 유지합니다.",
    "4주 실행 이력을 확정하고 시스템 비교 기준을 남깁니다.",
  ];

  return [0, 1, 2, 3].map((index) => {
    const task = weekTasks[index];
    return {
      key: `recommend-week${index + 1}`,
      title: `${index + 1}주차`,
      period: periods[index],
      goal: task?.weekGoal || defaultGoals[index],
      tasks: task ? [task] : [],
    };
  });
}

export function WeekTaskAccordions({ format, tasks, selectedTaskIds, onToggle }) {
  const groups = getRecommendedTaskGroups(format, tasks);
  const [opened, setOpened] = useState(() => new Set(["recommend-week1", "recommend-period1"]));

  const toggleGroup = (key) => {
    setOpened((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  return (
    <div className="week-task-accordions">
      {groups.map((group) => {
        const isOpen = opened.has(group.key);
        const selectedCount = group.tasks.filter((task) => selectedTaskIds.includes(task.id)).length;

        return (
          <section className="week-task-accordion" key={group.key}>
            <button
              type="button"
              className="week-task-accordion-header"
              onClick={() => toggleGroup(group.key)}
            >
              <div className="week-task-heading">
                <span className="week-number-badge">{group.title}</span>
                <div>
                  <b>{group.period}</b>
                  <small>{group.goal}</small>
                </div>
              </div>

              <div className="week-task-header-status">
                <span>{selectedCount}/{group.tasks.length}개 선택</span>
                <strong>{isOpen ? "접기 ▲" : "펼치기 ▼"}</strong>
              </div>
            </button>

            {isOpen && (
              <div className="week-task-accordion-body">
                <TaskList
                  tasks={group.tasks}
                  selectedTaskIds={selectedTaskIds}
                  onToggle={onToggle}
                />
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}

export function WeekSelectionWarnings({ format, tasks, selectedTaskIds }) {
  const groups = getRecommendedTaskGroups(format, tasks);
  const emptyGroups = groups.filter(
    (group) => !group.tasks.some((task) => selectedTaskIds.includes(task.id))
  );

  if (emptyGroups.length === 0) return null;

  return (
    <section className="card selection-warning-card">
      <div>
        <h3>선택 항목이 없는 주차가 있습니다.</h3>
        <p>
          {emptyGroups.map((group) => group.title).join(", ")}에 선택한 실행 항목이 없습니다.
          그대로 진행할 수 있지만 계획이 비어 보일 수 있습니다.
        </p>
      </div>
      <span className="warning-badge">{emptyGroups.length}개 구간 확인 필요</span>
    </section>
  );
}

export function TaskList({ tasks, selectedTaskIds, onToggle }) {
  return (
    <div className="task-list">
      {tasks.map((task) => (
        <label key={task.id} className="task-row">
          <input type="checkbox" checked={selectedTaskIds.includes(task.id)} onChange={() => onToggle(task.id)} />
          <span className="tag">{task.category}</span>
          <div className="task-main">
            <b>{task.title}</b>
            <small>{task.description}</small>
          </div>
          <span className={`priority ${task.priority}`}>{task.priority}</span>
        </label>
      ))}
    </div>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function getPlanGroups(format) {
  const allDays = [
    "06.03 (수)", "06.04 (목)", "06.05 (금)", "06.06 (토)", "06.07 (일)", "06.08 (월)", "06.09 (화)",
    "06.10 (수)", "06.11 (목)", "06.12 (금)", "06.13 (토)", "06.14 (일)", "06.15 (월)", "06.16 (화)",
    "06.17 (수)", "06.18 (목)", "06.19 (금)", "06.20 (토)", "06.21 (일)", "06.22 (월)", "06.23 (화)",
    "06.24 (수)", "06.25 (목)", "06.26 (금)", "06.27 (토)", "06.28 (일)", "06.29 (월)", "06.30 (화)",
  ];
  if (format === "2주차 단위") {
    return [
      { key: "period1", title: "1~2주차", period: "2026.06.03 ~ 2026.06.16", days: allDays.slice(0, 14) },
      { key: "period2", title: "3~4주차", period: "2026.06.17 ~ 2026.06.30", days: allDays.slice(14, 28) },
    ];
  }
  return [0, 1, 2, 3].map((index) => ({
    key: `week${index + 1}`,
    title: `${index + 1}주차`,
    period: [
      "2026.06.03 ~ 2026.06.09",
      "2026.06.10 ~ 2026.06.16",
      "2026.06.17 ~ 2026.06.23",
      "2026.06.24 ~ 2026.06.30",
    ][index],
    days: allDays.slice(index * 7, index * 7 + 7),
  }));
}

export function WeekAssignmentAccordions({
  format,
  assignments,
  tasks,
  onOpenAssignment,
  onRemoveAssignment,
}) {
  const [opened, setOpened] = useState(() => new Set(["week1", "period1"]));
  const groups = getPlanGroups(format);

  const assignedByDate = Object.entries(assignments).reduce((acc, [taskId, date]) => {
    if (!acc[date]) acc[date] = [];
    const task = tasks.find((item) => item.id === taskId);
    if (task) acc[date].push(task);
    return acc;
  }, {});

  const toggle = (key) =>
    setOpened((prev) => {
      const next = new Set(prev);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });

  return (
    <div className="week-accordion-list">
      {groups.map((group) => {
        const count = group.days.reduce(
          (sum, day) => sum + (assignedByDate[day]?.length || 0),
          0
        );
        const isOpen = opened.has(group.key);

        return (
          <section className="week-accordion" key={group.key}>
            <button className="week-accordion-header" onClick={() => toggle(group.key)}>
              <span>
                <b>{group.title}</b>
                <small>{group.period}</small>
              </span>
              <span className="week-count">
                배치 {count}개 · {isOpen ? "접기 ▲" : "펼치기 ▼"}
              </span>
            </button>

            {isOpen && (
              <div className={`date-board ${group.days.length > 7 ? "two-week" : ""}`}>
                {group.days.map((day) => {
                  const dayTasks = assignedByDate[day] || [];

                  return (
                    <div className="date-cell" key={day}>
                      <b>{day}</b>

                      <div className="date-cell-task-list">
                        {dayTasks.map((task) => (
                          <div className="date-task selectable" key={task.id}>
                            <small>{task.category}</small>
                            <span>{task.title}</span>
                            <button
                              type="button"
                              className="date-task-remove"
                              onClick={() => onRemoveAssignment(task.id)}
                              aria-label={`${task.title} 배치 해제`}
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>

                      <button
                        type="button"
                        className="date-add-button"
                        onClick={() => onOpenAssignment(day)}
                      >
                        + 실행 항목 선택
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function getWeeklyCompletionCriteria(task) {
  if (task.completionCriteria) return task.completionCriteria;
  if (task.completion) return task.completion;
  if (task.title.includes("폐기") || task.category.includes("재고")) return "폐기 손실 상위 품목과 처리 상태를 정리";
  if (task.title.includes("원가") || task.title.includes("저수익")) return "확인 대상 상품과 기준 수치를 기록";
  if (task.category.includes("분석")) return "확인 지표를 장부에 기록";
  return "이번 주 안에 실행 여부와 다음 확인 항목을 기록";
}

// eslint-disable-next-line react-refresh/only-export-components
export function getWeeklyCheckMetric(task) {
  if (Array.isArray(task.compareItems) && task.compareItems.length > 0) return task.compareItems.join(" · ");
  if (task.metric) return task.metric;
  if (task.title.includes("폐기") || task.category.includes("재고")) return "폐기 손실액 · 폐기 수량";
  if (task.title.includes("원가") || task.title.includes("저수익")) return "상품별 판매액";
  return task.expected;
}

export function PlanWeekAccordions({ format, tasks, completedTaskIds = [], onToggleComplete, onToggleChecklistItem, getChecklistItemsForTask, mode, closedDays = [] }) {
  const [opened, setOpened] = useState(() => new Set(["recommend-week1", "recommend-week2", "recommend-week3", "recommend-week4"]));
  const groups = getRecommendedTaskGroups(format, tasks);
  const selectedIds = new Set(tasks.map((task) => task.id));
  const toggle = (key) => setOpened((prev) => {
    const next = new Set(prev);
    next.has(key) ? next.delete(key) : next.add(key);
    return next;
  });

  const fallbackRoutines = (task) => {
    const routines = task?.dailyRoutines || task?.routines || [
      "설정한 실행 상태가 유지되는지 확인합니다.",
      "관련 지표를 같은 기준으로 기록합니다.",
      "변경 여부와 확인 내용을 간단히 남깁니다.",
    ];
    return routines.map((routine) => typeof routine === "string" ? routine : routine.content);
  };

  return (
    <div className="week-accordion-list weekly-plan-list weekly-checklist-plan-list">
      {groups.map((group) => {
        const displayTasks = group.tasks.filter((task) => selectedIds.has(task.id));
        const isOpen = opened.has(group.key);
        const task = displayTasks[0];
        const checklistItems = typeof getChecklistItemsForTask === "function" ? getChecklistItemsForTask(task) : normalizeChecklistForDisplay(task, closedDays);
        const progress = getChecklistProgressFromItems(checklistItems);
        return (
          <section className="week-accordion week-execution-card" key={group.key}>
            <button className="week-accordion-header" onClick={() => toggle(group.key)}>
              <span>
                <b>{group.title}</b>
                <small>{group.period}</small>
                <em className="week-goal">주차 목표: {task?.weeklyGoal || task?.weekGoal || group.goal}</em>
              </span>
              <span className="week-count">체크리스트 {progress.completed}/{Math.max(1, progress.total)} · {progress.status} · {isOpen ? "접기 ▲" : "펼치기 ▼"}</span>
            </button>
            {isOpen && (
              <div className="week-execution-body">
                {displayTasks.length === 0 ? (
                  <div className="week-empty">이 주차에 선택된 실행 항목이 없습니다.</div>
                ) : (
                  <>
                    <div className="week-execution-summary">
                      <div>
                        <small>이번 주 핵심 실행</small>
                        <h4>{task.coreAction || task.title}</h4>
                        <p>{task.description}</p>
                      </div>
                      {mode !== "preview" && <span className={`tag ${progress.status === "완료" ? "green" : "muted"}`}>{progress.status}</span>}
                      {mode === "preview" && <span className="tag green">저장 전 미리보기</span>}
                    </div>
                    <div className="week-execution-grid">
                      <section>
                        <h5>매일 지켜야 할 루틴</h5>
                        <ol>{fallbackRoutines(task).slice(0, 3).map((routine) => <li key={routine}>{routine}</li>)}</ol>
                      </section>
                      <section>
                        <h5>휴업일 제외 체크리스트</h5>
                        {closedDays.length > 0 && <small className="closed-day-note">휴업일: {closedDays.join(", ")}</small>}
                        <div className="visual-checklist-list week-checklist-items structured-checklist-list">{checklistItems.slice(0, 4).map((item) => (
                          <label key={item.id} className={`structured-checklist-item ${item.isCompleted ? "checklist-item-done" : ""}`}>
                            <input type="checkbox" checked={item.isCompleted} onChange={() => onToggleChecklistItem?.(task.id, item.id)} aria-label={`${item.label} ${item.content}`} />
                            <span className="checklist-day-label">{item.label}</span>
                            <span className="checklist-content-text">{item.content}</span>
                          </label>
                        ))}</div>
                      </section>
                      <section>
                        <h5>완료 기준</h5>
                        <p>{getWeeklyCompletionCriteria(task)}</p>
                      </section>
                      <section>
                        <h5>확인 지표</h5>
                        <p>{getWeeklyCheckMetric(task)}</p>
                      </section>
                    </div>
                  </>
                )}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
