import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { ownerAccountsSeed } from "../user/business/businessMockData";
import "../styles/community/CommunityPage.css";
import { readStorage, removeStorage } from "../common/storage";
import {
  getCommunityPathForActivity,
  getCommunityPathForTab,
  getCommunityStateFromPath,
  getCommunityWritePath,
} from "../common/internalRoutes";
import { useAuth } from "@/auth/auth-context";

import { initialCollabPosts, initialFreePosts, initialTradePosts, ownedPostsWithFallback, tabItems } from "./communityMockData";
import { makeRoom } from "./common";
import CommunityLayoutFrame from "./common/CommunityLayoutFrame";
import FreeDetailPage from "./free/FreeDetailPage";
import TradeBoardPage from "./trade/TradeBoardPage";
import CollaborationBoardPage from "./collab/CollaborationBoardPage";
import CommunityMyPostsPage from "./posts/CommunityMyPostsPage";
import FloatingChat from "./chat/FloatingChatPage";
import CommunityWritePage from "./write/CommunityWritePage";

export default function CommunityPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const routeState = getCommunityStateFromPath(location.pathname);
  const auth = useAuth();
  const loggedIn = auth.isAuthenticated;
  const currentOwnerId =
    (auth.hasRole("user") && auth.member?.memberId) ||
    readStorage("restore-account-id") ||
    ownerAccountsSeed[0].id;
  const currentOwner = ownerAccountsSeed.find((item) => item.id === currentOwnerId) || ownerAccountsSeed[0];
  const nickname = auth.member?.nickname || readStorage("restore-nickname") || currentOwner.nickname;
  const currentIndustry = currentOwner.community.industry;
  const currentDistrict = currentOwner.community.district;
  const currentDong = currentOwner.community.dong;
  const currentBusinessName = currentOwner.community.mainBusiness;

  const [activeTab, setActiveTab] = useState(() => {
    if (routeState?.activeTab) return routeState.activeTab;
    const stored = readStorage("restore-community-tab");
    return tabItems.some(([key]) => key === stored) ? stored : "free";
  });
  const [keyword, setKeyword] = useState("");
  const [filterMyIndustry] = useState(false);
  const [filterMyRegion] = useState(false);
  const [freePosts, setFreePosts] = useState(initialFreePosts);
  const [tradePosts, setTradePosts] = useState(initialTradePosts);
  const [collabPosts, setCollabPosts] = useState(initialCollabPosts);
  const [expanded, setExpanded] = useState(() => routeState?.expandedId || null);
  const [freeDetailId, setFreeDetailId] = useState(() => routeState?.freeDetailId || null);
  const [likedIds, setLikedIds] = useState([]);
  const [writeMode, setWriteMode] = useState(() => routeState?.writeMode || null);
  const [myPostTab, setMyPostTab] = useState(() => routeState?.myPostTab || "free");
  const [chatFilter, setChatFilter] = useState("전체");
  const [rooms, setRooms] = useState([]);
  const [selectedRoomId, setSelectedRoomId] = useState(null);
  const [draft, setDraft] = useState("");

  useEffect(() => {
    const nextState = getCommunityStateFromPath(location.pathname);
    if (!nextState) {
      navigate("/community/free", { replace: true });
      return;
    }

    setActiveTab(nextState.activeTab);
    setWriteMode(nextState.writeMode);
    setFreeDetailId(nextState.freeDetailId);
    setExpanded(nextState.expandedId);
    if (nextState.myPostTab) setMyPostTab(nextState.myPostTab);
    setKeyword("");
  }, [location.pathname, navigate]);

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
    setExpanded(null);
    setFreeDetailId(null);
    setKeyword("");
    setWriteMode(null);

    const activityMap = {
      "my-posts": "free",
      "my-comments": "free",
      "my-commented": "free",
      "my-liked": "free",
    };

    if (activityMap[tab]) {
      setActiveTab("applications");
      setMyPostTab(activityMap[tab]);
      navigate(getCommunityPathForActivity(activityMap[tab]));
      return;
    }

    const nextTab = tab === "collaboration" ? "collab" : tab;
    setActiveTab(nextTab);
    navigate(getCommunityPathForTab(nextTab));
  };

  const openWrite = (mode) => requireUser(() => {
    setWriteMode(mode);
    navigate(getCommunityWritePath(mode));
  });

  const toggleLike = (id) => setLikedIds((prev) => prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]);
  const currentLike = (post) => post.likes + (likedIds.includes(post.id) ? 1 : 0);

  const filteredFreePosts = freePosts.filter((post) => {
    const industryMatch = !filterMyIndustry || post.industry === currentIndustry;
    const regionMatch = !filterMyRegion || post.district === currentDistrict;
    const keywordMatch = !keyword || [post.title, post.summary, post.author, post.business].some((value) => value?.includes(keyword));
    return industryMatch && regionMatch && keywordMatch;
  });

  const filteredTradePosts = tradePosts.filter((post) => !keyword || [post.title, post.item, post.owner, post.business].some((value) => value?.includes(keyword)));
  const filteredCollabPosts = collabPosts.filter((post) => !keyword || [post.title, post.category, post.owner, post.business].some((value) => value?.includes(keyword)));

  const allPosts = [
    ...freePosts.map((p) => ({ ...p, boardType: "free", boardLabel: "자유", author: p.author })),
    ...tradePosts.map((p) => ({ ...p, boardType: "trade", boardLabel: "거래", title: p.title, author: p.owner, views: 0, likes: 0, comments: [] })),
    ...collabPosts.map((p) => ({ ...p, boardType: "collab", boardLabel: "협업", title: p.title, author: p.owner, views: 0, likes: 0, comments: [] })),
  ].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));

  const displayPosts = activeTab === "all" ? allPosts : filteredFreePosts;

  const openInquiryChat = (kind, target) => requireUser(() => {
    if ((target.owner || target.author) === nickname) {
      setActiveTab("applications");
      setMyPostTab(kind === "협업" ? "collab" : "trade");
      navigate(getCommunityPathForActivity(kind === "협업" ? "collab" : "trade"));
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
    navigate("/community/messages");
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
      navigate("/community/trade");
    } else if (writeMode === "collab") {
      setCollabPosts((prev) => [{ id: `COLLAB-${Date.now()}`, category: form.category, title: form.title, role: form.role || "협의", period: "일정 협의", place: form.place || currentDistrict, owner: nickname, business: currentBusinessName, status: "모집 중", inquiries: 0, description: form.content }, ...prev]);
      setActiveTab("collab");
      navigate("/community/collab");
    } else {
      setFreePosts((prev) => [{ id: `FREE-${Date.now()}`, board: "자유글", industry: currentIndustry, district: currentDistrict, dong: currentDong, title: form.title, author: nickname, business: currentBusinessName, createdAt: "방금", summary: form.content, content: form.content, likes: 0, views: 0, comments: [], image: form.image }, ...prev]);
      setActiveTab("free");
      navigate("/community/free");
    }
    setWriteMode(null);
  };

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

  const headerProps = { nickname, currentBusinessName, navigate, activeTab, onTabChange: changeTab };
  const defaultSidebarProps = { selectedMenu: activeTab, setSelectedMenu: changeTab, nickname, currentIndustry, currentDistrict };

  if (writeMode) {
    return (
      <CommunityLayoutFrame
        headerProps={headerProps}
        sidebarProps={{ ...defaultSidebarProps, currentBusinessName, joinedAt: currentOwner.joinedAt }}
      >
        <CommunityWritePage
          mode={writeMode}
          nickname={nickname}
          currentBusinessName={currentBusinessName}
          currentDistrict={currentDistrict}
          onSubmit={addPost}
          onCancel={() => navigate(getCommunityPathForTab(activeTab || "free"))}
        />
      </CommunityLayoutFrame>
    );
  }

  if (freeDetailId) {
    return (
      <CommunityLayoutFrame
        headerProps={headerProps}
        sidebarProps={{
          ...defaultSidebarProps,
          selectedMenu: activeTab === "applications" ? reverseActivityMap[myPostTab] ?? "applications" : activeTab,
        }}
      >
        <FreeDetailPage
          post={freeDetailPost}
          liked={likedIds.includes(freeDetailId)}
          likeCount={freeDetailPost ? currentLike(freeDetailPost) : 0}
          onLike={() => toggleLike(freeDetailId)}
          onBack={() => navigate("/community/free")}
          canEdit={freeDetailPost?.author === nickname || myFreePosts.some((post) => post.id === freeDetailId)}
          onUpdate={updateFreePost}
        />
      </CommunityLayoutFrame>
    );
  }

  const floatingChat = (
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
  );

  return (
    <CommunityLayoutFrame headerProps={headerProps} sidebarProps={defaultSidebarProps} showBanner floatingChat={floatingChat}>
      <div className="board-header">
        <h2 className="board-title">
          {activeTab === "all" ? "전체글보기" : tabItems.find(([key]) => key === activeTab)?.[1]}
        </h2>
        <span className="board-post-count">
          {activeTab === "all" ? allPosts.length : filteredFreePosts.length}개의 글
        </span>
        {!["applications", "messages"].includes(activeTab) && (
          <div className="board-search">
            <input value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="검색" />
            <button type="button">검색</button>
          </div>
        )}
      </div>

      {(activeTab === "free" || activeTab === "all") && (
        <div style={{ position: "relative" }}>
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
                    if (post.boardType === "trade") { setExpanded(post.id); navigate(`/community/trade/${post.id}`); }
                    else if (post.boardType === "collab") { setExpanded(post.id); navigate(`/community/collab/${post.id}`); }
                    else navigate(`/community/free/${post.id}`);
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

          <div className="board-write-wrap">
            <button className="board-write-btn" onClick={() => openWrite("free")} type="button">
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
          openWrite={() => openWrite("trade")}
        />
      )}
      {activeTab === "collab" && (
        <CollaborationBoardPage
          posts={filteredCollabPosts}
          expanded={expanded}
          nickname={nickname}
          setExpanded={setExpanded}
          openInquiryChat={openInquiryChat}
          openWrite={() => openWrite("collab")}
        />
      )}
      {activeTab === "applications" && (
        <CommunityMyPostsPage
          myPostTab={myPostTab}
          setMyPostTab={(tab) => { setMyPostTab(tab); navigate(getCommunityPathForActivity(tab)); }}
          myFreePosts={myFreePosts}
          myTradePosts={myTradePosts}
          myCollabPosts={myCollabPosts}
          openFreePost={(id) => navigate(`/community/free/${id}`)}
          updateOwnedStatus={updateOwnedStatus}
          updateOwnedPost={updateOwnedPost}
        />
      )}
    </CommunityLayoutFrame>
  );
}
