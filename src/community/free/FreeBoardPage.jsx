import { ImageSlot } from "../common";

export default function FreeBoardPage({
  posts,
  keyword,
  setKeyword,
  filterMyIndustry,
  setFilterMyIndustry,
  filterMyRegion,
  setFilterMyRegion,
  currentIndustry,
  currentDistrict,
  likedIds,
  currentLike,
  toggleLike,
  openDetail,
  openWrite,
}) {
  return (
    <>
      <div className="free-board-toolbar">
        <div className="free-board-tabs checkbox-filter-tabs clean-checkbox-tabs">
          <span className="free-all-label">전체 게시글</span>
          <label className={filterMyIndustry ? "active" : ""}>
            <input type="checkbox" checked={filterMyIndustry} onChange={(event) => setFilterMyIndustry(event.target.checked)} />
            내 업종
          </label>
          <label className={filterMyRegion ? "active" : ""}>
            <input type="checkbox" checked={filterMyRegion} onChange={(event) => setFilterMyRegion(event.target.checked)} />
            내 지역
          </label>
        </div>
        <button className="community-write-button" type="button" onClick={openWrite}>글 작성</button>
      </div>
      <div className="community-filter-bar compact-auto-filter">
        <span>내 업종은 <b>{currentIndustry}</b>, 내 지역은 <b>{currentDistrict}</b> 기준으로 자동 적용됩니다.</span>
      </div>
      <div className="community-post-list full-width card-list-v80">
        {posts.map((post) => (
          <article className="community-post-card unified-community-card list-card-v80" key={post.id}>
            <div className="community-card-row right-image-card">
              <div className="community-post-main">
                <div className="community-post-top">
                  <span className="community-badge free">{post.industry}</span>
                  <span>{post.createdAt}</span>
                </div>
                <h3>{post.title}</h3>
                <p>{post.summary}</p>
                <div className="community-author">
                  <b>{post.author}</b>
                  <span>{post.business}</span>
                  <span>{post.district} {post.dong}</span>
                </div>
                <div className="community-post-footer aligned-footer v80-footer">
                  <span>조회 {post.views}</span>
                  <span>댓글 {post.comments.length}</span>
                  <button type="button" className={`like-button ${likedIds.includes(post.id) ? "liked" : ""}`} onClick={() => toggleLike(post.id)}>♡ {currentLike(post)}</button>
                  <button type="button" onClick={() => openDetail(post.id)}>상세보기</button>
                </div>
              </div>
              <ImageSlot src={post.image} alt={post.title} />
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
