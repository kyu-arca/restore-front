import { useState } from "react";
import { getPlanGroups } from "../actionPlanHelpers";

export default function WeekAssignmentAccordions({ format, assignments, tasks, onOpenAssignment, onRemoveAssignment }) {
  const [opened, setOpened] = useState(() => new Set(["week1", "period1"]));
  const groups = getPlanGroups(format);

  const assignedByDate = Object.entries(assignments).reduce((acc, [taskId, date]) => {
    if (!acc[date]) acc[date] = [];
    const task = tasks.find((item) => item.id === taskId);
    if (task) acc[date].push(task);
    return acc;
  }, {});

  const toggle = (key) => setOpened((prev) => {
    const next = new Set(prev);
    next.has(key) ? next.delete(key) : next.add(key);
    return next;
  });

  return (
    <div className="week-accordion-list">
      {groups.map((group) => {
        const count = group.days.reduce((sum, day) => sum + (assignedByDate[day]?.length || 0), 0);
        const isOpen = opened.has(group.key);
        return (
          <section className="week-accordion" key={group.key}>
            <button className="week-accordion-header" onClick={() => toggle(group.key)}>
              <span><b>{group.title}</b><small>{group.period}</small></span>
              <span className="week-count">배치 {count}개 · {isOpen ? "접기 ▲" : "펼치기 ▼"}</span>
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
                            <button type="button" className="date-task-remove" onClick={() => onRemoveAssignment(task.id)} aria-label={`${task.title} 배치 해제`}>×</button>
                          </div>
                        ))}
                      </div>
                      <button type="button" className="date-add-button" onClick={() => onOpenAssignment(day)}>+ 실행 항목 선택</button>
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
