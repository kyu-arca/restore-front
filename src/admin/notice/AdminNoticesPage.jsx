export default function AdminNoticesScreen({ ctx }) {
  const {
    AdminSimpleTable,
    Screen,
    notices,
    page,
    setNotices,
  } = ctx;

  return (
    <>
        {page === "admin-notices" && (
          <Screen title="공지사항 관리" subtitle="공지사항을 등록, 수정, 삭제합니다.">
            <section className="card">
              <div className="section-heading-row"><h3>공지사항 목록</h3><button className="primary" onClick={() => setNotices((prev) => [...prev, { id: `NOT-${prev.length+1}`, title: "새 공지사항", scope: "전체", pinned: false, createdAt: "2025.05.10" }])}>공지 등록</button></div>
              <AdminSimpleTable rows={notices.map((n) => [n.title, n.scope, n.pinned ? "상단 고정" : "일반", n.createdAt])} />
            </section>
          </Screen>
        )}

    </>
  );
}
