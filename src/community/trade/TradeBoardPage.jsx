export default function TradeBoardPage({ 
  posts, 
  nickname, 
  openInquiryChat, 
  openWrite, 
  keyword, 
  onKeywordChange, 
  postCount,
  onOpenDetail // ✅ 부모에게 클릭한 포스트 ID를 전달할 함수
}) {
  return (
    <div style={{ position: "relative" }}>
      <table className="board-table">
        <thead>
          <tr>
            <th className="col-title">제목</th>
            <th className="col-author">작성자</th>
            <th className="col-date">지역</th>
            <th className="col-views">품목</th>
            <th className="col-likes">가격</th>
            <th className="col-status">상태</th>
          </tr>
        </thead>
        <tbody>
          {posts.map((post) => {
            return (
              <tr key={post.id} style={{ display: "contents" }}>
                <tr 
                  className="board-row" 
                  onClick={() => onOpenDetail(post.id)} // ✅ 클릭 시 ID 전달
                  style={{ cursor: "pointer" }}
                >
                  <td className="col-title">
                    <span className={`trade-type-badge ${post.type}`}>{post.type}</span>
                    <span className="board-row-title">{post.title}</span>
                  </td>
                  <td className="col-author">{post.owner}</td>
                  <td className="col-date">{post.place}</td>
                  <td className="col-views">{post.item}</td>
                  <td className="col-likes">{post.price}</td>
                  <td className="col-status">
                    <span className={`application-status ${post.status === "모집 중" ? "승인" : ""}`}>
                      {post.status}
                    </span>
                  </td>
                </tr>
              </tr>
            );
          })}
        </tbody>
      </table>

      <div className="board-write-wrap">
        <button className="board-write-btn" onClick={openWrite} type="button">
          <span className="material-symbols-outlined" style={{ fontSize: "16px", verticalAlign: "middle" }}>border_color</span>
          재고거래 등록
        </button>
      </div>
    </div>
  );
}
