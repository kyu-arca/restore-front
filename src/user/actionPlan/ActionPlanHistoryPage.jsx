export default function PlanHistoryScreen({ ctx }) {
  const {
    MiniStat,
    PlanHistoryList,
    Screen,
    go,
    page,
    planHistory,
    savedPlan,
    setSelectedPlanHistoryId,
    showMessage,
  } = ctx;

  return (
    <>
        {page === "plan-history" && (
          <Screen title="계획 이력 조회" subtitle="최근 생성한 계획부터 최신순으로 확인합니다.">
            <section className="dashboard-kpis">
              <MiniStat label="전체 저장 계획" value={`${planHistory.length}개`} />
              <MiniStat label="현재 실행 중" value={`${planHistory.filter((item) => item.status === "진행 중").length}개`} />
              <MiniStat label="완료 계획" value={`${planHistory.filter((item) => item.status === "완료").length}개`} />
              <MiniStat label="평균 완료율" value={`${Math.round(planHistory.reduce((sum, item) => sum + item.progress, 0) / planHistory.length)}%`} />
            </section>
            <section className="card history-toolbar plan-history-toolbar">
              <input placeholder="계획명 또는 실행 방향 검색" />
              <select><option>전체 상태</option><option>진행 중</option><option>완료</option><option>종료</option></select>
              <select><option>최신순</option><option>완료율 높은 순</option><option>완료율 낮은 순</option></select>
              <button className="primary" onClick={() => showMessage("선택한 조건으로 계획 이력을 조회했습니다.")}>조회</button>
            </section>
            <section className="card">
              <div className="section-heading-row"><div><h3>저장된 실행 계획</h3><p className="muted">완료된 계획은 상세 보기에서 실행 전후 변화까지 확인할 수 있습니다.</p></div>{savedPlan && <button className="ghost" onClick={() => go("plan-detail")}>확정된 실행 조회</button>}</div>
              <PlanHistoryList items={planHistory.slice().sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))} onOpen={(item) => { setSelectedPlanHistoryId(item.id); go("plan-history-detail"); }} />
            </section>
          </Screen>
        )}

    </>
  );
}
