export default function PlanGenerateScreen({ ctx }) {
  const {
    page,
    Screen,
    FooterActions,
    diagnosisRequested,
    activeDiagnosis,
    planConfig,
    recommendedTasksSeed = [],
    setGeneratedPlanConfig,
    setPlanConfig,
    setTasksGenerated,
    setSavedPlan,
    setSelectedTaskIds,
    setCompletedTaskIds,
    go,
  } = ctx;

  if (page !== "plan-generate") return null;

  const moveToWeeklyPlan = () => {
    setGeneratedPlanConfig?.({ ...planConfig, format: "4주 실행 체크리스트형" });
    setPlanConfig?.((prev) => ({ ...prev, format: "4주 실행 체크리스트형" }));
    setTasksGenerated?.(true);
    setSavedPlan?.(false);
    setSelectedTaskIds?.(recommendedTasksSeed.map((task) => task.id));
    setCompletedTaskIds?.([]);
    go("plan-assign");
  };

  if (!diagnosisRequested) {
    return (
      <Screen title="진단 및 계획 생성하기" subtitle="AI 진단을 먼저 완료해야 4주 실행 계획을 다듬을 수 있습니다.">
        <section className="empty-state plan-locked-state"><span className="tag">진단 필요</span><h3>연결할 AI 진단 결과가 없습니다.</h3><p>먼저 진단 요청을 진행해 주세요.</p><FooterActions><button className="primary" onClick={() => go("diagnosis-start")}>AI 진단 요청하러 가기</button></FooterActions></section>
      </Screen>
    );
  }

  return (
    <Screen title="주간 계획 다듬기로 이동" subtitle="별도 실행 계획 생성 페이지 없이 진단 결과를 자동 저장하고 4주 주간 계획을 바로 다듬습니다.">
      <section className="card plan-direct-jump-card"><span className="tag green">4주 실행 체크리스트형 고정</span><h3>{activeDiagnosis.oneLine}</h3><p>주차 일정은 고정하고, 실제 실행 항목만 사장님이 빼는 방식으로 조정합니다.</p><FooterActions><button className="ghost" onClick={() => go("diagnosis-result")}>진단 결과로 돌아가기</button><button className="primary" onClick={moveToWeeklyPlan}>주간 계획 다듬기</button></FooterActions></section>
    </Screen>
  );
}
