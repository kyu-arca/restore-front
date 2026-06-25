import { useState } from "react";
import CollaborationDetailPage from "./CollaborationDetailPage";

export default function CollaborationBoardPage({ posts, nickname, openInquiryChat, openWrite, likedIds, toggleLike, currentLike }) {
  const [selectedPost, setSelectedPost] = useState(null);

  // 부모(CommunityHomePage)의 board-header를 숨기기 위해
  // selectedPost가 있으면 detail만 렌더링
  if (selectedPost) {
    return (
      <CollaborationDetailPage
        post={selectedPost}
        nickname={nickname}
        onBack={() => setSelectedPost(null)}
        onInquiry={() => openInquiryChat("협업", selectedPost)}
        liked={likedIds?.includes(selectedPost.id)}
        likeCount={currentLike(selectedPost)}
        onLike={() => toggleLike(selectedPost.id)}
      />
    );
  }

  return (
    <>
      <table className="board-table">
        <thead>
          <tr>
            <th className="col-title">제목</th>
            <th className="col-author">작성자</th>
            <th className="col-date">지역</th>
            <th className="col-views">신청</th>
            <th className="col-status">상태</th>
          </tr>
        </thead>
        <tbody>
          {posts.map((post) => (
            <tr key={post.id} className="board-row" onClick={() => setSelectedPost(post)}>
              <td className="col-title">
                <span className="board-label board-label-collab">{post.category}</span>
                <span className="board-row-title">{post.title}</span>
              </td>
              <td className="col-author">{post.owner}</td>
              <td className="col-date">{post.place}</td>
              <td className="col-views">{post.inquiries ?? 0}</td>
              <td className="col-status">
                <span className={`application-status ${post.status === "모집 중" ? "승인" : ""}`}>
                  {post.status}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="board-write-wrap">
        <button className="board-write-btn" onClick={openWrite} type="button">
          <span className="material-symbols-outlined" style={{ fontSize: "16px", verticalAlign: "middle" }}>border_color</span>
          협업 글 등록
        </button>
      </div>
    </>
  );
}
