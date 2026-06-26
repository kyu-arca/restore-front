export default function TradeDetailPage({ post, nickname, onBack, onInquiry, liked, likeCount, onLike }) {
  const isMine = post.owner === nickname;

  return (
    <main className="community-detail-main">
      <article className="free-detail-page card">

        {/* 상단 네비게이션 및 진행 상태 */}
        <div className="detail-page-head free-detail-actions-v87">
          <button type="button" onClick={onBack}>← 목록으로</button>
          <span className={`application-status ${post.status === "모집 중" ? "승인" : ""}`}>
            {post.status}
          </span>
        </div>

        {/* 게시판 라벨 및 타입 (제공/요청) */}
        <div className="free-detail-board-label">
          {/* 이전 가이드에서 매칭한 톤온톤 클래스명 적용 */}
          <span className={`community-tag-${post.type === "제공" ? "제공" : "요청"}`}>
            {post.type}
          </span>
        </div>

        {/* 게시글 제목 */}
        <h1 className="free-detail-title">{post.title}</h1>

        {/* 작성자 정보 */}
        <div className="free-detail-author-row">
          <div className="free-detail-author-avatar">
            {post.owner?.[0] ?? "U"}
          </div>
          <div className="free-detail-author-info">
            <div className="free-detail-author-name">
              <b>{post.owner}</b>
              <span className="free-detail-author-role">일반멤버</span>
            </div>
            <div className="free-detail-author-meta">
              <span>{post.place}</span> {/* 기존 테이블의 지역 데이터 연동 */}
            </div>
          </div>
        </div>

        {/* 등록일 및 조회수 */}
        <div className="free-detail-author-last-row">
          <div className="free-detail-author-last-left">
            <span>{post.createdAt ?? "방금 전"}</span>
            <span>·</span>
            <span>조회 {post.views ?? 0}</span>
          </div>
        </div>

        <hr className="free-detail-divider" />

        {/* 거래 정보 구조화 본문 */}
        <dl className="collab-detail-dl">
          <div><dt>거래 품목</dt><dd>{post.item}</dd></div>
          <div><dt>거래 수량</dt><dd>{post.quantity}</dd></div>
          <div><dt>희망 가격</dt><dd>{post.price}</dd></div>
          <div><dt>거래 지역</dt><dd>{post.place}</dd></div>
          <div><dt>거래 상태</dt><dd>{post.status}</dd></div>
        </dl>

        {/* 상세 설명 글 내용 */}
        <div className="trade-detail-description" style={{ margin: "24px 0", fontSize: "14px", lineHeight: "1.6", color: "#333" }}>
          {post.description}
        </div>

        {/* 하단 푸터 (좋아요 및 문의/신청 버튼) */}
        <div className="free-detail-footer">
          <div className="free-detail-footer-left">
            <button
              type="button"
              className={`free-detail-like-btn ${liked ? "liked" : ""}`}
              onClick={onLike}
            >
              <span className="material-symbols-outlined">
                {liked ? "favorite" : "favorite_border"}
              </span>
              좋아요 {likeCount ?? 0}
            </button>
          </div>
          
          <div className="free-detail-footer-right">
            {isMine ? (
              <span className="collab-detail-mine-note">내가 작성한 글입니다.</span>
            ) : (
              <button
                className="primary collab-detail-inquiry-btn"
                onClick={() => onInquiry("재고거래", post)}
                type="button"
              >
                문의하기
              </button>
            )}
          </div>
        </div>

      </article>
    </main>
  );
}
