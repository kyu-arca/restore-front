import { useState } from "react";
import { createPortal } from "react-dom";
import { myPostTabs, ownedPostStatusOptions } from "../communityMockData";

/* ── 서브탭 (작성글 내부) ── */
const WRITTEN_SUBTABS = [
  ["free", "자유게시판"],
  ["collab", "협업게시판"],
  ["trade", "재고거래게시판"],
];

/* ── 게시판 유형 라벨 ── */
function BoardLabel({ type }) {
  const map = { free: ["자유", "board-label-free"], trade: ["거래", "board-label-trade"], collab: ["협업", "board-label-collab"] };
  const [text, cls] = map[type] ?? ["기타", "board-label-free"];
  return <span className={`board-label ${cls}`}>{text}</span>;
}

/* ── 상태 뱃지 ── */
function StatusBadge({ status }) {
  return <span className={`application-status ${status}`}>{status}</span>;
}

/* ── 수정 다이얼로그 ── */
function EditDialog({ editing, kind, options, onClose, onChange, onSave }) {
  if (!editing) return null;
  const dialog = (
    <div
      className="owned-edit-overlay-v89"
      role="dialog"
      aria-modal="true"
      onMouseDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
    >
      <form className="owned-edit-dialog-v89" onSubmit={onSave} onMouseDown={(e) => e.stopPropagation()}>
        <div className="write-panel-head">
          <div>
            <small>{kind === "trade" ? "재고거래" : "협업"} 상세/수정</small>
            <h3>{editing.title}</h3>
            <p>{editing.meta}</p>
          </div>
          <button type="button" onClick={onClose}>닫기</button>
        </div>
        <label>제목<input value={editing.title} onChange={(e) => onChange("title", e.target.value)} /></label>
        <label>상세 내용<textarea value={editing.description} onChange={(e) => onChange("description", e.target.value)} /></label>
        <label>상태
          <select value={editing.status} onChange={(e) => onChange("status", e.target.value)}>
            {options.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        <div className="community-modal-actions">
          <button type="button" onClick={onClose}>취소</button>
          <button className="primary" type="submit">수정 완료</button>
        </div>
      </form>
    </div>
  );
  return typeof document !== "undefined" ? createPortal(dialog, document.body) : dialog;
}

/* ── 공통 테이블 래퍼 ── */
function PostTable({ head, rows, empty }) {
  if (rows.length === 0) return <p className="empty-message">{empty}</p>;
  return (
    <table className="board-table">
      <thead><tr>{head.map((h) => <th key={h} className={`col-${h}`}>{h}</th>)}</tr></thead>
      <tbody>{rows}</tbody>
    </table>
  );
}

/* ── 작성글 > 자유게시판 ── */
function FreePostsTable({ posts, onOpen }) {
  return (
    <table className="board-table">
      <thead>
        <tr>
          <th className="col-title">제목</th>
          <th className="col-author">작성자</th>
          <th className="col-date">작성일</th>
          <th className="col-views">조회</th>
          <th className="col-status">좋아요</th>
        </tr>
      </thead>
      <tbody>
        {posts.length === 0 ? (
          <tr><td colSpan={5} className="empty-message">작성한 자유게시판 글이 없습니다.</td></tr>
        ) : posts.map((post) => (
          <tr key={post.id} className="board-row" onClick={() => onOpen(post.id)} style={{ cursor: "pointer" }}>
            <td className="col-title">
              <BoardLabel type="free" />
              <span className="board-row-title">
                {post.title}
                {post.comments?.length > 0 && <span className="board-comment-count"> [{post.comments.length}]</span>}
              </span>
            </td>
            <td className="col-author">{post.author}</td>
            <td className="col-date">{post.createdAt}</td>
            <td className="col-views">{post.views ?? 0}</td>
            <td className="col-status">{post.likes ?? 0}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/* ── 작성글 > 재고거래 / 협업 ── */
function OwnedPostsTable({ items, kind, onOpen }) {
  return (
    <table className="board-table">
      <thead>
        <tr>
          <th className="col-title">제목</th>
          <th className="col-author">{kind === "trade" ? "품목" : "유형"}</th>
          <th className="col-date">작성일</th>
          <th className="col-views">문의</th>
          <th className="col-status">상태</th>
        </tr>
      </thead>
      <tbody>
        {items.length === 0 ? (
          <tr><td colSpan={5} className="empty-message">작성한 글이 없습니다.</td></tr>
        ) : items.map((item) => (
          <tr key={item.id} className="board-row" onClick={() => onOpen(item.id)} style={{ cursor: "pointer" }}>
            <td className="col-title">
              <BoardLabel type={kind} />
              <span className="board-row-title">{item.title}</span>
            </td>
            <td className="col-author">{kind === "trade" ? item.item : item.category}</td>
            <td className="col-date">{item.createdAt || "어제"}</td>
            <td className="col-views">{item.inquiries ?? 0}</td>
            <td className="col-status">
              <StatusBadge status={item.status} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/* ── 작성댓글 전용 테이블 (내용 / 작성일 / 좋아요) ── */
function MyCommentsTable({ comments, emptyMsg, onOpen }) {
  return (
    <table className="board-table">
      <thead>
        <tr>
          <th className="col-title">내용</th>
          <th className="col-date">작성일</th>
          <th className="col-status">좋아요</th>
        </tr>
      </thead>
      <tbody>
        {comments.length === 0 ? (
          <tr><td colSpan={3} className="empty-message">{emptyMsg}</td></tr>
        ) : comments.map((comment) => (
          <tr key={comment.commentId} className="board-row" onClick={() => onOpen?.(comment.id)} style={{ cursor: "pointer" }}>
            <td className="col-title">
              <span className="board-row-title">{comment.text}</span>
            </td>
            <td className="col-date">{comment.createdAt}</td>
            <td className="col-status">{comment.likes ?? 0}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/* ── 댓글단 글 / 좋아요한 글 공통 테이블 (제목 / 작성자 / 작성일 / 조회 / 좋아요) ── */
function SimplePostTable({ posts, emptyMsg, onOpen, showBoardLabel = true }) {
  return (
    <table className="board-table">
      <thead>
        <tr>
          <th className="col-title">제목</th>
          <th className="col-author">작성자</th>
          <th className="col-date">작성일</th>
          <th className="col-views">조회</th>
          <th className="col-status">좋아요</th>
        </tr>
      </thead>
      <tbody>
        {posts.length === 0 ? (
          <tr><td colSpan={5} className="empty-message">{emptyMsg}</td></tr>
        ) : posts.map((post) => (
          <tr key={post.id} className="board-row" onClick={() => onOpen?.(post.id)} style={{ cursor: "pointer" }}>
            <td className="col-title">
              {showBoardLabel && <BoardLabel type={post.boardType ?? "free"} />}
              {post.type && (
                <span className={`community-tag community-tag-${post.type}`}>{post.type}</span>
              )}
              <span className="board-row-title">
                {post.title}
                {post.comments?.length > 0 && <span className="board-comment-count"> [{post.comments.length}]</span>}
              </span>
            </td>
            <td className="col-author">{post.author}</td>
            <td className="col-date">{post.createdAt || "어제"}</td>
            <td className="col-views">{post.views ?? 0}</td>
            <td className="col-status">{post.likes ?? 0}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/* ── 서브탭 버튼 (작성글 전용, 테이블과 어울리는 언더라인 스타일) ── */
function SubTabs({ value, onChange }) {
  return (
    <div className="board-subtabs">
      {WRITTEN_SUBTABS.map(([key, label]) => (
        <button
          key={key}
          type="button"
          className={`board-subtab-btn${value === key ? " active" : ""}`}
          onClick={() => onChange(key)}
        >
          <BoardLabel type={key} />
          {label}
        </button>
      ))}
    </div>
  );
}

/* ══════════════════════════════════════════
   메인 컴포넌트
══════════════════════════════════════════ */
export default function CommunityMyPostsPage({
  myPostTab, setMyPostTab,
  myFreePosts, myTradePosts, myCollabPosts,
  openFreePost, updateOwnedStatus, updateOwnedPost,
  myComments = [], myCommentedPosts = [], myLikedPosts = [],
}) {
  const [subTab, setSubTab] = useState("free");

  return (
    <section className="my-posts-community card my-posts-v80">

      {/* 메인 탭 */}
      <div className="structure-tabs">
        {myPostTabs.map(([key, label]) => (
          <button key={key} type="button" className={myPostTab === key ? "active" : ""} onClick={() => setMyPostTab(key)}>
            {label}
          </button>
        ))}
      </div>

      {/* ── 작성글 ── */}
      {myPostTab === "posts" && (
        <>
          <SubTabs value={subTab} onChange={setSubTab} />
          {subTab === "free" && <FreePostsTable posts={myFreePosts} onOpen={openFreePost} />}
          {subTab === "collab" && <OwnedPostsTable items={myCollabPosts} kind="collab" onStatus={updateOwnedStatus} onUpdate={updateOwnedPost} />}
          {subTab === "trade" && <OwnedPostsTable items={myTradePosts} kind="trade" onStatus={updateOwnedStatus} onUpdate={updateOwnedPost} />}
        </>
      )}

      {/* ── 작성댓글 ── */}
      {myPostTab === "comments" && (
        <MyCommentsTable
          comments={myComments}
          emptyMsg="작성한 댓글이 없습니다."
          onOpen={openFreePost}
        />
      )}

      {/* ── 댓글단 글 ── */}
      {myPostTab === "commented" && (
        <SimplePostTable
          posts={myCommentedPosts}
          emptyMsg="댓글을 남긴 글이 없습니다."
          onOpen={openFreePost}
          showBoardLabel={false}
        />
      )}

      {/* ── 좋아요한 글 ── */}
      {myPostTab === "liked" && (
        <SimplePostTable
          posts={myLikedPosts}
          emptyMsg="좋아요한 글이 없습니다."
          onOpen={openFreePost}
        />
      )}
    </section>
  );
}
