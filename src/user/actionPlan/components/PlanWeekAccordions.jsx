import { useState } from "react";
import {
  getChecklistProgressFromItems,
  getRecommendedTaskGroups,
  getWeeklyCheckMetric,
  getWeeklyCompletionCriteria,
  normalizeChecklistForDisplay,
} from "../actionPlanHelpers";

export default function PlanWeekAccordions({ tasks, onToggleChecklistItem, getChecklistItemsForTask, mode, closedDays = [], hideRoutines = false }) {
  const [opened, setOpened] = useState(() => new Set(["recommend-week1", "recommend-week2", "recommend-week3", "recommend-week4"]));
  const groups = getRecommendedTaskGroups(tasks);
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
              <span><b>{group.title}</b><small>{group.period}</small><em className="week-goal">주차 목표: {task?.weeklyGoal || task?.weekGoal || group.goal}</em></span>
              <span className="week-count">체크리스트 {progress.completed}/{Math.max(1, progress.total)} · {progress.status} · {isOpen ? "접기 ▲" : "펼치기 ▼"}</span>
            </button>
            {isOpen && (
              <div className="week-execution-body">
                {displayTasks.length === 0 ? <div className="week-empty">이 주차에 선택된 실행 항목이 없습니다.</div> : (
                  <>
                    <div className="week-execution-summary">
                      <div><small>이번 주 핵심 실행</small><h4>{task.coreAction || task.title}</h4><p>{task.description}</p></div>
                      {mode !== "preview" && <span className={`tag ${progress.status === "완료" ? "green" : "muted"}`}>{progress.status}</span>}
                      {mode === "preview" && <span className="tag green">저장 전 미리보기</span>}
                    </div>
                    <div className="week-execution-grid">
                      {!hideRoutines && <section><h5>매일 지켜야 할 루틴</h5><ol>{fallbackRoutines(task).slice(0, 3).map((routine) => <li key={routine}>{routine}</li>)}</ol></section>}
                      <section>
                        <h5>휴업일 제외 체크리스트</h5>
                        {closedDays.length > 0 && <small className="closed-day-note">휴업일: {closedDays.join(", ")}</small>}
                        <div className="visual-checklist-list week-checklist-items structured-checklist-list">
                          {checklistItems.slice(0, 4).map((item) => (
                            <label key={item.id} className={`structured-checklist-item ${item.isCompleted ? "checklist-item-done" : ""}`}>
                              <input type="checkbox" checked={item.isCompleted} onChange={() => onToggleChecklistItem?.(task.id, item.id)} aria-label={`${item.label} ${item.content}`} />
                              <span className="checklist-day-label">{item.label}</span>
                              <span className="checklist-content-text">{item.content}</span>
                            </label>
                          ))}
                        </div>
                      </section>
                      <section><h5>완료 기준</h5><p>{getWeeklyCompletionCriteria(task)}</p></section>
                      <section><h5>확인 지표</h5><p>{getWeeklyCheckMetric(task)}</p></section>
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
