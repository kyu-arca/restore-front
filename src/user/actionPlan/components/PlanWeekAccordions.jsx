import { useState } from "react";
import {
  getChecklistProgressFromItems,
  getRecommendedTaskGroups,
  getWeeklyCheckMetric,
  getWeeklyCompletionCriteria,
  normalizeChecklistForDisplay,
} from "../actionPlanHelpers";

export default function PlanWeekAccordions({
  tasks,
  onToggleChecklistItem,
  getChecklistItemsForTask,
  mode,
  closedDays = [],
  hideRoutines = false,
  selectedTaskIds,
  onToggleTask,
}) {
  const [opened, setOpened] = useState(
    () =>
      new Set([
        "recommend-week1",
        "recommend-week2",
        "recommend-week3",
        "recommend-week4",
      ]),
  );
  const groups = getRecommendedTaskGroups(tasks);
  const taskIds = new Set(tasks.map((task) => task.id));
  const activeSelectedIds = selectedTaskIds
    ? new Set(selectedTaskIds)
    : taskIds;
  const isAssignMode = mode === "assign";
  const toggle = (key) =>
    setOpened((prev) => {
      const next = new Set(prev);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });

  const taskRoutines = (task) => {
    const routines = task?.dailyRoutines || task?.routines || [];
    return routines.map((routine) =>
      typeof routine === "string" ? routine : routine.content,
    );
  };

  return (
    <div
      className={`week-accordion-list weekly-plan-list weekly-checklist-plan-list ${isAssignMode ? "plan-assign-accordion-list" : ""}`.trim()}
    >
      {groups.map((group) => {
        const displayTasks = group.tasks.filter(
          (task) => isAssignMode || activeSelectedIds.has(task.id),
        );
        const isOpen = opened.has(group.key);
        const task = displayTasks[0];
        const checked = task ? activeSelectedIds.has(task.id) : false;
        const checklistItems =
          typeof getChecklistItemsForTask === "function"
            ? getChecklistItemsForTask(task)
            : normalizeChecklistForDisplay(task, closedDays);
        const progress = getChecklistProgressFromItems(checklistItems);
        const isPreviewMeasureLayout =
          (mode === "preview" || mode === "assign") && hideRoutines;
        return (
          <section
            className={`week-accordion week-execution-card ${isAssignMode ? (checked ? "assign-selected" : "assign-excluded") : ""}`}
            key={group.key}
          >
            <div className="week-accordion-top-row">
              <button
                className="week-accordion-header"
                onClick={() => toggle(group.key)}
              >
                <span>
                  <b>{group.title}</b>
                  <small>{group.period}</small>
                  <em className="week-goal">
                    주차 목표:{" "}
                    {task?.weeklyGoal || task?.weekGoal || group.goal}
                  </em>
                </span>
                <span className="week-count">
                  체크리스트 {progress.completed}/{Math.max(1, progress.total)}{" "}
                  · {progress.status} · {isOpen ? "접기 ▲" : "펼치기 ▼"}
                </span>
              </button>
              {isAssignMode && task && (
                <label className="week-assign-toggle-inline">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggleTask?.(task.id)}
                  />
                  <span>{checked ? "실행 포함" : "실행 제외"}</span>
                </label>
              )}
            </div>
            {isOpen && (
              <div className="week-execution-body">
                {displayTasks.length === 0 ? (
                  <div className="week-empty">
                    이 주차에 선택된 실행 항목이 없습니다.
                  </div>
                ) : (
                  <>
                    <div className="week-execution-summary">
                      <div>
                        <small>이번 주 핵심 실행</small>
                        <h4>{task.coreAction || task.title}</h4>
                        <p>{task.description}</p>
                      </div>
                      {mode !== "preview" && mode !== "assign" && (
                        <span
                          className={`tag ${progress.status === "완료" ? "green" : "muted"}`}
                        >
                          {progress.status}
                        </span>
                      )}
                      {mode === "preview" && (
                        <span className="tag green">저장 전 미리보기</span>
                      )}
                      {mode === "assign" && (
                        <span className={`tag ${checked ? "green" : "muted"}`}>
                          {checked ? "선택됨" : "제외됨"}
                        </span>
                      )}
                    </div>
                    <div className="week-execution-grid">
                      {isPreviewMeasureLayout ? (
                        <>
                          <section className="week-preview-checklist-card">
                            <h5>휴업일 제외 체크리스트</h5>
                            {closedDays.length > 0 && (
                              <small className="closed-day-note">
                                휴업일: {closedDays.join(", ")}
                              </small>
                            )}
                            <div className="visual-checklist-list week-checklist-items structured-checklist-list">
                              {checklistItems.slice(0, 4).map((item) => (
                                <label
                                  key={item.id}
                                  className={`structured-checklist-item ${item.isCompleted ? "checklist-item-done" : ""}`}
                                >
                                  <input
                                    type="checkbox"
                                    checked={item.isCompleted}
                                    onChange={() =>
                                      onToggleChecklistItem?.(task.id, item.id)
                                    }
                                    readOnly={!onToggleChecklistItem}
                                    aria-label={`${item.label} ${item.content}`}
                                  />
                                  <span className="checklist-day-label">
                                    {item.label}
                                  </span>
                                  <span className="checklist-content-text">
                                    {item.content}
                                  </span>
                                </label>
                              ))}
                            </div>
                          </section>
                          <div className="week-preview-measure-stack">
                            <section className="week-preview-measure-card">
                              <h5>완료 기준</h5>
                              <p>{getWeeklyCompletionCriteria(task)}</p>
                            </section>
                            <section className="week-preview-measure-card">
                              <h5>확인 지표</h5>
                              <p>{getWeeklyCheckMetric(task)}</p>
                            </section>
                          </div>
                        </>
                      ) : (
                        <>
                          {!hideRoutines && (
                            <section>
                              <h5>매일 지켜야 할 루틴</h5>
                              {taskRoutines(task).length > 0 ? (
                                <ol>
                                  {taskRoutines(task)
                                    .slice(0, 3)
                                    .map((routine) => (
                                      <li key={routine}>{routine}</li>
                                    ))}
                                </ol>
                              ) : (
                                <p>등록된 루틴이 없습니다.</p>
                              )}
                            </section>
                          )}
                          <section>
                            <h5>휴업일 제외 체크리스트</h5>
                            {closedDays.length > 0 && (
                              <small className="closed-day-note">
                                휴업일: {closedDays.join(", ")}
                              </small>
                            )}
                            <div className="visual-checklist-list week-checklist-items structured-checklist-list">
                              {checklistItems.slice(0, 4).map((item) => (
                                <label
                                  key={item.id}
                                  className={`structured-checklist-item ${item.isCompleted ? "checklist-item-done" : ""}`}
                                >
                                  <input
                                    type="checkbox"
                                    checked={item.isCompleted}
                                    onChange={() =>
                                      onToggleChecklistItem?.(task.id, item.id)
                                    }
                                    aria-label={`${item.label} ${item.content}`}
                                  />
                                  <span className="checklist-day-label">
                                    {item.label}
                                  </span>
                                  <span className="checklist-content-text">
                                    {item.content}
                                  </span>
                                </label>
                              ))}
                            </div>
                          </section>
                          <section>
                            <h5>완료 기준</h5>
                            <p>{getWeeklyCompletionCriteria(task)}</p>
                          </section>
                          <section>
                            <h5>확인 지표</h5>
                            <p>{getWeeklyCheckMetric(task)}</p>
                          </section>
                        </>
                      )}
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
