export default function AdminBoardScreen({ ctx }) {
  const { Screen, page,
  } = ctx;

  return (
    <>
        {page === "admin-board" && (
          <Screen title="게시판 관리" subtitle="부적절한 게시글과 댓글을 확인하고 처리 이력을 남깁니다.">
            <section className="card admin-list">
              {[
                ["매출 파일T-101", "광고성 게시글 신고", "검토 필요"],
                ["COMMENT-77", "욕설 포함 댓글", "처리 대기"],
                ["매출 파일T-98", "중복 게시글", "처리 완료"],
              ].map(([id, title, status]) => (
                <div className="admin-list-row" key={id}><div><b>{title}</b><small>{id}</small></div><span>{status}</span><span>신고 3건</span><span>2025.05.10</span><button className="ghost small" onClick={() => alert("처리 이력이 저장되었습니다.")}>처리</button></div>
              ))}
            </section>
          </Screen>
        )}

    </>
  );
}
