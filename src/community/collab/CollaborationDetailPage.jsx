import { useState } from "react";
import { ReportButton } from "../common";
import { AppIcon } from "../../atoms";

export default function CollaborationDetailPage({ post, nickname, onBack, onInquiry, liked, likeCount, onLike, onEdit, onDelete }) {
  const isMine = post.owner === nickname;
  const [showForm, setShowForm] = useState(false);
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  if (!post) return null;

  const handleSubmit = () => {
    if (!message.trim()) return alert("신청 내용을 입력해주세요.");
    onInquiry(message.trim());
    setSubmitted(true);
    setShowForm(false);
  };

  return (
    <main className="community-detail-main">
      <article className="free-detail-page card">

        {/* 상단 네비 */}
        <div className="detail-page-head free-detail-actions-v87">
          <button type="button" className="community-detail-action-button is-back" onClick={onBack}>
            <AppIcon name="arrow_back" size={15} />
            <span>목록으로</span>
          </button>
          <div className="detail-page-head-right">
            {isMine ? (
              <>
                <button type="button" className="community-detail-action-button is-edit" onClick={onEdit}>
                  <AppIcon name="edit" size={15} />
                  <span>수정</span>
                </button>
                <button type="button" className="community-detail-action-button is-danger" onClick={onDelete}>
                  <AppIcon name="delete" size={15} />
                  <span>삭제</span>
                </button>
              </>
            ) : (
              <>
                <ReportButton label="신고" targetType="POST" targetId={post.id} />
                <span className={`application-status ${post.status === "모집 중" ? "승인" : ""}`}>
                  {post.status}
                </span>
              </>
            )}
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

        {/* 날짜·조회 / 신청 수 */}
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

        <dl className="collab-detail-dl">
          <div><dt>모집 역할</dt><dd>{post.role}</dd></div>
          <div><dt>모집 인원</dt><dd>{post.recruitCount ?? 0}명</dd></div>
          <div><dt>모집 마감일</dt><dd>{post.deadline}</dd></div>
          <div><dt>진행 기간</dt><dd>{post.period}</dd></div>
          <div><dt>업종 / 지역</dt><dd>{post.categoryLabel} · {post.place}</dd></div>
          <div><dt>진행 상태</dt><dd>{post.status}</dd></div>
        </dl>

        <p className="free-detail-content">{post.description}</p>

        <hr className="free-detail-divider" />

        {/* 신청 폼 */}
        {!isMine && !post.isApplied && (
          <div className="collab-apply-section">
            {submitted ? (
              <div className="collab-apply-done">
                <span className="material-symbols-outlined">check_circle</span>
                신청이 완료되었습니다. 게시글 작성자가 확인 후 연락드릴 예정입니다.
              </div>
            ) : showForm ? (
              <div className="collab-apply-form">
                <div className="collab-apply-form-head">
                  <h3>협업 신청</h3>
                  <p>신청 내용은 게시글 작성자의 받은 신청 내역에 전달됩니다.</p>
                </div>
                <div className="collab-apply-meta">
                  <span className="material-symbols-outlined">storefront</span>
                  {nickname} · {post.business}
                </div>
                <textarea
                  className="collab-apply-textarea"
                  placeholder="협업을 신청하는 이유나 제안 내용을 간단히 작성해주세요. (최대 300자)"
                  maxLength={300}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={4}
                />
                <div className="collab-apply-char">{message.length}/300</div>
                <div className="collab-apply-actions">
                  <button type="button" onClick={() => { setShowForm(false); setMessage(""); }}>취소</button>
                  <button type="button" className="primary" onClick={handleSubmit}>신청 보내기</button>
                </div>
              </div>
            ) : null}
          </div>
        )}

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
            ) : post.isApplied ? (
              <span className="collab-detail-mine-note">신청 완료</span>
            ) : submitted ? (
              <span className="collab-detail-mine-note">신청 완료</span>
            ) : (
              <button
                className="primary collab-detail-inquiry-btn"
                onClick={() => setShowForm((prev) => !prev)}
                type="button"
              >
                {showForm ? "신청 접기" : "협업 신청하기"}
              </button>
            )}
          </div>
        </div>
      </article>
    </main>
  );
}
