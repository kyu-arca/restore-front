export default function PlanDetailScreen({ ctx }) {
  const {
    FooterActions,
    InfoTable,
    Screen,
    diagnosisHistory,
    diagnosisRequested,
    go,
    page,
    planConfig,
    planOverview,
    recommendedTasksSeed,
    savedPlan,
    selectedPlanHistory,
    selectedPlanResult,
    setCompletedTaskIds,
    setGeneratedPlanConfig,
    setSavedPlan,
    setSelectedHistoryDiagnosis,
    setSelectedTaskIds,
    setTasksGenerated,
  } = ctx;

  const planRecord = selectedPlanHistory || {
    title: planOverview?.title || "매출 회복 집중 실행 계획",
    createdAt: "2026.06.02",
    period: `${planConfig.periodStart} ~ ${planConfig.periodEnd}`,
    direction: planConfig.direction || "손실 확인 중심",
    format: "4주 실행 체크리스트형",
    status: "진행 중",
    progress: 0,
  };
  const result = selectedPlanResult || {
    status: "진행 중",
    summary: "확정된 실행 계획을 기준으로 주요 실행 항목과 진행 상태를 확인합니다.",
    metrics: [],
    checks: [],
  };

  return (
    <>
        {page === "plan-detail" && !savedPlan && (
          <Screen title="확정된 실행 조회" subtitle="생성된 실행 계획이 있을 때만 조회할 수 있습니다." className="plan-history-detail-screen">
            <section className="empty-state plan-locked-state">
              <span className="tag">계획 없음</span>
              <h3>아직 확정된 실행 계획이 없습니다.</h3>
              <p>AI 진단 결과를 바탕으로 주간 계획을 다듬고 미리보기에서 저장하면 이 화면에서 상세 내용을 확인할 수 있습니다.</p>
              <FooterActions>
                <button className="primary" disabled={!diagnosisRequested} onClick={() => { setGeneratedPlanConfig?.({ ...planConfig, format: "4주 실행 체크리스트형" }); setTasksGenerated?.(true); setSavedPlan?.(false); setSelectedTaskIds?.((recommendedTasksSeed || []).map((task) => task.id)); setCompletedTaskIds?.([]); go("plan-assign"); }}>주간 계획 다듬기</button>
              </FooterActions>
            </section>
          </Screen>
        )}

        {page === "plan-detail" && savedPlan && (
          <Screen title="확정된 실행 조회" subtitle="확정된 실행 계획을 계획 이력 상세와 같은 구조로 확인합니다." className="plan-history-detail-screen">
            <section className="result-hero plan-history-hero">
              <div className="card grow">
                <div className="section-heading-row"><div><span className="tag green">{planRecord.status}</span><h2>{planRecord.title}</h2></div><span className="plan-format-badge">{planRecord.format}</span></div>
                <InfoTable rows={[["생성일", planRecord.createdAt], ["실행 기간", planRecord.period], ["실행 방향", planRecord.direction], ["계획 상태", planRecord.status]]} />
              </div>
              <div className="score-card"><small>최종 완료율</small><strong>{planRecord.progress}%</strong><span>{planRecord.status === "진행 중" ? "현재 실행 중" : "저장된 결과"}</span></div>
            </section>

            <div className="grid three plan-history-summary-grid">
              <section className="card"><small>완료한 실행 항목</small><h3>{Math.round(16 * planRecord.progress / 100)}개</h3><p>전체 추천 실행 항목 16개 기준</p></section>
              <section className="card"><small>핵심 실행 영역</small><h3>{String(planRecord.direction || "").replace(" 중심", "")}</h3><p>진단 결과에서 우선순위가 높았던 영역</p></section>
              <section className="card"><small>기록 상태</small><h3>{planRecord.status === "진행 중" ? "계속 업데이트 중" : "수정 불가"}</h3><p>확정된 계획은 상세 조회 기준으로 보관됩니다.</p></section>
            </div>

            <section className="card">
              <div className="section-heading-row">
                <div>
                  <h3>실행 전/후 변화 요약</h3>
                  <p className="muted">저장된 계획의 실행 결과를 진단 기준 데이터와 비교해 보여줍니다.</p>
                </div>
                <span className="tag green">{result.status}</span>
              </div>
              <p className="plan-result-summary-text">{result.summary}</p>
              <div className="plan-result-metric-list compact">
                {(result.metrics || []).map((metric) => (
                  <div className={`plan-result-metric ${metric.tone}`} key={metric.label}>
                    <div>
                      <b>{metric.label}</b>
                      <small>{metric.note}</small>
                    </div>
                    <span><small>진단 당시</small><strong>{metric.before}</strong></span>
                    <span><small>실행 후</small><strong>{metric.after}</strong></span>
                    <em>{metric.change}</em>
                  </div>
                ))}
              </div>
            </section>

            <section className="card">
              <h3>확인 항목별 변화</h3>
              <div className="plan-result-check-grid">
                {(result.checks || []).map((item) => (
                  <article key={item.title}>
                    <span className="tag green">{item.result}</span>
                    <h4>{item.title}</h4>
                    <p><b>진단 당시</b>{item.before}</p>
                    <p><b>실행 후</b>{item.after}</p>
                  </article>
                ))}
              </div>
            </section>

            <section className="card">
              <h3>계획에 포함된 주요 실행 항목</h3>
              <div className="history-task-list">
                {recommendedTasksSeed.slice(0, 8).map((task, index) => (
                  <div key={task.id}><span className={index < Math.round(8 * planRecord.progress / 100) ? "history-task-status done" : "history-task-status"}>{index < Math.round(8 * planRecord.progress / 100) ? "완료" : planRecord.status === "진행 중" ? "진행 예정" : "미완료"}</span><span><b>{task.title}</b><small>{task.description}</small></span><em>{task.category}</em></div>
                ))}
              </div>
            </section>

            <FooterActions>
              <button className="ghost" onClick={() => go("plan-history")}>계획 이력 조회로</button>
              <button className="ghost" onClick={() => { setSelectedHistoryDiagnosis?.(diagnosisHistory?.[0]); go("diagnosis-result"); }}>연결된 진단 보기</button>
            </FooterActions>
          </Screen>
        )}

    </>
  );
}
