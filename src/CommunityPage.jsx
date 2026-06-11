import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./CommunityPage.css";

const communityTabs = [
  { key: "all", label: "전체" },
  { key: "industry", label: "업종별 커뮤니티" },
  { key: "trade", label: "재고 거래" },
  { key: "tips", label: "운영 정보 공유" },
  { key: "local", label: "동네 소식" },
];

const postsSeed = [
  {
    id: "POST-001",
    category: "industry",
    badge: "카페",
    title: "평일 오후 방문객을 늘린 프로모션 사례 공유합니다.",
    author: "성수동 커피사장",
    business: "커피전문점",
    location: "서울 성동구",
    createdAt: "10분 전",
    views: 142,
    comments: 18,
    likes: 31,
    summary:
      "오후 2시부터 5시까지 디저트 세트를 운영했더니 평일 매출이 개선됐습니다. 운영 방식과 결과를 정리했습니다.",
  },
  {
    id: "POST-002",
    category: "trade",
    badge: "제공",
    title: "미개봉 바닐라 시럽 3병 제공 가능합니다.",
    author: "리본카페 성수점",
    business: "커피전문점",
    location: "350m",
    createdAt: "25분 전",
    views: 86,
    comments: 4,
    likes: 8,
    summary:
      "메뉴 개편으로 남은 미개봉 상품입니다. 유통기한과 보관 상태를 확인한 뒤 거래할 수 있습니다.",
  },
  {
    id: "POST-003",
    category: "tips",
    badge: "운영 노하우",
    title: "원재료 단가가 올랐을 때 메뉴 가격 조정한 방법",
    author: "동네빵집 대표",
    business: "제과점",
    location: "서울 광진구",
    createdAt: "1시간 전",
    views: 235,
    comments: 27,
    likes: 44,
    summary:
      "한 번에 가격을 크게 올리지 않고 세트 구성과 옵션 가격을 조정해 고객 반응을 확인했습니다.",
  },
  {
    id: "POST-004",
    category: "local",
    badge: "성수동",
    title: "이번 주말 연무장길 행사로 차량 통제가 예정되어 있습니다.",
    author: "성수상권 알림",
    business: "지역 소식",
    location: "서울 성동구",
    createdAt: "2시간 전",
    views: 418,
    comments: 11,
    likes: 22,
    summary:
      "토요일 오후 일부 구간 차량 통제가 예정되어 있어 배달 및 입고 일정 조정이 필요합니다.",
  },
  {
    id: "POST-005",
    category: "trade",
    badge: "요청",
    title: "이번 주 사용할 12온스 종이컵 200개 구합니다.",
    author: "모어댄커피",
    business: "커피전문점",
    location: "620m",
    createdAt: "3시간 전",
    views: 62,
    comments: 3,
    likes: 5,
    summary:
      "배송 지연으로 이번 주 사용할 컵이 부족합니다. 가까운 거리에서 직접 수령 가능합니다.",
  },
];

export default function CommunityPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("all");
  const [keyword, setKeyword] = useState("");
  const [likedPostIds, setLikedPostIds] = useState(["POST-003"]);
  const [selectedPost, setSelectedPost] = useState(null);

  const filteredPosts = useMemo(() => {
    return postsSeed.filter((post) => {
      const categoryMatch =
        activeTab === "all" || post.category === activeTab;
      const keywordMatch =
        !keyword ||
        post.title.includes(keyword) ||
        post.summary.includes(keyword) ||
        post.badge.includes(keyword);

      return categoryMatch && keywordMatch;
    });
  }, [activeTab, keyword]);

  const activeLabel =
    communityTabs.find((tab) => tab.key === activeTab)?.label || "전체";

  return (
    <div className="community-page">
      <header className="community-header">
        <div className="community-header-inner">
          <button
            className="community-logo"
            onClick={() => navigate("/community")}
          >
            re:store
            <span>community</span>
          </button>

          <nav className="community-tabs">
            {communityTabs.map((tab) => (
              <button
                key={tab.key}
                className={activeTab === tab.key ? "active" : ""}
                onClick={() => setActiveTab(tab.key)}
              >
                {tab.label}
              </button>
            ))}
          </nav>

          <div className="community-header-actions">
            <button
              className="community-back"
              onClick={() => navigate("/app")}
            >
              내 관리 화면
            </button>
            <button
              className="community-write"
              onClick={() =>
                alert(`${activeLabel} 게시글 작성 화면으로 이동하는 테스트 버튼입니다.`)
              }
            >
              글쓰기
            </button>
          </div>
        </div>
      </header>

      <main>
        <section className="community-hero">
          <div className="community-hero-copy">
            <span className="community-eyebrow">
              사장님들이 함께 만드는 운영 커뮤니티
            </span>
            <h1>
              혼자 고민하지 말고,
              <br />
              가까운 사장님들과 나누세요.
            </h1>
            <p>
              업종별 운영 경험, 남는 재고 거래, 상권 소식과 실제 노하우를
              한곳에서 확인할 수 있습니다.
            </p>

            <div className="community-search">
              <input
                value={keyword}
                onChange={(event) => setKeyword(event.target.value)}
                placeholder="게시글, 품목, 업종을 검색하세요."
              />
              <button onClick={() => setKeyword(keyword.trim())}>검색</button>
            </div>
          </div>

          <div className="community-hero-stats">
            <div>
              <small>오늘 새 글</small>
              <strong>38</strong>
            </div>
            <div>
              <small>진행 중 재고 거래</small>
              <strong>14</strong>
            </div>
            <div>
              <small>활동 중인 업종</small>
              <strong>23</strong>
            </div>
          </div>
        </section>

        <section className="community-layout">
          <div className="community-main">
            <div className="community-section-heading">
              <div>
                <span>{activeLabel}</span>
                <h2>{activeLabel} 게시글</h2>
              </div>
              <select>
                <option>최신순</option>
                <option>인기순</option>
                <option>댓글 많은 순</option>
              </select>
            </div>

            {filteredPosts.length === 0 ? (
              <div className="community-empty">
                <h3>검색 결과가 없습니다.</h3>
                <p>검색어나 커뮤니티 종류를 변경해 보세요.</p>
              </div>
            ) : (
              <div className="community-post-list">
                {filteredPosts.map((post) => {
                  const liked = likedPostIds.includes(post.id);

                  return (
                    <article className="community-post-card" key={post.id}>
                      <button
                        className="community-post-body"
                        onClick={() => setSelectedPost(post)}
                      >
                        <div className="community-post-top">
                          <span className={`community-badge ${post.category}`}>
                            {post.badge}
                          </span>
                          <span>{post.createdAt}</span>
                        </div>

                        <h3>{post.title}</h3>
                        <p>{post.summary}</p>

                        <div className="community-author">
                          <b>{post.author}</b>
                          <span>{post.business}</span>
                          <span>{post.location}</span>
                        </div>
                      </button>

                      <div className="community-post-footer">
                        <span>조회 {post.views}</span>
                        <span>댓글 {post.comments}</span>
                        <button
                          className={liked ? "liked" : ""}
                          onClick={() =>
                            setLikedPostIds((prev) =>
                              liked
                                ? prev.filter((id) => id !== post.id)
                                : [...prev, post.id]
                            )
                          }
                        >
                          {liked ? "♥" : "♡"} {post.likes + (liked ? 1 : 0)}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>

          <aside className="community-side">
            <section className="community-side-card">
              <h3>인기 커뮤니티</h3>
              {[
                ["카페·디저트", "새 글 12개"],
                ["음식점", "새 글 9개"],
                ["소매업", "새 글 6개"],
                ["교육·서비스", "새 글 4개"],
              ].map(([name, count]) => (
                <button
                  key={name}
                  onClick={() => setActiveTab("industry")}
                >
                  <span>{name}</span>
                  <small>{count}</small>
                </button>
              ))}
            </section>

            <section className="community-side-card">
              <h3>재고 거래 현황</h3>
              <div className="community-trade-summary">
                <div>
                  <span>제공 글</span>
                  <b>8개</b>
                </div>
                <div>
                  <span>요청 글</span>
                  <b>6개</b>
                </div>
              </div>
              <button
                className="community-side-primary"
                onClick={() => setActiveTab("trade")}
              >
                재고 거래 보러 가기
              </button>
            </section>

            <section className="community-side-card community-rule">
              <h3>커뮤니티 이용 안내</h3>
              <p>
                거래가 제한된 품목, 허위 정보, 광고성 게시글은 관리자 검토
                후 제한될 수 있습니다.
              </p>
              <button
                onClick={() =>
                  alert("커뮤니티 운영 정책 안내 팝업 테스트입니다.")
                }
              >
                운영 정책 보기
              </button>
            </section>
          </aside>
        </section>
      </main>

      {selectedPost && (
        <div
          className="community-modal-backdrop"
          onMouseDown={() => setSelectedPost(null)}
        >
          <article
            className="community-modal"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="community-modal-header">
              <span className={`community-badge ${selectedPost.category}`}>
                {selectedPost.badge}
              </span>
              <button onClick={() => setSelectedPost(null)}>×</button>
            </div>
            <h2>{selectedPost.title}</h2>
            <div className="community-modal-author">
              {selectedPost.author} · {selectedPost.business} ·{" "}
              {selectedPost.location}
            </div>
            <p>{selectedPost.summary}</p>

            {selectedPost.category === "trade" && (
              <div className="community-trade-detail">
                <b>거래 정보</b>
                <span>상태: 모집중</span>
                <span>직거래 거리: {selectedPost.location}</span>
                <button
                  onClick={() =>
                    alert("거래 신청이 접수된 것으로 처리하는 테스트 버튼입니다.")
                  }
                >
                  거래 신청
                </button>
              </div>
            )}

            <div className="community-modal-actions">
              <button
                onClick={() =>
                  alert("신고 사유 선택 팝업 테스트입니다.")
                }
              >
                신고
              </button>
              <button onClick={() => setSelectedPost(null)}>닫기</button>
            </div>
          </article>
        </div>
      )}
    </div>
  );
}
