import { useState } from "react";
import { useNavigate } from "react-router";
import { businessListSeed, ownerAccountsSeed } from "../user/business/businessMockData";
import "../styles/community/CommunityPage.css";
import { clearAuthSession } from "../common/authSession";
import { readStorage, removeStorage, writeStorage } from "../common/storage";
import { useAuth } from "@/auth/auth-context";

import { initialCollabPosts, initialFreePosts, initialTradePosts, ownedPostsWithFallback, tabItems } from "./communityMockData";
import CommunityHeader from "./common/CommunityHeader";
import { makeRoom } from "./common";
import CommunitySidebar from "./common/CommunitySidebar";
import FreeDetailPage from "./free/FreeDetailPage";
import TradeBoardPage from "./trade/TradeBoardPage";
import CollaborationBoardPage from "./collab/CollaborationBoardPage";
import CommunityMyPostsPage from "./posts/CommunityMyPostsPage";
import FloatingChat from "./chat/FloatingChatPage";
import CommunityWritePage from "./write/CommunityWritePage";

export default function CommunityPage() {
  const navigate = useNavigate();
  const auth = useAuth();
  const loggedIn = auth.isAuthenticated;
  const currentOwnerId =
    (auth.hasRole("user") && auth.member?.memberId) ||
    readStorage("restore-account-id") ||
    ownerAccountsSeed[0].id;
  const currentOwner = ownerAccountsSeed.find((item) => item.id === currentOwnerId) || ownerAccountsSeed[0];
  const ownerBusinesses = businessListSeed.filter((item) => currentOwner.businessIds.includes(item.id));
  const [selectedBusinessId, setSelectedBusinessId] = useState(() => {
    const storedBusinessId = readStorage("restore-business-id");
    return currentOwner.businessIds.includes(storedBusinessId)
      ? storedBusinessId
      : currentOwner.defaultBusinessId;
  });
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const currentBusiness = ownerBusinesses.find((item) => item.id === selectedBusinessId) || ownerBusinesses[0];
  const nickname = auth.member?.nickname || readStorage("restore-nickname") || currentOwner.nickname;
  const currentIndustry = currentBusiness?.category || currentOwner.community.industry;
  const currentDistrict = currentOwner.community.district;
  const currentDong = currentOwner.community.dong;
  const currentBusinessName = currentBusiness?.name || currentOwner.community.mainBusiness;

  const [activeTab, setActiveTab] = useState(() => {
    const stored = readStorage("restore-community-tab");
    return tabItems.some(([key]) => key === stored) ? stored : "free";
  });
  const [keyword, setKeyword] = useState("");
  const [freePosts, setFreePosts] = useState(initialFreePosts);
  const [tradePosts, setTradePosts] = useState(initialTradePosts);
  const [collabPosts, setCollabPosts] = useState(initialCollabPosts);
  const [expanded, setExpanded] = useState(null);
  const [freeDetailId, setFreeDetailId] = useState(null);
  const [likedIds, setLikedIds] = useState([]);
  const [writeMode, setWriteMode] = useState(null);
  const [myPostTab, setMyPostTab] = useState("free");
  const [chatFilter, setChatFilter] = useState("전체");
  const [rooms, setRooms] = useState([]);
  const [selectedRoomId, setSelectedRoomId] = useState(null);
  const [draft, setDraft] = useState("");

  const requireUser = (callback) => {
    if (!loggedIn || !auth.hasRole("user")) {
      alert("사장님 로그인 후 이용할 수 있습니다.");
      navigate("/login");
      return;
    }
    callback();
  };

  const changeTab = (tab) => {
    removeStorage("restore-community-tab");
    setActiveTab(tab);
    setExpanded(null);
    setFreeDetailId(null);
    setKeyword("");
    setWriteMode(null);

    // 내 활동 서브탭 처리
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

  const toggleLike = (id) => setLikedIds((prev) => prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]);
  const currentLike = (post) => post.likes + (likedIds.includes(post.id) ? 1 : 0);

  const filteredFreePosts = freePosts.filter((post) => {
    const keywordMatch = !keyword || [post.title, post.summary, post.author, post.business].some((value) => value?.includes(keyword));
    return keywordMatch;
  });

  const filteredTradePosts = tradePosts.filter((post) => !keyword || [post.title, post.item, post.owner, post.business].some((value) => value?.includes(keyword)));
  const filteredCollabPosts = collabPosts.filter((post) => !keyword || [post.title, post.category, post.owner, post.business].some((value) => value?.includes(keyword)));

  // 전체글 합치기
  const allPosts = [
    ...freePosts.map((p) => ({ ...p, boardType: "free", boardLabel: "자유", author: p.author })),
    ...tradePosts.map((p) => ({ ...p, boardType: "trade", boardLabel: "거래", title: p.title, author: p.owner, views: 0, likes: 0, comments: [] })),
    ...collabPosts.map((p) => ({ ...p, boardType: "collab", boardLabel: "협업", title: p.title, author: p.owner, views: 0, likes: 0, comments: [] })),
  ].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));

  const popularPosts = [...allPosts]
    .sort((a, b) => ((b.likes ?? 0) + (b.views ?? 0)) - ((a.likes ?? 0) + (a.views ?? 0)))
    .slice(0, 10);
  const displayPosts = activeTab === "all" ? allPosts : activeTab === "popular" ? popularPosts : filteredFreePosts;

  const openInquiryChat = (kind, target) => requireUser(() => {
    if ((target.owner || target.author) === nickname) {
      setActiveTab("applications");
      setMyPostTab(kind === "협업" ? "collab" : "trade");
      alert("내가 작성한 글입니다. 내가 작성한 글 목록에서 상태를 변경하세요.");
      return;
    }

    const existing = rooms.find((room) => room.targetId === target.id && room.kind === kind);
    if (existing) {
      setSelectedRoomId(existing.id);
    } else {
      const room = makeRoom(kind, target, nickname, currentBusinessName);
      setRooms((prev) => [room, ...prev]);
      setSelectedRoomId(room.id);
      if (kind === "재고거래") setTradePosts((prev) => prev.map((item) => item.id === target.id ? { ...item, inquiries: (item.inquiries || 0) + 1 } : item));
      if (kind === "협업") setCollabPosts((prev) => prev.map((item) => item.id === target.id ? { ...item, inquiries: (item.inquiries || 0) + 1 } : item));
    }
    setActiveTab("messages");
  });

  const sendMessage = (event) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text || !selectedRoomId) return;
    setRooms((prev) => prev.map((room) => room.id === selectedRoomId ? {
      ...room,
      updatedAt: "방금",
      messages: [...room.messages, { id: `MSG-${Date.now()}`, sender: nickname, text, createdAt: "방금" }],
    } : room));
    setDraft("");
  };

  const leaveRoom = (roomId) => {
    setRooms((prev) => prev.filter((room) => room.id !== roomId));
    if (selectedRoomId === roomId) setSelectedRoomId(null);
  };

  const addPost = (form) => {
    if (writeMode === "trade") {
      setTradePosts((prev) => [{ id: `TRADE-${Date.now()}`, type: form.type, title: form.title, item: form.item || "미입력", quantity: form.quantity || "협의", price: form.price || "협의", status: "모집 중", distanceKm: 0, owner: nickname, business: currentBusinessName, place: currentDong, createdAt: "방금", description: form.content, inquiries: 0, image: form.image }, ...prev]);
      setActiveTab("trade");
    } else if (writeMode === "collab") {
      setCollabPosts((prev) => [{ id: `COLLAB-${Date.now()}`, category: form.category, title: form.title, role: form.role || "협의", period: "일정 협의", place: form.place || currentDistrict, owner: nickname, business: currentBusinessName, status: "모집 중", inquiries: 0, description: form.content }, ...prev]);
      setActiveTab("collab");
    } else {
      setFreePosts((prev) => [{ id: `FREE-${Date.now()}`, board: "자유글", industry: currentIndustry, district: currentDistrict, dong: currentDong, title: form.title, author: nickname, business: currentBusinessName, createdAt: "방금", summary: form.content, content: form.content, likes: 0, views: 0, comments: [], image: form.image }, ...prev]);
      setActiveTab("free");
    }
    setWriteMode(null);
  };

  // activeTab이 applications일 때는 myPostTab 기반 키를 역매핑해서 넘겨줌
  const reverseActivityMap = {
    free: "my-posts",
    comments: "my-comments",
    commented: "my-commented",
    liked: "my-liked",
  };

  const updateOwnedStatus = (kind, id, status) => {
    if (kind === "trade") setTradePosts((prev) => prev.map((item) => item.id === id ? { ...item, status } : item));
    if (kind === "collab") setCollabPosts((prev) => prev.map((item) => item.id === id ? { ...item, status } : item));
  };

  const updateOwnedPost = (kind, id, changes) => {
    if (kind === "trade") setTradePosts((prev) => prev.map((item) => item.id === id ? { ...item, ...changes } : item));
    if (kind === "collab") setCollabPosts((prev) => prev.map((item) => item.id === id ? { ...item, ...changes } : item));
  };

  const updateFreePost = (id, changes) => {
    setFreePosts((prev) => prev.map((item) => item.id === id ? { ...item, ...changes } : item));
  };

  const visibleRooms = rooms.filter((room) => chatFilter === "전체" || room.kind === chatFilter);
  const selectedRoom = rooms.find((room) => room.id === selectedRoomId) || visibleRooms[0];
  const myFreePosts = freePosts.filter((post) => post.author === nickname).concat(freePosts.slice(0, 1));
  const myTradePosts = ownedPostsWithFallback(tradePosts, nickname);
  const myCollabPosts = ownedPostsWithFallback(collabPosts, nickname);
  const freeDetailPost = freePosts.find((post) => post.id === freeDetailId);
  const activityTitle = {
    free: "작성글",
    trade: "작성글",
    collab: "작성글",
    comments: "작성댓글",
    commented: "댓글단 글",
    liked: "좋아요한 글",
  }[myPostTab];
  const activityPostCount =
    myPostTab === "free"
      ? myFreePosts.length
      : myPostTab === "trade"
        ? myTradePosts.length
        : myPostTab === "collab"
          ? myCollabPosts.length
          : 0;
  const boardTitle = activeTab === "all" ? "전체글보기" : activeTab === "popular" ? "인기글" : activeTab === "applications" ? activityTitle : tabItems.find(([key]) => key === activeTab)?.[1];
  const boardPostCount =
    activeTab === "trade"
      ? filteredTradePosts.length
      : activeTab === "collab"
        ? filteredCollabPosts.length
        : activeTab === "applications"
          ? activityPostCount
          : displayPosts.length;
  const selectedSidebarMenu = activeTab === "applications" ? reverseActivityMap[myPostTab] ?? "my-posts" : activeTab;

  const selectBusiness = (businessId) => {
    if (!currentOwner.businessIds.includes(businessId)) return;
    setSelectedBusinessId(businessId);
    writeStorage("restore-business-id", businessId);
  };

  const logout = () => {
    auth.logout().finally(() => {
      clearAuthSession();
      navigate("/");
    });
  };

  const pageClassName = `community-page community-flow-page v80 ${sidebarOpen ? "" : "community-sidebar-collapsed"}`.trim();
  const headerProps = {
    businesses: ownerBusinesses,
    currentBusinessName,
    navigate,
    nickname,
    onLogout: logout,
    selectBusiness,
    selectedBusinessId,
    setSidebarOpen,
    sidebarOpen,
  };

  if (writeMode) {
    return (
      <div className={pageClassName}>
        <CommunityHeader {...headerProps} />
        <div className="community-center-wrap">
          <div className="community-layout">
            <CommunitySidebar
              selectedMenu={selectedSidebarMenu}
              setSelectedMenu={changeTab}
              nickname={nickname}
              currentIndustry={currentIndustry}
              currentDistrict={currentDistrict}
              currentBusinessName={currentBusinessName}
              joinedAt={currentOwner.joinedAt} 
            />
            <main className="community-main">
              <CommunityWritePage
                mode={writeMode}
                nickname={nickname}
                currentBusinessName={currentBusinessName}
                currentDistrict={currentDistrict}
                onSubmit={addPost}
                onCancel={() => setWriteMode(null)}
              />
            </main>
          </div>
        </div>
      </div>
    );
  }

  if (freeDetailId) {
    return (
      <div className={pageClassName}>
        <CommunityHeader {...headerProps} />
        <div className="community-center-wrap">
          <div className="community-layout">
            <CommunitySidebar
              selectedMenu={
                activeTab === "applications"
                  ? reverseActivityMap[myPostTab] ?? "applications"
                  : activeTab
              }
              setSelectedMenu={changeTab}
              nickname={nickname}
              currentIndustry={currentIndustry}
              currentDistrict={currentDistrict}
            />
            <main className="community-main">
              <FreeDetailPage
                post={freeDetailPost}
                liked={likedIds.includes(freeDetailId)}
                likeCount={freeDetailPost ? currentLike(freeDetailPost) : 0}
                onLike={() => toggleLike(freeDetailId)}
                onBack={() => setFreeDetailId(null)}
                canEdit={freeDetailPost?.author === nickname || myFreePosts.some((post) => post.id === freeDetailId)}
                onUpdate={updateFreePost}
              />
            </main>
          </div>
        </div>
      </div>
    );
  }

  return (
  <div className={pageClassName}>
    <CommunityHeader {...headerProps} />

    <div className="community-center-wrap">
      <div className="community-banner">
        <img src="/community-banner.png" alt="RE:STORE 커뮤니티 배너" className="community-banner-img"/>
      </div>

      <div className="community-layout">

        {/* 좌측 사이드바 */}
        <CommunitySidebar
          selectedMenu={selectedSidebarMenu}
          setSelectedMenu={changeTab}
          nickname={nickname}
          currentIndustry={currentIndustry}
          currentDistrict={currentDistrict}
        />

        {/* 우측 게시판 영역 */}
        <main className="community-main">
        {/* 게시판 상단 헤더 */}
          <div className="board-header">
            <h2 className="board-title">
              {boardTitle}
            </h2>
            <span className="board-post-count">
              {boardPostCount}개의 글
            </span>
            {!["applications", "messages"].includes(activeTab) && (
              <div className="board-search">
                <input
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder="검색"
                />
                <button type="button">검색</button>
              </div>
            )}
          </div>

          {/* 게시판 테이블 */}
          {(activeTab === "free" || activeTab === "all" || activeTab === "popular") && (
            <div style={{position: "relative"}}>
              <table className="board-table">
                <thead>
                  <tr>
                    <th className="col-title">제목</th>
                    <th className="col-author">작성자</th>
                    <th className="col-date">작성일</th>
                    <th className="col-views">조회</th>
                    <th className="col-likes">좋아요</th>
                  </tr>
                </thead>
                <tbody>
                  {displayPosts.map((post) => (
                    <tr
                      key={post.id}
                      className="board-row"
                      onClick={() => {
                        if (post.boardType === "trade") { changeTab("trade"); setExpanded(post.id); }
                        else if (post.boardType === "collab") { changeTab("collab"); setExpanded(post.id); }
                        else setFreeDetailId(post.id);
                      }}
                    >
                      <td className="col-title">
                        {activeTab === "all" && (
                          <span className={`board-label board-label-${post.boardType}`}>
                            {post.boardLabel}
                          </span>
                        )}
                        <span className="board-row-title">{post.title}</span>
                        {post.comments?.length > 0 && (
                          <span className="board-comment-count">[{post.comments.length}]</span>
                        )}
                      </td>
                      <td className="col-author">{post.author}</td>
                      <td className="col-date">{post.createdAt}</td>
                      <td className="col-views">{post.views ?? 0}</td>
                      <td className="col-likes">{currentLike(post)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* 글쓰기 버튼 */}
              <div className="board-write-wrap">
                <button className="board-write-btn" onClick={() => requireUser(() => setWriteMode("free"))} type="button">
                  <span className="material-symbols-outlined" style={{ fontSize: "16px", verticalAlign: "middle" }}>border_color</span>
                  글 쓰기
                </button>
              </div>
            </div>
          )}
          {activeTab === "trade" && (
            <TradeBoardPage
              posts={filteredTradePosts}
              expanded={expanded}
              nickname={nickname}
              setExpanded={setExpanded}
              openInquiryChat={openInquiryChat}
              openWrite={() => requireUser(() => setWriteMode("trade"))}
            />
          )}
          {activeTab === "collab" && (
            <CollaborationBoardPage
              posts={filteredCollabPosts}
              expanded={expanded}
              nickname={nickname}
              setExpanded={setExpanded}
              openInquiryChat={openInquiryChat}
              openWrite={() => requireUser(() => setWriteMode("collab"))}
            />
          )}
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
        </main>

      </div>
    </div>

    {/* 플로팅 채팅 항상 렌더링 */}
    <FloatingChat
      rooms={rooms}
      visibleRooms={visibleRooms}
      selectedRoom={selectedRoom}
      selectedRoomId={selectedRoomId}
      setSelectedRoomId={setSelectedRoomId}
      chatFilter={chatFilter}
      setChatFilter={setChatFilter}
      leaveRoom={leaveRoom}
      nickname={nickname}
      draft={draft}
      setDraft={setDraft}
      sendMessage={sendMessage}
      unreadCount={rooms.length}
    />
  </div>
  );
}
