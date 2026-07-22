import { useMemo, useRef, useState } from "react";
import { ReportButton } from "../common";
import { hydratePostImages } from "../common/postImageHtml";
import { useComments } from "../hooks/useComments";
import { getFreePostImageAccess } from "./freeApi";
import { AppIcon } from "../../atoms";

export default function FreeDetailPage({
  post,
  liked,
  likeCount,
  onLike,
  onBack,
  onEdit,
  onDelete,
  businessId,
}) {
  const [commentText, setCommentText] = useState("");
  const [replyingTo, setReplyingTo] = useState(null);
  const [replyText, setReplyText] = useState("");
  const [refreshedImages, setRefreshedImages] = useState({
    postId: null,
    files: null,
  });
  const refreshingImages = useRef(false);

  const { comments, addComment, addReply, removeComment, toggleLike } =
    useComments(post?.id, businessId);

  const hydratedContent = useMemo(
    () =>
      hydratePostImages(
        post?.content,
        refreshedImages.postId === post?.id
          ? refreshedImages.files
          : (post?.files ?? []),
      ),
    [post?.content, post?.files, post?.id, refreshedImages],
  );

  if (!post) return null;

  const refreshImageAccess = async (event) => {
    if (event.target.tagName !== "IMG" || refreshingImages.current) return;
    refreshingImages.current = true;
    try {
      setRefreshedImages({
        postId: post.id,
        files: await getFreePostImageAccess(post.id),
      });
    } catch (error) {
      console.error("자유글 이미지 URL 재발급 실패", error);
    } finally {
      refreshingImages.current = false;
    }
  };

  const submitComment = async (event) => {
    event.preventDefault();
    const text = commentText.trim();
    if (!text) return;
    await addComment(text);
    setCommentText("");
  };

  const submitReply = async (event, commentId) => {
    event.preventDefault();
    const text = replyText.trim();
    if (!text) return;
    await addReply(commentId, text);
    setReplyText("");
    setReplyingTo(null);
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
            {onEdit ? (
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
              <ReportButton label="신고" targetType="POST" targetId={post.id} />
            )}
          </div>
        </div>

        {/* 게시판 라벨 */}
        <div className="free-detail-board-label">
          <span className="community-badge free">{post.type}</span>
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
              <span>{post.place}</span>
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
            <span className="material-symbols-outlined">
              chat_bubble_outline
            </span>
            댓글 {comments.length}
          </div>
        </div>

        <hr className="free-detail-divider" />

        {/* 본문 */}
        <div
          className="free-detail-content"
          dangerouslySetInnerHTML={{ __html: hydratedContent }}
          onErrorCapture={refreshImageAccess}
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
              <span className="material-symbols-outlined">
                chat_bubble_outline
              </span>
              댓글 {comments.length}
            </span>
          </div>
        </div>

        {/* 댓글 섹션 */}
        <section className="comment-section">
          <h2>댓글 {comments.length}</h2>

          {comments.map((comment) => (
            <div className="comment-item" key={comment.id}>
              {comment.isDeleted ? (
                <div className="comment-row">
                  <div className="comment-row-body">
                    <p className="comment-deleted-text">삭제된 댓글입니다.</p>
                  </div>
                </div>
              ) : (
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
                      <span className="comment-time">{comment.createdAt}</span>
                      <button
                        type="button"
                        className="comment-action-btn"
                        onClick={() =>
                          setReplyingTo(
                            replyingTo === comment.id ? null : comment.id,
                          )
                        }
                      >
                        답글쓰기
                      </button>
                      {comment.isOwner && (
                        <button
                          type="button"
                          className="comment-action-btn"
                          onClick={() => removeComment(comment.id)}
                        >
                          삭제
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="comment-right-actions">
                    {!comment.isOwner && (
                      <ReportButton
                        label="신고"
                        targetType="COMMENT"
                        targetId={comment.id}
                      />
                    )}
                    <button
                      type="button"
                      className={`comment-like-btn ${comment.isLiked ? "liked" : ""}`}
                      onClick={() => toggleLike(comment.id)}
                    >
                      <span className="material-symbols-outlined">
                        {comment.isLiked ? "favorite" : "favorite_border"}
                      </span>
                      <span>{comment.likes}</span>
                    </button>
                  </div>
                </div>
              )}

              {/* 대댓글 목록 — isDeleted 여부와 무관하게 그대로 유지 */}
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
                            <span className="comment-time">
                              {reply.createdAt}
                            </span>
                            {reply.isOwner && (
                              <button
                                type="button"
                                className="comment-action-btn"
                                onClick={() => removeComment(reply.id)}
                              >
                                삭제
                              </button>
                            )}
                          </div>
                        </div>
                        <div className="comment-right-actions">
                          {!reply.isOwner && (
                            <ReportButton
                              label="신고"
                              targetType="COMMENT"
                              targetId={reply.id}
                            />
                          )}
                          <button
                            type="button"
                            className={`comment-like-btn ${reply.isLiked ? "liked" : ""}`}
                            onClick={() => toggleLike(reply.id)}
                          >
                            <span className="material-symbols-outlined">
                              {reply.isLiked ? "favorite" : "favorite_border"}
                            </span>
                            <span>{reply.likes}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* 대댓글 입력창 — 삭제된 댓글엔 답글 작성 불가 */}
              {!comment.isDeleted && replyingTo === comment.id && (
                <div className="reply-compose">
                  <input
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder={`${comment.author}님에게 답글 작성`}
                    autoFocus
                  />
                  <button
                    type="button"
                    className="reply-cancel-btn"
                    onClick={() => setReplyingTo(null)}
                  >
                    취소
                  </button>
                  <button
                    className="primary"
                    type="button"
                    onClick={(e) => submitReply(e, comment.id)}
                  >
                    등록
                  </button>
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
            <button className="primary" type="submit">
              댓글 등록
            </button>
          </form>
        </section>
      </article>
    </main>
  );
}
