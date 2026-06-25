import { getTaskRoutineTexts } from "./actionPlanUiData";

export default function PlanPreviewScreen({ ctx }) {
  const {
    FooterActions,
    InfoTable,
    PlanWeekAccordions,
    Screen,
    activeClosedDays,
    assignments,
    go,
    page,
    planConfig,
    selectedTasks,
    setCompletedTaskIds,
    setSavedPlan,
  } = ctx;

  const routineSource = selectedTasks?.[0];
  const routines = getTaskRoutineTexts(routineSource).slice(0, 3);

  return (
    <>
        {page === "plan-preview" && (
          <Screen title="실행 계획 미리보기" subtitle="저장 전에 주간 목표, 선택 실행 항목, 완료 기준을 최종 확인합니다." className="plan-preview-readable-screen">
            <section className="card plan-preview-aligned-card">
              <h3>최종 실행 계획 요약</h3>
              <InfoTable
                rows={[
                  ["계획 제목", "매출 회복 집중 실행 계획"],
                  ["계획 형식", planConfig.format],
                  ["계획 기간", `${planConfig.periodStart} ~ ${planConfig.periodEnd}`],
                  ["전체 목표", "상위 판매 메뉴 주문량과 손실 금액을 같은 기준으로 4주 동안 점검합니다."],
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
              <h3>주차별 실행 항목</h3>
              <p className="muted">각 주차를 펼쳐 해당 기간의 실행 항목와 완료 기준을 확인합니다.</p>
              <PlanWeekAccordions format={planConfig.format} tasks={selectedTasks} assignments={assignments} mode="preview" closedDays={activeClosedDays} hideRoutines />
            </section>

            <FooterActions>
              <button className="ghost" onClick={() => go("plan-assign")}>이전</button>
              <button
                className="primary"
                onClick={() => {
                  setSavedPlan(true);
                  setCompletedTaskIds([]);
                  go("plan-detail");
                }}
              >
                실행 계획 저장
              </button>
            </FooterActions>
          </Screen>
        )}

    </>
  );
}
