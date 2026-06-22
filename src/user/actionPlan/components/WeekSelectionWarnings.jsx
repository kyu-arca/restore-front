import { getRecommendedTaskGroups } from "../actionPlanHelpers";

export default function WeekSelectionWarnings({ tasks, selectedTaskIds }) {
  const groups = getRecommendedTaskGroups(tasks);
  const emptyGroups = groups.filter((group) => !group.tasks.some((task) => selectedTaskIds.includes(task.id)));

  if (emptyGroups.length === 0) return null;

  return (
    <section className="card selection-warning-card">
      <div>
        <h3>선택 항목이 없는 주차가 있습니다.</h3>
        <p>{emptyGroups.map((group) => group.title).join(", ")}에 선택한 실행 항목이 없습니다. 그대로 진행할 수 있지만 계획이 비어 보일 수 있습니다.</p>
      </div>
      <span className="warning-badge">{emptyGroups.length}개 구간 확인 필요</span>
    </section>
  );
}
