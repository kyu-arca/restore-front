import { ActionRow } from "../common";

export default function CollaborationBoardPage({ posts, expanded, nickname, setExpanded, openInquiryChat, openWrite }) {
  return (
    <>
      <div className="community-filter-bar collab-filters">
        <span>협업 문의도 다이렉트 채팅방으로 이어집니다.</span>
        <button type="button" onClick={openWrite}>협업 글 등록</button>
      </div>
      <div className="trade-community-list card-list-v80">
        {posts.map((post) => {
          const open = expanded === post.id;
          const mine = post.owner === nickname;
          return (
            <article className="trade-community-card collab-as-trade unified-community-card trade-card-v80" key={post.id}>
              <div className="trade-community-card-main">
                <div className="trade-card-head">
                  <span className="trade-type-badge 협업">{post.category}</span>
                  <span>{post.status}</span>
                  <span>{post.place}</span>
                </div>
                <h3>{post.title}</h3>
                <p>{post.description}</p>
                <div className="trade-info-row">
                  <span>{post.role}</span>
                  <span>{post.period}</span>
                  <span>{post.owner} · {post.business}</span>
                  <b>문의 {post.inquiries || 0}명</b>
                </div>
              </div>
              <ActionRow isMine={mine} onDetail={() => setExpanded(open ? null : post.id)} onInquiry={() => openInquiryChat("협업", post)} />
              {open && (
                <div className="community-accordion-detail clean-detail-v80">
                  <dl className="detail-dl">
                    <div><dt>모집 내용</dt><dd>{post.description}</dd></div>
                    <div><dt>업종/지역</dt><dd>{post.category} · {post.place}</dd></div>
                    <div><dt>진행 상태</dt><dd>{post.status}</dd></div>
                  </dl>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </>
  );
}
