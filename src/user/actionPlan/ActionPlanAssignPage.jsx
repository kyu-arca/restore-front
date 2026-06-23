import { useEffect, useMemo, useRef } from "react";
import { getTaskRoutineTexts } from "./actionPlanUiData";

export default function PlanAssignScreen({ ctx }) {
  const {
    page,
    Screen,
    FooterActions,
    InfoTable,
    PlanWeekAccordions,
    activeClosedDays = [],
    planConfig,
    recommendedTasksSeed = [],
    selectedTaskIds = [],
    setSelectedTaskIds,
    setGeneratedPlanConfig,
    setTasksGenerated,
    getChecklistItemsByOpenDays,
    go,
  } = ctx;

  const initializedRef = useRef(false);
  const weekTasks = useMemo(() => recommendedTasksSeed.slice(0, 4), [recommendedTasksSeed]);
  const selectedTasks = weekTasks.filter((task) => selectedTaskIds.includes(task.id));
  const displayTasks = selectedTasks.length > 0 ? selectedTasks : weekTasks;
  const routineSource = displayTasks[0] || weekTasks[0];
  const routines = getTaskRoutineTexts(routineSource).slice(0, 3);

  useEffect(() => {
    if (page !== "plan-assign") return;
    if (!initializedRef.current && weekTasks.length > 0 && selectedTaskIds.length === 0) {
      initializedRef.current = true;
      setSelectedTaskIds(weekTasks.map((task) => task.id));
      setGeneratedPlanConfig?.({ ...planConfig, format: "4주 실행 체크리스트형" });
      setTasksGenerated?.(true);
    }
  }, [page, weekTasks, selectedTaskIds.length, setSelectedTaskIds, setGeneratedPlanConfig, setTasksGenerated, planConfig]);

  const handleTaskToggle = (taskId) => {
    setSelectedTaskIds((prev) =>
      prev.includes(taskId) ? prev.filter((id) => id !== taskId) : [...prev, taskId]
    );
  };

  if (page !== "plan-assign") return null;

  return (
    <Screen
      title="주간 계획 다듬기"
      subtitle="실행 계획 미리보기와 같은 틀에서 4주 실행 항목을 확인하고, 진행하지 않을 항목만 제외합니다."
      className="plan-preview-readable-screen plan-assign-screen-v83 plan-assign-preview-like-screen"
    >
      <section className="card plan-preview-aligned-card plan-summary-card">
        <h3>최종 실행 계획 요약</h3>
        <InfoTable
          rows={[
            ["계획 제목", "매출 회복 집중 실행 계획"],
            ["계획 형식", "4주 실행 체크리스트형"],
            ["계획 기간", `${planConfig.periodStart} ~ ${planConfig.periodEnd}`],
            ["전체 목표", "진단 결과에서 확인한 우선순위 항목을 4주 동안 같은 기준으로 점검합니다."],
          ]}
        />
      </section>

      <section className="card plan-preview-aligned-card weekly-routine-top-card">
        <div className="section-heading-row">
          <div>
            <span className="tag green">매일 지켜야 할 루틴</span>
            <p className="muted">반복 루틴은 주차별 카드에 중복 표시하지 않고, 계획 상단에서 한 번만 관리합니다.</p>
          </div>
          <span className="plan-format-badge">공통 루틴</span>
        </div>
        <ol className="weekly-routine-list">
          {routines.map((routine) => <li key={routine}>{routine}</li>)}
        </ol>
      </section>

      <section className="card plan-preview-aligned-card">
        <div className="section-heading-row">
          <div>
            <h3>주차별 실행 항목</h3>
            <p className="muted">미리보기와 같은 카드 구조입니다. 각 주차의 실행 포함 여부만 조정하면 됩니다.</p>
          </div>
          <span className="plan-format-badge">4주 고정</span>
        </div>
        <PlanWeekAccordions
          tasks={weekTasks}
          mode="assign"
          closedDays={activeClosedDays}
          hideRoutines
          selectedTaskIds={selectedTaskIds}
          onToggleTask={handleTaskToggle}
          getChecklistItemsForTask={getChecklistItemsByOpenDays}
        />
      </section>

      <FooterActions>
        <button className="ghost" onClick={() => go("diagnosis-result")}>이전</button>
        <button className="primary" disabled={selectedTaskIds.length === 0} onClick={() => go("plan-preview")}>미리보기로 이동</button>
      </FooterActions>
    </Screen>
  );
}
