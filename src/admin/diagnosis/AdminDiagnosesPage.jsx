export default function AdminDiagnosesScreen({ ctx }) {
  const { AdminToolbar, Screen, diagnosisHistory, page } = ctx;

  return (
    <>
      {page === "admin-diagnoses" && (
        <Screen
          title="AI 진단 관리"
          subtitle="사업장, 회원, 기간별 AI 진단 이력을 조회합니다."
        >
          <AdminToolbar placeholder="사업장 번호 또는 회원 ID 검색" />
          <section className="card">
            <div className="table">
              <div className="tr th">
                <span>진단 ID</span>
                <span>생성일</span>
                <span>목적</span>
                <span>점수</span>
                <span>프롬프트 버전</span>
                <span>사업장</span>
              </div>
              {diagnosisHistory.map((item) => (
                <div className="tr" key={item.id}>
                  <span>{item.id}</span>
                  <span>{item.createdAt}</span>
                  <span>{item.purpose}</span>
                  <span>{item.score}</span>
                  <span>v1.3</span>
                  <span>BIZ-001</span>
                </div>
              ))}
            </div>
          </section>
        </Screen>
      )}
    </>
  );
}
