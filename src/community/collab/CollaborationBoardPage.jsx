export default function CollaborationBoardPage({ 
  posts, 
  nickname, 
  openInquiryChat, 
  openWrite, 
  likedIds, 
  toggleLike, 
  currentLike, 
  onOpenDetail // 이 함수가 TradeDetailPage를 여는 역할을 합니다.
}) {
  return (
    <>
      <table className="board-table">
        <thead>
          <tr>
            <th className="col-title">제목</th>
            <th className="col-author">작성자</th>
            <th className="col-date">지역</th>
            <th className="col-views">신청</th>
            <th className="col-status">상태</th>
          </tr>
        </thead>
        <tbody>
          {posts.map((post) => {
            return (
              /* 변경: 불필요하게 중첩된 <tr> 제거 및 단일 <tr> 구조로 정렬 */
              <tr 
                key={post.id} 
                className="board-row" 
                onClick={() => onOpenDetail(post.id)}
                style={{ cursor: 'pointer' }} /* 사용자 경험을 위해 마우스 커서 추가 */
              >
                <td className="col-title">
                  {/* TradeBoardPage의 post.type 구조와 완벽히 동일하게 매핑 */}
                  <span className="board-label board-label-collab">{post.type}</span>
                  <span className="board-row-title">{post.title}</span>
                </td>
                <td className="col-author">{post.owner}</td>
                <td className="col-date">{post.place}</td>
                <td className="col-views">{post.inquiries ?? 0}</td>
                <td className="col-status">
                  <span className={`application-status ${post.status === "모집 중" ? "승인" : ""}`}>
                    {post.status}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <div className="board-write-wrap">
        <button className="board-write-btn" onClick={openWrite} type="button">
          <span className="material-symbols-outlined" style={{ fontSize: "16px", verticalAlign: "middle" }}>border_color</span>
          협업 글 등록
        </button>
      </div>
    </>
  );
}
