export default function PlanDetailScreen({ ctx }) {
  const {
    FooterActions,
    InfoTable,
    PlanWeekAccordions,
    Screen,
    activeClosedDays,
    assignments,
    completedTaskIds,
    diagnosisRequested,
    getChecklistItemsByOpenDays,
    go,
    page,
    planConfig,
    planOverview,
    recommendedTasksSeed,
    savedPlan,
    currentPlanComplete,
    currentPlanProgress,
    selectedTasks,
    setCompletedTaskIds,
    setGeneratedPlanConfig,
    setSavedPlan,
    setSelectedTaskIds,
    setTasksGenerated,
    toggleComplete,
    toggleChecklistItem,
  } = ctx;

  return (
    <>
        {page === "plan-detail" && !savedPlan && (
          <Screen title="현재 실행 조회" subtitle="생성된 실행 계획이 있을 때만 조회할 수 있습니다." className="plan-detail-screen">
            <section className="empty-state plan-locked-state">
              <span className="tag">계획 없음</span>
              <h3>아직 생성된 실행 계획이 없습니다.</h3>
              <p>AI 진단 결과를 바탕으로 주간 계획을 다듬고 저장하면 이 화면에서 4주 실행 상태를 확인할 수 있습니다.</p>
              <FooterActions>
                <button className="primary" disabled={!diagnosisRequested} onClick={() => { setGeneratedPlanConfig?.({ ...planConfig, format: "4주 실행 체크리스트형" }); setTasksGenerated?.(true); setSavedPlan?.(false); setSelectedTaskIds?.((recommendedTasksSeed || []).map((task) => task.id)); setCompletedTaskIds?.([]); go("plan-assign"); }}>주간 계획 다듬기</button>
              </FooterActions>
            </section>
          </Screen>
        )}
        {page === "plan-detail" && savedPlan && (
          <Screen title="현재 실행 조회" subtitle="1차 AI 진단 결과를 바탕으로 만든 4주 실행 체크리스트입니다." className="plan-detail-screen plan-checklist-detail-screen">
            <div className="success-banner">AI 진단 후 생성된 4주 실행 계획입니다.</div>

            <section className="result-hero plan-detail-hero-balanced">
              <div className="card grow">
                <span className="tag green">AI 진단 기반</span>
                <h2>{planOverview.title}</h2>
                <p>{planOverview.goal}</p>
                <InfoTable
                  rows={[
                    ["생성일", "2026.06.02"],
                    ["계획 형식", "4주 실행 체크리스트형"],
                    ["전체 목표", planOverview.goal],
                    ["상태", currentPlanComplete ? "4주 실행 완료" : "진행 중"],
                  ]}
                />
              </div>
              <div className="score-card plan-progress-score-card">
                <small>전체 진행률</small>
                <strong>{currentPlanProgress}%</strong>
                <span>체크리스트 기준 {currentPlanProgress}% 완료</span>
                <p>{currentPlanComplete ? "성과 추적을 확인할 수 있습니다." : "4주 체크리스트가 모두 완료되면 성과 추적 화면이 열립니다."}</p>
              </div>
            </section>

            <section className="card weekly-plan-section-card">
              <div className="section-heading-row">
                <div>
                  <h3>4주 실행 체크리스트</h3>
                  <p className="muted">각 주차는 주차 목표, 핵심 실행, 매일 루틴, 휴업일 제외 체크리스트, 완료 기준과 확인 지표로 구성됩니다.</p>
                </div>
                <span className="tag">주 3~4개 실행 항목</span>
              </div>
              <PlanWeekAccordions
                format={planConfig.format}
                tasks={selectedTasks}
                assignments={assignments}
                completedTaskIds={completedTaskIds}
                onToggleComplete={toggleComplete}
                onToggleChecklistItem={toggleChecklistItem}
                getChecklistItemsForTask={getChecklistItemsByOpenDays}
                mode="detail"
                closedDays={activeClosedDays}
              />
            </section>

            {currentPlanComplete ? (
              <FooterActions>
                <button className="primary" onClick={() => go("plan-result")}>성과 추적 보기</button>
              </FooterActions>
            ) : (
              <section className="card plan-result-locked-card">
                <div>
                  <span className="tag muted">분석 대기</span>
                  <h3>4주 실행 완료 후 분석 가능</h3>
                  <p>현재는 실행 중 상태입니다. 4주 체크리스트를 모두 완료하면 성과 추적 화면에서 실행 이후 1~3개월 관련 지표 흐름을 확인할 수 있습니다.</p>
                </div>
                <button className="ghost" disabled>4주 실행 완료 후 성과 추적 가능</button>
              </section>
            )}

          </Screen>
        )}

    </>
  );
}
