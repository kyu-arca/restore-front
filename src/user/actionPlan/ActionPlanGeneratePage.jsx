export default function PlanGenerateScreen({ ctx }) {
  const {
    page,
    Screen,
    FooterActions,
    diagnosisRequested,
    activeDiagnosis,
    go,
  } = ctx;

  if (page !== "plan-generate") return null;

  const moveToPlanDetail = () => {
    go("plan-detail");
  };

  if (!diagnosisRequested) {
    return (
      <Screen
        title="진단 및 계획 생성하기"
        subtitle="AI 진단을 먼저 완료해야 실행 계획을 확인할 수 있습니다."
      >
        <section className="empty-state plan-locked-state">
          <span className="tag">진단 필요</span>
          <h3>연결할 AI 진단 결과가 없습니다.</h3>
          <p>먼저 진단 요청을 진행해 주세요.</p>
          <FooterActions>
            <button className="primary" onClick={() => go("diagnosis-start")}>
              AI 진단 요청하러 가기
            </button>
          </FooterActions>
        </section>
      </Screen>
    );
  }

  return (
    <Screen
      title="실행 계획 확인으로 이동"
      subtitle="AI 진단 결과로 생성된 4주 실행 계획을 확인합니다."
    >
      <section className="card plan-direct-jump-card">
        <span className="tag green">4주 실행 체크리스트형 고정</span>
        <h3>{activeDiagnosis.oneLine}</h3>
        <p>진단 결과에서 생성된 실행계획과 요일별 계획을 확인할 수 있습니다.</p>
        <FooterActions>
          <button className="ghost" onClick={() => go("diagnosis-result")}>
            진단 결과로 돌아가기
          </button>
          <button className="primary" onClick={moveToPlanDetail}>
            실행 계획 확인
          </button>
        </FooterActions>
      </section>
    </Screen>
  );
}
