import Pagination from "../common/Pagination";
import { myPostTabs } from "../communityUiData";

/* ── 서브탭 (작성글 내부) ── */
const WRITTEN_SUBTABS = [
  ["free", "자유게시판"],
  ["collab", "협업게시판"],
  ["trade", "재고거래게시판"],
];

/* ── 게시판 유형 라벨 ── */
function BoardLabel({ type }) {
  const map = {
    free: ["자유", "board-label-free"],
    trade: ["거래", "board-label-trade"],
    collab: ["협업", "board-label-collab"],
  };
  const [text, cls] = map[type] ?? ["기타", "board-label-free"];
  return <span className={`board-label ${cls}`}>{text}</span>;
}

/* ── 상태 뱃지 ── */
function StatusBadge({ status }) {
  return <span className={`application-status ${status}`}>{status}</span>;
}

/* ── 작성글 > 자유게시판 (제목 / 작성일 / 조회 / 좋아요, 자유게시판 목록과 동일한 댓글수 형식) ── */
function FreePostsTable({ posts, onOpen }) {
  return (
    <table className="board-table">
      <thead>
        <tr>
          <th className="col-title">제목</th>
          <th className="col-date">작성일</th>
          <th className="col-views">조회</th>
          <th className="col-status">좋아요</th>
        </tr>
      </thead>
      <tbody>
        {posts.length === 0 ? (
          <tr>
            <td colSpan={4} className="empty-message">
              작성한 자유게시판 글이 없습니다.
            </td>
          </tr>
        ) : (
          posts.map((post) => (
            <tr
              key={post.id}
              className="board-row"
              onClick={() => onOpen(post.id)}
              style={{ cursor: "pointer" }}
            >
              <td className="col-title">
                <BoardLabel type="free" />
                <span className="board-row-title">
                  {post.title}
                  {post.commentCount > 0 && (
                    <span className="board-comment-count">
                      {" "}
                      [{post.commentCount}]
                    </span>
                  )}
                </span>
              </td>
              <td className="col-date">{post.createdAt}</td>
              <td className="col-views">{post.views ?? 0}</td>
              <td className="col-status">{post.likes ?? 0}</td>
            </tr>
          ))
        )}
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
          {kind === "trade" && <th className="col-author">품목</th>}
          <th className="col-date">작성일</th>
          <th className="col-views">{kind === "trade" ? "문의" : "신청"}</th>
          <th className="col-status">상태</th>
        </tr>
      </thead>
      <tbody>
        {items.length === 0 ? (
          <tr>
            <td colSpan={kind === "trade" ? 5 : 4} className="empty-message">
              작성한 글이 없습니다.
            </td>
          </tr>
        ) : (
          items.map((item) => (
            <tr
              key={item.id}
              className="board-row"
              onClick={() => onOpen(item.id)}
              style={{ cursor: "pointer" }}
            >
              <td className="col-title">
                <BoardLabel type={kind} />
                <span className="board-row-title">{item.title}</span>
              </td>
              {kind === "trade" && <td className="col-author">{item.item}</td>}
              <td className="col-date">{item.createdAt || "어제"}</td>
              <td className="col-views">{item.inquiries ?? 0}</td>
              <td className="col-status">
                <StatusBadge status={item.status} />
              </td>
            </tr>
          ))
        )}
      </tbody>
    </table>
  );
}

/* ── 작성댓글 전용 테이블 (내용 / 작성일 / 좋아요, 태그는 자유게시판과 동일한 디자인) ── */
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
          <tr>
            <td colSpan={3} className="empty-message">
              {emptyMsg}
            </td>
          </tr>
        ) : (
          comments.map((comment) => (
            <tr
              key={comment.commentId}
              className="board-row"
              onClick={() => onOpen?.(comment.id)}
              style={{ cursor: "pointer" }}
            >
              <td className="col-title">
                <span className="board-row-title">{comment.text}</span>
              </td>
              <td className="col-date">{comment.createdAt}</td>
              <td className="col-status">{comment.likes ?? 0}</td>
            </tr>
          ))
        )}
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
          <tr>
            <td colSpan={5} className="empty-message">
              {emptyMsg}
            </td>
          </tr>
        ) : (
          posts.map((post) => (
            <tr
              key={post.id}
              className="board-row"
              onClick={() => onOpen?.(post.id)}
              style={{ cursor: "pointer" }}
            >
              <td className="col-title">
                {showBoardLabel && (
                  <BoardLabel type={post.boardType ?? "free"} />
                )}
                {post.type && (
                  <span className={`community-tag community-tag-${post.type}`}>
                    {post.type}
                  </span>
                )}
                <span className="board-row-title">
                  {post.title}
                  {post.comments?.length > 0 && (
                    <span className="board-comment-count">
                      {" "}
                      [{post.comments.length}]
                    </span>
                  )}
                </span>
              </td>
              <td className="col-author">{post.author}</td>
              <td className="col-date">{post.createdAt || "어제"}</td>
              <td className="col-views">{post.views ?? 0}</td>
              <td className="col-status">{post.likes ?? 0}</td>
            </tr>
          ))
        )}
      </tbody>
    </table>
  );
}

/* ── 서브탭 버튼 (작성글 전용) ── */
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
  myPostTab,
  setMyPostTab,
  myPostsSubTab,
  setMyPostsSubTab,
  myFreePosts,
  myTradePosts,
  myCollabPosts,
  myFreePage,
  myFreeTotalPages,
  setMyFreePage,
  myTradePage,
  myTradeTotalPages,
  setMyTradePage,
  myCollabPage,
  myCollabTotalPages,
  setMyCollabPage,
  openFreePost,
  openActivityPost,
  myComments = [],
  myCommentedPosts = [],
  myLikedPosts = [],
}) {
  return (
    <section className="my-posts-community card my-posts-v80">
      {/* 메인 탭 */}
      <div className="structure-tabs">
        {myPostTabs.map(([key, label]) => (
          <button
            key={key}
            type="button"
            className={myPostTab === key ? "active" : ""}
            onClick={() => setMyPostTab(key)}
          >
            {label}
          </button>
        ))}
      </div>

      {/* ── 작성글 ── */}
      {myPostTab === "posts" && (
        <>
          <SubTabs value={myPostsSubTab} onChange={setMyPostsSubTab} />

          {myPostsSubTab === "free" && (
            <>
              <FreePostsTable posts={myFreePosts} onOpen={openFreePost} />
              <Pagination
                page={myFreePage}
                totalPages={myFreeTotalPages}
                onChange={setMyFreePage}
              />
            </>
          )}

          {myPostsSubTab === "collab" && (
            <>
              <OwnedPostsTable
                items={myCollabPosts}
                kind="collab"
                onOpen={(id) => openActivityPost({ id, boardType: "collab" })}
              />
              <Pagination
                page={myCollabPage}
                totalPages={myCollabTotalPages}
                onChange={setMyCollabPage}
              />
            </>
          )}

          {myPostsSubTab === "trade" && (
            <>
              <OwnedPostsTable
                items={myTradePosts}
                kind="trade"
                onOpen={(id) => openActivityPost({ id, boardType: "trade" })}
              />
              <Pagination
                page={myTradePage}
                totalPages={myTradeTotalPages}
                onChange={setMyTradePage}
              />
            </>
          )}
        </>
      )}

      {/* ── 작성댓글 (댓글은 자유게시판에만 있음) ── */}
      {myPostTab === "comments" && (
        <MyCommentsTable
          comments={myComments}
          emptyMsg="작성한 댓글이 없습니다."
          onOpen={openFreePost}
        />
      )}

      {/* ── 댓글단 글 (자유게시판만 대상, 게시판 라벨 대신 자유태그 표시) ── */}
      {myPostTab === "commented" && (
        <SimplePostTable
          posts={myCommentedPosts}
          emptyMsg="댓글을 남긴 글이 없습니다."
          onOpen={(id) =>
            openActivityPost(myCommentedPosts.find((p) => p.id === id))
          }
          showBoardLabel={false}
        />
      )}

      {/* ── 좋아요한 글 (여러 게시판 섞여있을 수 있어 게시판 라벨 유지) ── */}
      {myPostTab === "liked" && (
        <SimplePostTable
          posts={myLikedPosts}
          emptyMsg="좋아요한 글이 없습니다."
          onOpen={(id) =>
            openActivityPost(myLikedPosts.find((p) => p.id === id))
          }
        />
      )}
    </section>
  );
}
