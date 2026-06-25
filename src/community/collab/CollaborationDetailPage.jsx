export default function CollaborationDetailPage({ post, nickname, onBack, onInquiry, liked, likeCount, onLike }) {
  const isMine = post.owner === nickname;

  return (
    <div className="collab-detail-page">

      {/* 상단 네비 */}
      <div className="collab-detail-nav">
        <button className="collab-detail-back" onClick={onBack} type="button">
          ← 목록으로
        </button>
        <span className={`application-status ${post.status === "모집 중" ? "승인" : ""}`}>
          {post.status}
        </span>
      </div>

      {/* 제목 영역 */}
      <div className="collab-detail-head">
        <span className="board-label board-label-collab">{post.category}</span>
        <h2 className="collab-detail-title">{post.title}</h2>
        <div className="collab-detail-meta">
          <span>{post.owner}</span>
          <span>·</span>
          <span>{post.business}</span>
          <span>·</span>
          <span>{post.place}</span>
        </div>
      </div>

      <hr className="collab-detail-divider" />

      {/* 본문 */}
      <div className="collab-detail-body">
        <dl className="collab-detail-dl">
          <div><dt>모집 내용</dt><dd>{post.description}</dd></div>
          <div><dt>모집 역할</dt><dd>{post.role}</dd></div>
          <div><dt>진행 기간</dt><dd>{post.period}</dd></div>
          <div><dt>업종 / 지역</dt><dd>{post.category} · {post.place}</dd></div>
          <div><dt>진행 상태</dt><dd>{post.status}</dd></div>
        </dl>
      </div>

      {/* 조회 / 좋아요 */}
      <div className="collab-detail-stats">
        <span className="collab-stat-views">
          <span className="material-symbols-outlined">visibility</span>
          조회 {post.views ?? 0}
        </span>
        <button
          className={`collab-stat-like ${liked ? "liked" : ""}`}
          onClick={onLike}
          type="button"
        >
          <span className="material-symbols-outlined">
            {liked ? "favorite" : "favorite_border"}
          </span>
          좋아요 {likeCount ?? 0}
        </button>
      </div>

      {/* 하단 액션 */}
      <div className="collab-detail-actions">
        {isMine ? (
          <span className="collab-detail-mine-note">내가 작성한 글입니다.</span>
        ) : (
          <button className="primary collab-detail-inquiry-btn" onClick={onInquiry} type="button">
            협업 문의하기
          </button>
        )}
      </div>

    </div>
  );
}
