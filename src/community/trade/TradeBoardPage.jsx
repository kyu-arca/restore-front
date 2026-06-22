import { ActionRow, ImageSlot } from "../common";

export default function TradeBoardPage({ posts, expanded, nickname, setExpanded, openInquiryChat, openWrite }) {
  return (
    <>
      <div className="community-filter-bar trade-filters">
        <span>문의 버튼을 누르면 바로 다이렉트 채팅방이 생성됩니다.</span>
        <button type="button" onClick={openWrite}>재고거래 등록</button>
      </div>
      <div className="trade-community-list card-list-v80">
        {posts.map((post) => {
          const open = expanded === post.id;
          const mine = post.owner === nickname;
          return (
            <article className="trade-community-card unified-community-card trade-card-v80" key={post.id}>
              <div className="trade-card-content">
                <div className="trade-community-card-main">
                  <div className="trade-card-head">
                    <span className={`trade-type-badge ${post.type}`}>{post.type}</span>
                    <span>{post.status}</span>
                    <span>{post.distanceKm < 1 ? `${Math.round(post.distanceKm * 1000)}m` : `${post.distanceKm}km`}</span>
                  </div>
                  <h3>{post.title}</h3>
                  <p>{post.description}</p>
                  <div className="trade-info-row">
                    <span>{post.item}</span>
                    <span>{post.quantity}</span>
                    <span>{post.price}</span>
                    <span>{post.owner} · {post.place}</span>
                    <b>문의 {post.inquiries || 0}명</b>
                  </div>
                </div>
                <ImageSlot src={post.image} alt={post.title} compact />
              </div>
              <ActionRow isMine={mine} onDetail={() => setExpanded(open ? null : post.id)} onInquiry={() => openInquiryChat("재고거래", post)} />
              {open && (
                <div className="community-accordion-detail clean-detail-v80">
                  <dl className="detail-dl">
                    <div><dt>품목</dt><dd>{post.item}</dd></div>
                    <div><dt>수량</dt><dd>{post.quantity}</dd></div>
                    <div><dt>가격</dt><dd>{post.price}</dd></div>
                    <div><dt>상태</dt><dd>{post.status}</dd></div>
                  </dl>
                  <p>{post.description}</p>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </>
  );
}
