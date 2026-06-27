import { ReportButton } from "../common";

export default function CollaborationDetailPage({ post, nickname, onBack, onInquiry, liked, likeCount, onLike }) {
  const isMine = post.owner === nickname;

  if (!post) return null;

  return (
    <main className="community-detail-main">
      <article className="free-detail-page card">

        {/* 상단 네비 */}
        <div className="detail-page-head free-detail-actions-v87">
          <button type="button" onClick={onBack}>← 목록으로</button>
          <div className="detail-page-head-right">
            <ReportButton label="신고" />
            <span className={`application-status ${post.status === "모집 중" ? "승인" : ""}`}>
              {post.status}
            </span>
          </div>
        </div>

        {/* 게시판 라벨 */}
        <div className="free-detail-board-label">
          <span className="community-badge collab">{post.type}</span>
        </div>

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
              <span>{post.business}</span>
              <span>·</span>
              <span>{post.place}</span>
            </div>
          </div>
        </div>

        {/* 날짜·조회(좌) / 신청 수(우) */}
        <div className="free-detail-author-last-row">
          <div className="free-detail-author-last-left">
            <span>{post.createdAt}</span>
            <span>·</span>
            <span>조회 {post.views ?? 0}</span>
          </div>
          <div className="free-detail-comment-count">
            <span className="material-symbols-outlined">group</span>
            신청 {post.inquiries ?? 0}
          </div>
        </div>

        <hr className="free-detail-divider" />

        {/* 구조화 본문 */}
        <dl className="collab-detail-dl">
          <div><dt>모집 역할</dt><dd>{post.role}</dd></div>
          <div><dt>진행 기간</dt><dd>{post.period}</dd></div>
          <div><dt>업종 / 지역</dt><dd>{post.category} · {post.place}</dd></div>
          <div><dt>진행 상태</dt><dd>{post.status}</dd></div>
        </dl>

        {/* 본문 */}
        <p className="free-detail-content">
          {post.description}
        </p>

        {/* 하단 푸터 */}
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
            <span className="free-detail-footer-comment">
              <span className="material-symbols-outlined">group</span>
              신청 {post.inquiries ?? 0}
            </span>
          </div>
          <div className="free-detail-footer-right">
            {isMine ? (
              <span className="collab-detail-mine-note">내가 작성한 글입니다.</span>
            ) : (
              <button
                className="primary collab-detail-inquiry-btn"
                onClick={onInquiry}
                type="button"
              >
                협업 신청하기
              </button>
            )}
          </div>
        </div>

      </article>
    </main>
  );
}
