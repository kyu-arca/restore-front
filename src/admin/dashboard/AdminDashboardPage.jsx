export default function AdminDashboardScreen({ ctx }) {
  const {
    AdminSimpleTable,
    MiniStat,
    Screen,
    adminMembersSeed,
    diagnosisHistory,
    page,
  } = ctx;

  return (
    <>
        {page === "admin-dashboard" && (
          <Screen title="관리자 대시보드" subtitle="서비스 운영 현황을 요약 지표로 확인합니다.">
            <div className="dashboard-kpis">
              <MiniStat label="전체 회원" value="1,248명" />
              <MiniStat label="등록 사업장" value="1,536개" />
              <MiniStat label="AI 진단 생성" value="3,842건" />
              <MiniStat label="오늘 가입" value="18명" />
            </div>
            <div className="grid two">
              <section className="card"><h3>최근 가입 회원</h3><AdminSimpleTable rows={adminMembersSeed.map((m) => [m.name, m.email, m.status])} /></section>
              <section className="card"><h3>최근 AI 진단 현황</h3><AdminSimpleTable rows={diagnosisHistory.slice(0, 3).map((d) => [d.createdAt, d.purpose, `${d.score}점`])} /></section>
            </div>
          </Screen>
        )}

    </>
  );
}
