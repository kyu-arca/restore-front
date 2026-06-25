import { useState } from "react";
import { createPortal } from "react-dom";
import { myPostTabs, ownedPostStatusOptions } from "../communityMockData";

function EditableOwnedList({ items, kind, onStatus, onUpdate }) {
  const [editing, setEditing] = useState(null);
  const options = ownedPostStatusOptions[kind] || ownedPostStatusOptions.trade;

  const openEdit = (event, item) => {
    event.preventDefault();
    event.stopPropagation();
    setEditing({
      id: item.id,
      title: item.title || "",
      description: item.description || "",
      status: item.status || options[0],
      meta: kind === "trade"
        ? `${item.item || "품목 미입력"} · ${item.quantity || "수량 협의"} · ${item.price || "가격 협의"}`
        : `${item.category || "협업"} · ${item.role || "모집 대상 협의"} · ${item.place || "지역 협의"}`,
    });
  };

  const closeEdit = () => setEditing(null);
  const updateEditing = (key, value) => setEditing((prev) => ({ ...prev, [key]: value }));

  const saveEdit = (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (!editing?.title.trim() || !editing?.description.trim()) return alert("제목과 상세 내용을 입력하세요.");
    onUpdate(kind, editing.id, {
      title: editing.title.trim(),
      description: editing.description.trim(),
      status: editing.status,
    });
    closeEdit();
  };

  const editDialog = editing ? (
    <div
      className="owned-edit-overlay-v89"
      role="dialog"
      aria-modal="true"
      aria-label="내가 작성한 글 상세 수정"
      onMouseDown={(event) => event.stopPropagation()}
      onClick={(event) => event.stopPropagation()}
    >
      <form className="owned-edit-dialog-v89" onSubmit={saveEdit} onMouseDown={(event) => event.stopPropagation()}>
        <div className="write-panel-head">
          <div>
            <small>{kind === "trade" ? "재고거래" : "협업"} 상세/수정</small>
            <h3>{editing.title}</h3>
            <p>{editing.meta}</p>
          </div>
          <button type="button" onClick={closeEdit}>닫기</button>
        </div>
        <label>제목<input value={editing.title} onChange={(event) => updateEditing("title", event.target.value)} /></label>
        <label>상세 내용<textarea value={editing.description} onChange={(event) => updateEditing("description", event.target.value)} /></label>
        <label>상태<select value={editing.status} onChange={(event) => updateEditing("status", event.target.value)}>{options.map((status) => <option key={status}>{status}</option>)}</select></label>
        <div className="community-modal-actions">
          <button type="button" onClick={closeEdit}>취소</button>
          <button className="primary" type="submit">수정 완료</button>
        </div>
      </form>
    </div>
  ) : null;

  return (
    <div className="application-list owned-list-v80 owned-list-v89">
      {items.map((item) => (
        <article key={`${kind}-${item.id}`}>
          <div className="application-main">
            <h3>{item.title}</h3>
            <small>{kind === "trade" ? "재고거래" : "협업"} · 문의 {item.inquiries || 0}명 · 신고 없음</small>
          </div>
          <span className={`application-status ${item.status}`}>{item.status}</span>
          <select value={item.status} onChange={(event) => onStatus(kind, item.id, event.target.value)}>
            {options.map((status) => <option key={status}>{status}</option>)}
          </select>
          <button type="button" onClick={(event) => openEdit(event, item)}>상세/수정</button>
        </article>
      ))}
      {editDialog && typeof document !== "undefined" ? createPortal(editDialog, document.body) : editDialog}
    </div>
  );
}

const activityEmptyStates = {
  comments: ["작성댓글", "아직 작성한 댓글이 없습니다."],
  commented: ["댓글단 글", "아직 댓글을 남긴 글이 없습니다."],
  liked: ["좋아요한 글", "아직 좋아요한 글이 없습니다."],
};

export default function CommunityMyPostsPage({ myPostTab, setMyPostTab, myFreePosts, myTradePosts, myCollabPosts, openFreePost, updateOwnedStatus, updateOwnedPost }) {
  const emptyState = activityEmptyStates[myPostTab];

  return (
    <section className="my-posts-community card my-posts-v80">
      <div className="structure-tabs">
        {myPostTabs.map(([key, label]) => (
          <button key={key} type="button" className={myPostTab === key ? "active" : ""} onClick={() => setMyPostTab(key)}>{label}</button>
        ))}
      </div>
      {myPostTab === "free" && (
        <div className="application-list">
          {myFreePosts.map((post) => (
            <article key={post.id}>
              <div className="application-main">
                <h3>{post.title}</h3>
                <small>자유게시판 · 댓글 {post.comments.length} · 신고 없음</small>
              </div>
              <button type="button" onClick={() => openFreePost(post.id)}>자유게시판에서 보기</button>
            </article>
          ))}
        </div>
      )}
      {myPostTab === "trade" && <EditableOwnedList items={myTradePosts} kind="trade" onStatus={updateOwnedStatus} onUpdate={updateOwnedPost} />}
      {myPostTab === "collab" && <EditableOwnedList items={myCollabPosts} kind="collab" onStatus={updateOwnedStatus} onUpdate={updateOwnedPost} />}
      {emptyState && (
        <div className="empty-state">
          <h3>{emptyState[0]}</h3>
          <p>{emptyState[1]}</p>
        </div>
      )}
    </section>
  );
}
