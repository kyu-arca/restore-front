import { useEffect, useMemo, useRef } from "react";
import { getTaskRoutineTexts } from "./actionPlanUiData";

export default function PlanAssignScreen({ ctx }) {
  const {
    page,
    Screen,
    FooterActions,
    InfoTable,
    MiniStat,
    activeClosedDays = [],
    planConfig,
    recommendedTasksSeed = [],
    selectedTaskIds = [],
    setSelectedTaskIds,
    setGeneratedPlanConfig,
    setTasksGenerated,
    getChecklistItemsByOpenDays,
    getWeeklyCompletionCriteria,
    getWeeklyCheckMetric,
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
    <Screen title="주간 계획 다듬기" subtitle="미리보기 화면과 같은 흐름으로 4주 실행 항목을 확인하고, 진행하지 않을 항목만 제외합니다." className="plan-assign-screen-v83">
      <section className="card plan-preview-aligned-card">
        <div className="section-heading-row">
          <div>
            <h3>최종 실행 계획 요약</h3>
            <p className="muted">주차는 4주 고정입니다. 전체 항목이 기본 선택되어 있으며, 불필요한 항목만 체크 해제합니다.</p>
          </div>
          <MiniStat label="선택 항목" value={`${selectedTaskIds.length}/${weekTasks.length}개`} />
        </div>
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
            <h3>주차와 상관없이 매일 같은 기준으로 확인합니다.</h3>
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
            <p className="muted">미리보기와 같은 카드 구조로 확인합니다. 체크를 해제하면 해당 주차 실행 항목에서 제외됩니다.</p>
          </div>
          <span className="plan-format-badge">4주 고정</span>
        </div>

        <div className="plan-assign-preview-week-list">
          {weekTasks.map((task, index) => {
            const checked = selectedTaskIds.includes(task.id);
            const checklistItems = (getChecklistItemsByOpenDays?.(task) || []).slice(0, 4);
            return (
              <article className={`plan-assign-preview-week ${checked ? "selected" : "excluded"}`} key={task.id}>
                <div className="plan-assign-week-head">
                  <label className="plan-assign-week-toggle">
                    <input type="checkbox" checked={checked} onChange={() => handleTaskToggle(task.id)} />
                    <span>{checked ? "실행 포함" : "실행 제외"}</span>
                  </label>
                  <span className="week-number-badge">{index + 1}주차</span>
                </div>
                <div className="plan-assign-week-title">
                  <h4>{task.coreAction || task.title}</h4>
                  <p>{task.description}</p>
                </div>
                <div className="plan-assign-week-body">
                  <div>
                    <b>휴업일 제외 체크리스트</b>
                    <div className="visual-checklist-list week-checklist-items structured-checklist-list">
                      {checklistItems.map((item) => (
                        <label key={item.id} className={`structured-checklist-item ${item.isCompleted ? "checklist-item-done" : ""}`}>
                          <input type="checkbox" checked={item.isCompleted} readOnly />
                          <span className="checklist-day-label">{item.label}</span>
                          <span className="checklist-content-text">{item.content}</span>
                        </label>
                      ))}
                    </div>
                    <small className="muted">휴업일: {activeClosedDays.length ? activeClosedDays.join(", ") : "없음"}</small>
                  </div>
                  <div className="plan-assign-week-criteria">
                    <div>
                      <b>완료 기준</b>
                      <p>{getWeeklyCompletionCriteria(task)}</p>
                    </div>
                    <div>
                      <b>확인 지표</b>
                      <p>{getWeeklyCheckMetric(task)}</p>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <FooterActions>
        <button className="ghost" onClick={() => go("diagnosis-result")}>이전</button>
        <button className="primary" disabled={selectedTaskIds.length === 0} onClick={() => go("plan-preview")}>미리보기로 이동</button>
      </FooterActions>
    </Screen>
  );
}
