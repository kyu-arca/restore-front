export default function AdminMembersScreen({ ctx }) {
  const {
    AdminToolbar,
    Screen,
    adminMembersSeed,
    go,
    page,
    setSelectedAdminMember,
  } = ctx;

  return (
    <>
        {page === "admin-members" && (
          <Screen title="회원 관리" subtitle="조건별 회원 목록을 조회하고 상세 정보를 확인합니다.">
            <AdminToolbar placeholder="이름 또는 이메일 검색" />
            <section className="card admin-list">
              {adminMembersSeed.map((member) => (
                <div className="admin-list-row" key={member.id}>
                  <div><b>{member.name}</b><small>{member.email}</small></div>
                  <span>사업장 {member.businesses}개</span><span>{member.status}</span><span>{member.joinedAt}</span>
                  <button className="ghost small" onClick={() => { setSelectedAdminMember(member); go("admin-member-detail"); }}>상세 조회</button>
                </div>
              ))}
            </section>
          </Screen>
        )}

    </>
  );
}
