import { useState } from "react";
import { ReportButton } from "../common";

export default function FreeDetailPage({ post, liked, likeCount, onLike, onBack, onEdit, onDelete }) {
  const [commentText, setCommentText] = useState("");
  const [comments, setComments] = useState(post?.comments ?? []);
  const [likedComments, setLikedComments] = useState([]);
  const [replyingTo, setReplyingTo] = useState(null);
  const [replyText, setReplyText] = useState("");

  if (!post) return null;

  const toggleCommentLike = (id) =>
    setLikedComments((prev) => prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]);

  const submitComment = (event) => {
    event.preventDefault();
    const text = commentText.trim();
    if (!text) return;
    setComments((prev) => [...prev, {
      id: `CMT-${Date.now()}`,
      author: post.author,
      business: post.business,
      time: "방금",
      text,
      likes: 0,
      replies: [],
    }]);
    setCommentText("");
  };

  const submitReply = (event, commentId) => {
    event.preventDefault();
    const text = replyText.trim();
    if (!text) return;
    setComments((prev) => prev.map((c) => c.id === commentId ? {
      ...c,
      replies: [...(c.replies ?? []), {
        id: `REPLY-${Date.now()}`,
        author: post.author,
        business: post.business,
        time: "방금",
        text,
      }],
    } : c));
    setReplyText("");
    setReplyingTo(null);
  };

  return (
    <main className="community-detail-main">
      <article className="free-detail-page card">

        {/* 상단 네비 */}
        <div className="detail-page-head free-detail-actions-v87">
          <button type="button" onClick={onBack}>← 목록으로</button>

          <div className="detail-page-head-right">
            {onEdit && (
              <button type="button" className="outline" onClick={onEdit}>
                수정
              </button>
            )}

            {onDelete && (
              <button type="button" className="outline danger" onClick={onDelete}>
                삭제
              </button>
            )}

            <ReportButton label="신고" />
          </div>
        </div>

        {/* 게시판 라벨 */}
        <div className="free-detail-board-label">
          <span className="community-badge free">{post.industry}</span>
        </div>

        <h1 className="free-detail-title">{post.title}</h1>

        {/* 작성자 정보 */}
        <div className="free-detail-author-row">
          <div className="free-detail-author-avatar">
            {post.author?.[0] ?? "U"}
          </div>
          <div className="free-detail-author-info">
            <div className="free-detail-author-name">
              <b>{post.author}</b>
              <span className="free-detail-author-role">일반멤버</span>
            </div>
            <div className="free-detail-author-meta">
              <span>{post.business}</span>
              <span>·</span>
              <span>{post.district} {post.dong}</span>
            </div>
          </div>
        </div>

        {/* 날짜·조회 / 댓글 수 */}
        <div className="free-detail-author-last-row">
          <div className="free-detail-author-last-left">
            <span>{post.createdAt}</span>
            <span>·</span>
            <span>조회 {post.views}</span>
          </div>
          <div className="free-detail-comment-count">
            <span className="material-symbols-outlined">chat_bubble_outline</span>
            댓글 {comments.length}
          </div>
        </div>

        <hr className="free-detail-divider" />

        {/* 본문 */}
        <div
          className="free-detail-content"
          dangerouslySetInnerHTML={{ __html: post.content }}
        />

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
              좋아요 {likeCount}
            </button>
            <span className="free-detail-footer-comment">
              <span className="material-symbols-outlined">chat_bubble_outline</span>
              댓글 {comments.length}
            </span>
          </div>
        </div>

        {/* 댓글 섹션 */}
        <section className="comment-section">
          <h2>댓글 {comments.length}</h2>

          {comments.map((comment) => (
            <div className="comment-item" key={comment.id}>

              <div className="comment-row">
                <div className="comment-author-avatar">
                  {comment.author?.[0] ?? "U"}
                </div>
                <div className="comment-row-body">
                  <div className="comment-author-row">
                    <b>{comment.author}</b>
                    <small>{comment.business}</small>
                  </div>
                  <p>{comment.text}</p>
                  <div className="comment-footer">
                    <span className="comment-time">{comment.time}</span>
                    <button
                      type="button"
                      className="comment-action-btn"
                      onClick={() => setReplyingTo(replyingTo === comment.id ? null : comment.id)}
                    >
                      답글쓰기
                    </button>
                  </div>
                </div>
                <div className="comment-right-actions">
                  <ReportButton label="신고" />
                  <button
                    type="button"
                    className={`comment-like-btn ${likedComments.includes(comment.id) ? "liked" : ""}`}
                    onClick={() => toggleCommentLike(comment.id)}
                  >
                    <span className="material-symbols-outlined">
                      {likedComments.includes(comment.id) ? "favorite" : "favorite_border"}
                    </span>
                    <span>{(comment.likes ?? 0) + (likedComments.includes(comment.id) ? 1 : 0)}</span>
                  </button>
                </div>
              </div>

              {/* 대댓글 목록 */}
              {comment.replies?.length > 0 && (
                <div className="reply-list">
                  {comment.replies.map((reply) => (
                    <div className="reply-row" key={reply.id}>
                      <span className="reply-indent-icon">ㄴ</span>
                      <div className="comment-row" style={{ flex: 1 }}>
                        <div className="comment-author-avatar">
                          {reply.author?.[0] ?? "U"}
                        </div>
                        <div className="comment-row-body">
                          <div className="comment-author-row">
                            <b>{reply.author}</b>
                            <small>{reply.business}</small>
                          </div>
                          <p>{reply.text}</p>
                          <div className="comment-footer">
                            <span className="comment-time">{reply.time}</span>
                          </div>
                        </div>
                        <div className="comment-right-actions">
                          <ReportButton label="신고" />
                          <button type="button" className="comment-like-btn">
                            <span className="material-symbols-outlined">favorite_border</span>
                            <span>0</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* 대댓글 입력창 */}
              {replyingTo === comment.id && (
                <div className="reply-compose">
                  <input
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder={`${comment.author}님에게 답글 작성`}
                    autoFocus
                  />
                  <button type="button" className="reply-cancel-btn" onClick={() => setReplyingTo(null)}>취소</button>
                  <button className="primary" type="button" onClick={(e) => submitReply(e, comment.id)}>등록</button>
                </div>
              )}
            </div>
          ))}

          {/* 댓글 입력 */}
          <form className="comment-compose" onSubmit={submitComment}>
            <input
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="댓글을 입력하세요."
            />
            <button className="primary" type="submit">댓글 등록</button>
          </form>
        </section>

      </article>
    </main>
  );
}
