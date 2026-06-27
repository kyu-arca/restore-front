import { useState } from "react";
import { useNavigate } from "react-router";
import { ownerAccountsSeed } from "../user/business/businessMockData";
import "../styles/community/CommunityPage.css";
import "../styles/community/Community-layout.css";
import "../styles/community/Community-board.css";
import "../styles/community/Community-chat.css";
import "../styles/community/Community-detail.css";
import "../styles/community/Community-write.css";
import "../styles/community/Community-Search.css";
import { readStorage, removeStorage } from "../common/storage";
import { useAuth } from "@/auth/auth-context";

import { initialCollabPosts, initialFreePosts, initialTradePosts, ownedPostsWithFallback, tabItems, receivedApplications, sentApplications } from "./communityMockData";
import CommunityHeader from "./common/CommunityHeader";
import { makeRoom } from "./common";
import CommunitySidebar from "./common/CommunitySidebar";
import CommunityMyPostsPage from "./posts/CommunityMyPostsPage";
import CommunityApplicationPage from "./posts/CommunityApplicationPage";
import FloatingChat from "./chat/FloatingChatPage";
import CommunityWritePage from "./write/CommunityWritePage";

import FreeBoardPage from "./free/FreeBoardPage";
import CollaborationBoardPage from "./collab/CollaborationBoardPage";
import TradeBoardPage from "./trade/TradeBoardPage";

import FreeDetailPage from "./free/FreeDetailPage";
import CollaborationDetailPage from "./collab/CollaborationDetailPage";
import TradeDetailPage from "./trade/TradeDetailPage";

export default function CommunityHomePage() {
  const navigate = useNavigate();
  const auth = useAuth();
  const loggedIn = auth.isAuthenticated;

  // ── 현재 사용자 ──
  const currentOwnerId =
    (auth.hasRole("user") && auth.member?.memberId) ||
    readStorage("restore-account-id") ||
    ownerAccountsSeed[0].id;
  const currentOwner =
    ownerAccountsSeed.find((o) => o.id === currentOwnerId) || ownerAccountsSeed[0];
  const nickname = auth.member?.nickname || readStorage("restore-nickname") || currentOwner.nickname;
  const currentIndustry = currentOwner.community.industry;
  const currentDistrict = currentOwner.community.district;
  const currentDong = currentOwner.community.dong;
  const currentBusinessName = currentOwner.community.mainBusiness;

  // ── 탭 & 검색 상태 ──
  const [activeTab, setActiveTab] = useState(() => {
    const stored = readStorage("restore-community-tab");
    return tabItems.some(([key]) => key === stored) ? stored : "free";
  });
  
  // 💡 [변경] 실시간 입력값과 실제 적용될 검색 키워드를 분리합니다.
  const [searchVal, setSearchVal] = useState(""); // 입력창 전용 상태
  const [keyword, setKeyword] = useState("");     // 버튼/엔터 클릭 시 적용될 상태

  const [industryOnly, setIndustryOnly] = useState(false);
  const [regionOnly, setRegionOnly] = useState(false);

  // ── 게시글 데이터 ──
  const [freePosts, setFreePosts] = useState(initialFreePosts);
  const [tradePosts, setTradePosts] = useState(initialTradePosts);
  const [collabPosts, setCollabPosts] = useState(initialCollabPosts);

  // ── 화면 모드 ──
  const [freeDetailId, setFreeDetailId] = useState(null);
  const [collabDetailId, setCollabDetailId] = useState(null);
  const [tradeDetailId, setTradeDetailId] = useState(null);
  const [writeMode, setWriteMode] = useState(null);
  const [myPostTab, setMyPostTab] = useState("free");

  // ── 좋아요 ──
  const [likedIds, setLikedIds] = useState([]);
  const toggleLike = (id) =>
    setLikedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  const currentLike = (post) =>
    post.likes + (likedIds.includes(post.id) ? 1 : 0);

  // ── 채팅 ──
  const [chatFilter, setChatFilter] = useState("전체");
  const [rooms, setRooms] = useState([]);
  const [selectedRoomId, setSelectedRoomId] = useState(null);
  const [draft, setDraft] = useState("");

  // ── 로그인 가드 ──
  const requireUser = (callback) => {
    if (!loggedIn || !auth.hasRole("user")) {
      alert("사장님 로그인 후 이용할 수 있습니다.");
      navigate("/login");
      return;
    }
    callback();
  };

  // ── 탭 변경 ──
  const changeTab = (tab) => {
    removeStorage("restore-community-tab");
    setFreeDetailId(null);
    setCollabDetailId(null);
    setTradeDetailId(null); 
    setSearchVal(""); // 💡 탭 이동 시 입력창도 함께 초기화
    setKeyword("");
    setWriteMode(null);

    const activityMap = {
      "my-posts": "free",
      "my-comments": "comments",
      "my-commented": "commented",
      "my-liked": "liked",
    };
    if (activityMap[tab]) {
      setActiveTab("applications");
      setMyPostTab(activityMap[tab]);
    } else {
      setActiveTab(tab);
    }
  };

  // 💡 [추가] 검색 실행 핸들러 함수
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setKeyword(searchVal.trim()); // 공백을 제거한 검색어를 필터용 키워드 상태에 반영
  };

  // ── 필터링 ──
  const matchExtraCondition = (post) => {
    if (industryOnly && post.industry !== currentIndustry) return false;
    if (regionOnly && post.district !== currentDistrict) return false;
    return true;
  };

  const filteredFreePosts = freePosts.filter((p) => {
    const keywordMatch = !keyword || [p.title, p.summary, p.author, p.business].some((v) => v?.includes(keyword));
    return keywordMatch && matchExtraCondition(p);
  });
  const filteredTradePosts = tradePosts.filter((p) => {
    const keywordMatch = !keyword || [p.title, p.item, p.owner, p.business].some((v) => v?.includes(keyword));
    return keywordMatch && matchExtraCondition(p);
  });
  const filteredCollabPosts = collabPosts.filter((p) => {
    const keywordMatch = !keyword || [p.title, p.category, p.owner, p.business].some((v) => v?.includes(keyword));
    return keywordMatch && matchExtraCondition(p);
  });
  const allPosts = [
    ...freePosts.map((p) => ({ ...p, boardType: "free", boardLabel: "자유" })),
    ...tradePosts.map((p) => ({ ...p, boardType: "trade", boardLabel: "거래", author: p.owner, views: 0, likes: 0, comments: [] })),
    ...collabPosts.map((p) => ({ ...p, boardType: "collab", boardLabel: "협업", author: p.owner, views: 0, likes: 0, comments: [] })),
  ].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));

  // ── 채팅 로직 ──
  const openInquiryChat = (kind, target) => requireUser(() => {
    if ((target.owner || target.author) === nickname) {
      setActiveTab("applications");
      setMyPostTab(kind === "협업" ? "collab" : "trade");
      alert("내가 작성한 글입니다. 내가 작성한 글 목록에서 상태를 변경하세요.");
      return;
    }
    const existing = rooms.find((r) => r.targetId === target.id && r.kind === kind);
    if (existing) {
      setSelectedRoomId(existing.id);
    } else {
      const room = makeRoom(kind, target, nickname, currentBusinessName);
      setRooms((prev) => [room, ...prev]);
      setSelectedRoomId(room.id);
      if (kind === "재고거래")
        setTradePosts((prev) => prev.map((i) => i.id === target.id ? { ...i, inquiries: (i.inquiries || 0) + 1 } : i));
      if (kind === "협업")
        setCollabPosts((prev) => prev.map((i) => i.id === target.id ? { ...i, inquiries: (i.inquiries || 0) + 1 } : i));
    }
    setActiveTab("messages");
  });

  const sendMessage = (e) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text || !selectedRoomId) return;
    setRooms((prev) => prev.map((r) => r.id === selectedRoomId ? {
      ...r, updatedAt: "방금",
      messages: [...r.messages, { id: `MSG-${Date.now()}`, sender: nickname, text, createdAt: "방금" }],
    } : r));
    setDraft("");
  };

  const leaveRoom = (roomId) => {
    setRooms((prev) => prev.filter((r) => r.id !== roomId));
    if (selectedRoomId === roomId) setSelectedRoomId(null);
  };

  // ── 글 등록 ──
  const addPost = (form) => {
    if (writeMode === "trade") {
      setTradePosts((prev) => [{
        id: `TRADE-${Date.now()}`, type: form.type, title: form.title,
        item: form.item || "미입력", quantity: form.quantity || "협의",
        price: form.price || "협의", status: "모집 중", distanceKm: 0,
        owner: nickname, business: currentBusinessName, place: currentDong,
        createdAt: "방금", description: form.content, inquiries: 0, image: form.image,
      }, ...prev]);
      setActiveTab("trade");
    } else if (writeMode === "collab") {
      setCollabPosts((prev) => [{
        id: `COLLAB-${Date.now()}`, category: form.category, title: form.title,
        role: form.role || "협의", period: "일정 협의",
        place: form.place || currentDistrict, owner: nickname,
        business: currentBusinessName, status: "모집 중", inquiries: 0,
        description: form.content,
      }, ...prev]);
      setActiveTab("collab");
    } else {
      setFreePosts((prev) => [{
        id: `FREE-${Date.now()}`, board: "자유글", industry: currentIndustry,
        district: currentDistrict, dong: currentDong, title: form.title,
        author: nickname, business: currentBusinessName, createdAt: "방금",
        summary: form.content, content: form.content, likes: 0, views: 0,
        comments: [], image: form.image,
      }, ...prev]);
      setActiveTab("free");
    }
    setWriteMode(null);
  };

  // ── 수정 / 상태변경 ──
  const updateFreePost = (id, changes) =>
    setFreePosts((prev) => prev.map((i) => i.id === id ? { ...i, ...changes } : i));
  const updateOwnedStatus = (kind, id, status) => {
    if (kind === "trade") setTradePosts((prev) => prev.map((i) => i.id === id ? { ...i, status } : i));
    if (kind === "collab") setCollabPosts((prev) => prev.map((i) => i.id === id ? { ...i, status } : i));
  };
  const updateOwnedPost = (kind, id, changes) => {
    if (kind === "trade") setTradePosts((prev) => prev.map((i) => i.id === id ? { ...i, ...changes } : i));
    if (kind === "collab") setCollabPosts((prev) => prev.map((i) => i.id === id ? { ...i, ...changes } : i));
  };

  // ── 파생값 ──
  const reverseActivityMap = {
    free: "my-posts", comments: "my-comments",
    commented: "my-commented", liked: "my-liked",
  };
  const visibleRooms = rooms.filter((r) => chatFilter === "전체" || r.kind === chatFilter);
  const selectedRoom = rooms.find((r) => r.id === selectedRoomId) || visibleRooms[0];
  const myFreePosts = freePosts.filter((p) => p.author === nickname).concat(freePosts.slice(0, 1));
  const myTradePosts = ownedPostsWithFallback(tradePosts, nickname);
  const myCollabPosts = ownedPostsWithFallback(collabPosts, nickname);

  const headerProps = { nickname, currentBusinessName, navigate, activeTab, onTabChange: changeTab };
  const sidebarProps = {
    setSelectedMenu: changeTab, nickname,
    currentIndustry, currentDistrict,
    currentBusinessName, joinedAt: currentOwner.joinedAt,
  };
  const chatProps = {
    rooms, visibleRooms, selectedRoom, selectedRoomId,
    setSelectedRoomId, chatFilter, setChatFilter,
    leaveRoom, nickname, draft, setDraft, sendMessage,
    unreadCount: rooms.length,
  };

  const PageLayout = ({ sidebarMenu, children }) => (
    <div className="community-page community-flow-page v80">
      <CommunityHeader {...headerProps} />
      <div className="community-center-wrap">
        <div className="community-layout">
          <CommunitySidebar {...sidebarProps} selectedMenu={sidebarMenu} />
          <main className="community-main">{children}</main>
        </div>
      </div>
      <FloatingChat {...chatProps} />
    </div>
  );

  if (writeMode) {
    return (
      <PageLayout sidebarMenu={activeTab}>
        <CommunityWritePage
          mode={writeMode}
          nickname={nickname}
          currentBusinessName={currentBusinessName}
          currentDistrict={currentDistrict}
          onSubmit={addPost}
          onCancel={() => setWriteMode(null)}
        />
      </PageLayout>
    );
  }

  if (freeDetailId) {
    const post = freePosts.find((p) => p.id === freeDetailId);
    return (
      <PageLayout sidebarMenu={activeTab === "applications" ? reverseActivityMap[myPostTab] ?? "applications" : activeTab}>
        <FreeDetailPage
          post={post}
          liked={likedIds.includes(freeDetailId)}
          likeCount={post ? currentLike(post) : 0}
          onLike={() => toggleLike(freeDetailId)}
          onBack={() => setFreeDetailId(null)}
          canEdit={post?.author === nickname || myFreePosts.some((p) => p.id === freeDetailId)}
          onUpdate={updateFreePost}
        />
      </PageLayout>
    );
  }

  if (collabDetailId) {
    const post = collabPosts.find((p) => p.id === collabDetailId);
    return (
      <PageLayout sidebarMenu="collab">
        <CollaborationDetailPage
          post={post}
          nickname={nickname}
          liked={likedIds.includes(collabDetailId)}
          likeCount={post ? currentLike(post) : 0}
          onLike={() => toggleLike(collabDetailId)}
          onBack={() => setCollabDetailId(null)}
          onInquiry={() => openInquiryChat("협업", post)}
        />
      </PageLayout>
    );
  }

  if (tradeDetailId) {
    const post = tradePosts.find((p) => p.id === tradeDetailId);
    return (
      <PageLayout sidebarMenu="trade">
        <TradeDetailPage
          post={post}
          nickname={nickname}
          liked={likedIds.includes(tradeDetailId)}
          likeCount={post ? currentLike(post) : 0}
          onLike={() => toggleLike(tradeDetailId)}
          onBack={() => setTradeDetailId(null)}
          onInquiry={() => openInquiryChat("재고거래", post)}
        />
      </PageLayout>
    );
  }

  const postCount =
    activeTab === "collab" ? filteredCollabPosts.length
    : activeTab === "trade" ? filteredTradePosts.length
    : activeTab === "all" ? allPosts.length
    : filteredFreePosts.length;

  return (
    <div className="community-page community-flow-page v80">
      <CommunityHeader {...headerProps} />
      <div className="community-center-wrap">
        <div className="community-banner">
          <img src="/community-banner.png" alt="RE:STORE 커뮤니티 배너" className="community-banner-img" />
        </div>
        <div className="community-layout">
          <CommunitySidebar {...sidebarProps} selectedMenu={activeTab} />
          <main className="community-main">

            {/* 공통 게시판 헤더 */}
            {!["applications", "messages", "received-applications", "sent-applications",].includes(activeTab) && (
              <div className="board-header">
                <h2 className="board-title">
                  {activeTab === "all" ? "전체글보기" : tabItems.find(([key]) => key === activeTab)?.[1]}
                </h2>
                <span className="board-post-count">{postCount}개의 글</span>
                
                <div className="community-search-bar">
                  <div className="community-search-filter">
                    <label className="community-check">
                      <input
                        type="checkbox"
                        checked={industryOnly}
                        onChange={(e) => setIndustryOnly(e.target.checked)}
                      />
                      같은 업종
                    </label>

                    <label className="community-check">
                      <input
                        type="checkbox"
                        checked={regionOnly}
                        onChange={(e) => setRegionOnly(e.target.checked)}
                      />
                      같은 지역
                    </label>
                  </div>

                  <form
                    className="community-search-form"
                    onSubmit={handleSearchSubmit}
                  >
                    <input
                      type="text"
                      value={searchVal}
                      onChange={(e) => setSearchVal(e.target.value)}
                      placeholder="제목, 작성자, 업체명 검색"
                    />

                    <button type="submit">
                      검색
                    </button>
                  </form>
                </div>
              </div>
            )}

            {/* 전체글보기 탭 */}
            {activeTab === "all" && (
              <>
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
                    {allPosts.map((post) => {
                      let labelClass = "board-label-free"; 
                      if (post.boardType === "collab") labelClass = "board-label-collab";
                      if (post.boardType === "trade") labelClass = "board-label-trade";

                      return (
                        <tr
                          key={post.id}
                          className="board-row"
                          onClick={() => {
                            if (post.boardType === "trade") { changeTab("trade"); setTradeDetailId(post.id); }
                            else if (post.boardType === "collab") { changeTab("collab"); setCollabDetailId(post.id); }
                            else { setFreeDetailId(post.id); }
                          }}
                        >
                          <td className="col-title">
                            <span className={`board-label ${labelClass}`}>{post.boardLabel}</span>
                            <span className="board-row-title">
                              {post.title}
                              {post.boardType === "free" && post.comments?.length > 0 && (
                                <span className="board-comment-count"> [{post.comments.length}]</span>
                              )}
                            </span>
                          </td>
                          <td className="col-author">{post.author}</td>
                          <td className="col-date">{post.createdAt || "어제"}</td>
                          <td className="col-views">{post.views ?? 0}</td>
                          <td className="col-status">{currentLike(post)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                <div className="board-write-wrap">
                  <button className="board-write-btn" onClick={() => requireUser(() => setWriteMode("free"))} type="button">
                    <span className="material-symbols-outlined" style={{ fontSize: "16px", verticalAlign: "middle" }}>border_color</span>
                    글쓰기
                  </button>
                </div>
              </>
            )}

            {/* 자유 탭 */}
            {activeTab === "free" && (
              <FreeBoardPage
                posts={filteredFreePosts}
                showBoardLabel={false}
                currentLike={currentLike}
                onOpenDetail={(id) => setFreeDetailId(id)}
                onWrite={() => requireUser(() => setWriteMode("free"))}
              />
            )}

            {/* 거래 탭 */}
            {activeTab === "trade" && (
              <TradeBoardPage
                posts={filteredTradePosts}
                nickname={nickname}
                openInquiryChat={openInquiryChat}
                openWrite={() => requireUser(() => setWriteMode("trade"))}
                onOpenDetail={(id) => setTradeDetailId(id)}
              />
            )}

            {/* 협업 탭 */}
            {activeTab === "collab" && (
              <CollaborationBoardPage
                posts={filteredCollabPosts}
                nickname={nickname}
                openInquiryChat={openInquiryChat}
                openWrite={() => requireUser(() => setWriteMode("collab"))}
                likedIds={likedIds}
                toggleLike={toggleLike}
                currentLike={currentLike}
                onOpenDetail={(id) => setCollabDetailId(id)}
              />
            )}

            {/* 내 활동 탭 */}
            {activeTab === "applications" && (
              <CommunityMyPostsPage
                myPostTab={myPostTab}
                setMyPostTab={setMyPostTab}
                myFreePosts={myFreePosts}
                myTradePosts={myTradePosts}
                myCollabPosts={myCollabPosts}
                openFreePost={(id) => { setActiveTab("free"); setFreeDetailId(id); }}
                updateOwnedStatus={updateOwnedStatus}
                updateOwnedPost={updateOwnedPost}
              />
            )}

            {/* 신청 내역 */}
            {activeTab === "received-applications" && (
                <CommunityApplicationPage
                    mode="received"
                    receivedList={receivedApplications}
                    sentList={sentApplications}
                />
             )}

            {activeTab === "sent-applications" && (
                <CommunityApplicationPage
                    mode="sent"
                    receivedList={receivedApplications}
                    sentList={sentApplications}
                />
            )}

          </main>
        </div>
      </div>
      <FloatingChat {...chatProps} />
    </div>
  );
}
