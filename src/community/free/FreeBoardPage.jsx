export default function FreeBoardPage({ posts, showBoardLabel, currentLike, onOpenDetail, onWrite }) {
  return (
    <div style={{ position: "relative" }}>
      <table className="board-table">
        <thead>
          <tr>
            <th className="col-title">제목</th>
            <th className="col-author">작성자</th>
            <th className="col-date">작성일</th>
            <th className="col-views">조회</th>
            <th className="col-likes">좋아요</th>
          </tr>
        </thead>
        <tbody>
          {posts.map((post) => {
            return (
              <tr key={post.id} style={{ display: "contents" }}>
                <tr
                  className="board-row"
                  onClick={() => onOpenDetail(post.id, post.boardType)}
                >
                  <td className="col-title">
                    {showBoardLabel && (
                      <span className={`board-label board-label-${post.boardType}`}>
                        {post.boardLabel}
                      </span>
                    )}
                    {post.type && (
                      <span className={`community-tag community-tag-${post.type}`}>
                        {post.type}
                      </span>
                    )}
                    <span className="board-row-title">{post.title}</span>
                    {post.comments?.length > 0 && (
                      <span className="board-comment-count">[{post.comments.length}]</span>
                    )}
                  </td>
                  <td className="col-author">{post.author}</td>
                  <td className="col-date">{post.createdAt}</td>
                  <td className="col-views">{post.views ?? 0}</td>
                  <td className="col-likes">{currentLike(post)}</td>
                </tr>
              </tr>
            );
          })}
        </tbody>
      </table>
      <div className="board-write-wrap">
        <button className="board-write-btn" onClick={onWrite} type="button">
          <span className="material-symbols-outlined" style={{ fontSize: "16px", verticalAlign: "middle" }}>border_color</span>
          글 쓰기
        </button>
      </div>
    </div>
  );
}
