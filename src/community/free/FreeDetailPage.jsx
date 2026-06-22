import { useState } from "react";
import { ImageSlot, ReportButton } from "../common";

export default function FreeDetailPage({ post, liked, likeCount, onLike, onBack, canEdit = false, onUpdate }) {
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({ title: "", summary: "", content: "" });

  if (!post) return null;

  const openEdit = () => {
    setEditForm({ title: post.title || "", summary: post.summary || "", content: post.content || "" });
    setEditing(true);
  };

  const updateEditForm = (key, value) => setEditForm((prev) => ({ ...prev, [key]: value }));

  const saveEdit = (event) => {
    event.preventDefault();
    const title = editForm.title.trim();
    const content = editForm.content.trim();
    if (!title || !content) return alert("제목과 내용을 입력하세요.");
    onUpdate?.(post.id, { title, summary: editForm.summary.trim() || content.slice(0, 90), content });
    setEditing(false);
  };

  return (
    <main className="community-detail-main">
      <article className="free-detail-page card">
        <div className="detail-page-head free-detail-actions-v87">
          <button type="button" onClick={onBack}>← 목록으로</button>
          <div>
            {canEdit && <button type="button" className="primary-soft" onClick={openEdit}>수정하기</button>}
            <ReportButton label="게시글 신고" />
          </div>
        </div>

        {editing ? (
          <form className="free-detail-edit-panel-v87" onSubmit={saveEdit}>
            <div className="write-panel-head">
              <div>
                <small>자유게시판 글 수정</small>
                <h2>작성한 글을 수정합니다</h2>
              </div>
              <button type="button" onClick={() => setEditing(false)}>닫기</button>
            </div>
            <label>제목<input value={editForm.title} onChange={(event) => updateEditForm("title", event.target.value)} /></label>
            <label>목록 요약<input value={editForm.summary} onChange={(event) => updateEditForm("summary", event.target.value)} placeholder="비워두면 상세 내용을 기준으로 자동 표시됩니다." /></label>
            <label>상세 내용<textarea value={editForm.content} onChange={(event) => updateEditForm("content", event.target.value)} /></label>
            <div className="community-modal-actions">
              <button type="button" onClick={() => setEditing(false)}>취소</button>
              <button className="primary" type="submit">수정 완료</button>
            </div>
          </form>
        ) : (
          <>
            <div className="free-detail-layout">
              <div className="free-detail-body">
                <div className="community-post-top">
                  <span className="community-badge free">{post.industry}</span>
                  <span>{post.createdAt}</span>
                </div>
                <h1>{post.title}</h1>
                <div className="community-author">
                  <b>{post.author}</b>
                  <span>{post.business}</span>
                  <span>{post.district} {post.dong}</span>
                </div>
                <p>{post.content}</p>
                <div className="detail-action-row detail-like-row">
                  <span>조회 {post.views}</span>
                  <span>댓글 {post.comments.length}</span>
                  <button type="button" className={`like-button ${liked ? "liked" : ""}`} onClick={onLike}>♡ 좋아요 {likeCount}</button>
                </div>
              </div>
              <ImageSlot src={post.image} alt={post.title} />
            </div>
            <section className="comment-section">
              <h2>댓글 {post.comments.length}</h2>
              {post.comments.map((comment) => (
                <div className="comment-row" key={comment.id}>
                  <div>
                    <b>{comment.author}</b>
                    <small>{comment.business} · {comment.time}</small>
                    <p>{comment.text}</p>
                  </div>
                  <ReportButton label="댓글 신고" />
                </div>
              ))}
              <form className="comment-compose" onSubmit={(event) => event.preventDefault()}>
                <input placeholder="댓글을 입력하세요." />
                <button className="primary">댓글 등록</button>
              </form>
            </section>
          </>
        )}
      </article>
    </main>
  );
}
