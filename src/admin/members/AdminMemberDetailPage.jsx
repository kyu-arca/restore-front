export default function AdminMemberDetailScreen({ ctx }) {
  const {
    AdminSimpleTable,
    InfoTable,
    Screen,
    adminBusinessesSeed,
    page,
    selectedAdminMember,
  } = ctx;

  return (
    <>
        {page === "admin-member-detail" && (
          <Screen title="회원 통합 상세 조회" subtitle="회원 기본 정보, 사업장, AI 진단 사용 내역과 포인트 내역을 한 화면에서 확인합니다.">
            <div className="grid two">
              <section className="card"><h3>회원 기본 정보</h3><InfoTable rows={[
                ["회원 ID", selectedAdminMember.id],
                ["이름", selectedAdminMember.name],
                ["이메일", selectedAdminMember.email],
                ["상태", selectedAdminMember.status],
                ["가입일", selectedAdminMember.joinedAt],
                ["AI 진단 사용 횟수", "12회"],
                ["잔여 포인트", "42,000P"],
              ]} /></section>
              <section className="card"><h3>등록 사업장 정보</h3><AdminSimpleTable rows={adminBusinessesSeed.filter((b) => b.owner === selectedAdminMember.name).map((b) => [b.name, b.category, b.status])} /></section>
              <section className="card"><h3>AI 진단 사용 내역</h3><AdminSimpleTable rows={[["2026.06.16", "폐기/손실 확인", "5,000P 차감"], ["2026.05.28", "광고비와 예약채널 비교", "5,000P 차감"], ["2026.05.03", "정산 항목 누락 확인", "5,000P 차감"]]} /></section>
              <section className="card"><h3>포인트 충전/사용 내역</h3><AdminSimpleTable rows={[["충전", "+30,000P", "잔여 42,000P"], ["AI 진단 사용", "-5,000P", "잔여 12,000P"], ["관리자 조정", "+2,000P", "잔여 17,000P"]]} /></section>
            </div>
          </Screen>
        )}

    </>
  );
}
