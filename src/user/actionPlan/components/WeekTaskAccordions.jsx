import { useState } from "react";
import { getRecommendedTaskGroups } from "../actionPlanHelpers";
import TaskList from "./TaskList";

export default function WeekTaskAccordions({ tasks, selectedTaskIds, onToggle }) {
  const groups = getRecommendedTaskGroups(tasks);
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
            <button type="button" className="week-task-accordion-header" onClick={() => toggleGroup(group.key)}>
              <div className="week-task-heading">
                <span className="week-number-badge">{group.title}</span>
                <div><b>{group.period}</b><small>{group.goal}</small></div>
              </div>
              <div className="week-task-header-status">
                <span>{selectedCount}/{group.tasks.length}개 선택</span>
                <strong>{isOpen ? "접기 ▲" : "펼치기 ▼"}</strong>
              </div>
            </button>
            {isOpen && <div className="week-task-accordion-body"><TaskList tasks={group.tasks} selectedTaskIds={selectedTaskIds} onToggle={onToggle} /></div>}
          </section>
        );
      })}
    </div>
  );
}
