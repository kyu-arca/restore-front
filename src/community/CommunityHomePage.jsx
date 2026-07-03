import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { businessListSeed, ownerAccountsSeed } from "../user/business/businessMockData";
import "../styles/community/CommunityPage.css";
import "../styles/community/Community-layout.css";
import "../styles/community/Community-board.css";
import "../styles/community/Community-chat.css";
import "../styles/community/Community-detail.css";
import "../styles/community/Community-write.css";
import "../styles/community/Community-Search.css";
import { readStorage, removeStorage, writeStorage } from "../common/storage";
import { getAppPathForPage } from "../common/internalRoutes";
import { useAuth } from "@/auth/auth-context";

import { initialCollabPosts, initialFreePosts, initialTradePosts, ownedPostsWithFallback, tabItems, receivedApplications, sentApplications } from "./communityMockData";
import CommunityHeader from "./common/CommunityHeader";
import UserSidebar from "../user/common/UserSidebar";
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

import FreeEditPage from "./free/FreeEditPage";
import CollaborationEditPage from "./collab/CollaborationEditPage";
import TradeEditPage from "./trade/TradeEditPage";

function AppSidebarShell({ sidebarProps }) {
  return (
    <div className={`restore-app community-app-sidebar-shell ${sidebarProps.sidebarOpen ? "sidebar-overlay-open" : ""} ${!sidebarProps.sidebarOpen && sidebarProps.sidebarHoverOpen ? "sidebar-hover-open" : ""}`.trim()}>
      {!sidebarProps.sidebarOpen && (
        <div
          className="sidebar-hover-strip"
          aria-hidden="true"
          onMouseEnter={sidebarProps.openSidebarPreview}
          onMouseLeave={sidebarProps.closeSidebarPreview}
        />
      )}
      <UserSidebar
        page="community"
        openMenu={sidebarProps.openMenu}
        setOpenMenu={sidebarProps.setOpenMenu}
        go={sidebarProps.go}
        goLedger={sidebarProps.goLedger}
        currentPlanResult={null}
        sidebarOpen={sidebarProps.sidebarOpen}
        onSidebarHoverEnter={sidebarProps.openSidebarPreview}
        onSidebarHoverLeave={sidebarProps.closeSidebarPreview}
      />
    </div>
  );
}

function sameBusinessId(left, right) {
  return String(left ?? "") === String(right ?? "");
}

function resolveBusinessSelection(businesses, preferredBusinessId) {
  const selected =
    businesses.find((item) => sameBusinessId(item.id, preferredBusinessId)) ||
    businesses.find((item) => item.current) ||
    businesses.find((item) => item.representative) ||
    businesses[0];

  return selected?.id ? String(selected.id) : "";
}

function getBusinessIndustry(business) {
  return (
    business?.category ||
    business?.industryMinor ||
    business?.businessCategory ||
    business?.industryMajor ||
    ""
  );
}

function getAddressParts(address = "") {
  return String(address).split(/\s+/).map((part) => part.trim()).filter(Boolean);
}

function getBusinessDistrict(business) {
  const parts = getAddressParts(business?.address);
  return (
    parts.find((part) => /[가-힣A-Za-z0-9]+(구|군)$/.test(part)) ||
    parts.find((part) => /[가-힣A-Za-z0-9]+시$/.test(part) && !/(특별시|광역시)$/.test(part)) ||
    ""
  );
}

function getBusinessDong(business) {
  const parts = getAddressParts(business?.address);
  return (
    parts.find((part) => /[가-힣A-Za-z0-9]+(동|읍|면|리)$/.test(part)) ||
    getBusinessDistrict(business)
  );
}

function PageLayout({ headerProps, appSidebarProps, sidebarProps, chatProps, sidebarMenu, children }) {
  return (
    <div className="community-page community-flow-page v80">
      <AppSidebarShell sidebarProps={appSidebarProps} />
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
}

export default function CommunityHomePage() {
  const navigate = useNavigate();
  const auth = useAuth();
  const loggedIn = auth.isAuthenticated;
  const isRealUser = loggedIn && !auth.isMock && auth.hasRole("user");

  // ── 현재 사용자 ──
  const mockOwnerId =
    readStorage("restore-account-id") ||
    ownerAccountsSeed[0].id;
  const mockOwner =
    ownerAccountsSeed.find((o) => o.id === mockOwnerId) || ownerAccountsSeed[0];
  const nickname = auth.member?.nickname || readStorage("restore-nickname") || mockOwner.nickname;
  const currentOwnerId = auth.member?.memberId || auth.member?.id || mockOwner.id;
  const ownerBusinesses = isRealUser
    ? Array.isArray(auth.member?.businesses) ? auth.member.businesses : []
    : businessListSeed.filter((item) => mockOwner.businessIds.includes(item.id));
  const [selectedBusinessId, setSelectedBusinessId] = useState(() => {
    return readStorage("restore-business-id");
  });
  const effectiveSelectedBusinessId = resolveBusinessSelection(
    ownerBusinesses,
    selectedBusinessId || mockOwner.defaultBusinessId,
  );
  const currentBusiness =
    ownerBusinesses.find((item) => sameBusinessId(item.id, effectiveSelectedBusinessId)) ||
    ownerBusinesses[0];
  const currentBusinessName =
    currentBusiness?.name ||
    (isRealUser ? "등록된 사업장 없음" : mockOwner.community.mainBusiness);
  const currentIndustry =
    getBusinessIndustry(currentBusiness) ||
    (isRealUser ? "업종 미등록" : mockOwner.community.industry);
  const currentDistrict =
    getBusinessDistrict(currentBusiness) ||
    (isRealUser ? "지역 미등록" : mockOwner.community.district);
  const currentDong =
    getBusinessDong(currentBusiness) ||
    (isRealUser ? currentDistrict : mockOwner.community.dong);
  const headerBusiness = currentBusiness || (
    isRealUser
      ? null
      : {
          id: effectiveSelectedBusinessId || mockOwner.defaultBusinessId,
          name: currentBusinessName,
        }
  );
  const headerBusinesses = ownerBusinesses.length > 0 ? ownerBusinesses : headerBusiness ? [headerBusiness] : [];
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarHoverOpen, setSidebarHoverOpen] = useState(false);
  const sidebarHoverCloseTimer = useRef(null);
  const [openMenu, setOpenMenu] = useState({
    business: false,
    ledger: false,
    inventory: false,
    diagnosisPlan: false,
    performance: false,
    market: false,
    diagnosis: false,
    plan: false,
    support: false,
  });
  useEffect(() => {
    return () => {
      if (sidebarHoverCloseTimer.current) window.clearTimeout(sidebarHoverCloseTimer.current);
    };
  }, []);

  useEffect(() => {
    if (effectiveSelectedBusinessId) {
      writeStorage("restore-business-id", effectiveSelectedBusinessId);
    } else {
      removeStorage("restore-business-id");
    }
  }, [effectiveSelectedBusinessId]);

  // ── 탭 & 검색 상태 ──
  const [activeTab, setActiveTab] = useState(() => {
    const stored = readStorage("restore-community-tab");
    return tabItems.some(([key]) => key === stored) ? stored : "free";
  });

  const [searchVal, setSearchVal] = useState("");
  const [keyword, setKeyword] = useState("");
  const [industryOnly, setIndustryOnly] = useState(false);
  const [regionOnly, setRegionOnly] = useState(false);

  // ── 게시글 데이터 ──
  const [freePosts, setFreePosts] = useState(initialFreePosts);
  const [tradePosts, setTradePosts] = useState(initialTradePosts);
  const [collabPosts, setCollabPosts] = useState(initialCollabPosts);

  // ── 신청 내역 상태 (mockData에서 올려서 관리) ──
  const [receivedApps, setReceivedApps] = useState(receivedApplications);
  const [sentApps, setSentApps] = useState(sentApplications);

  // ── 화면 모드 ──
  const [freeDetailId, setFreeDetailId] = useState(null);
  const [collabDetailId, setCollabDetailId] = useState(null);
  const [tradeDetailId, setTradeDetailId] = useState(null);
  const [freeEditId, setFreeEditId] = useState(null);
  const [collabEditId, setCollabEditId] = useState(null);
  const [tradeEditId, setTradeEditId] = useState(null);
  const [writeMode, setWriteMode] = useState(null);
  const [myPostTab, setMyPostTab] = useState("posts");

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

  const goApp = (page) => {
    navigate(getAppPathForPage(page));
    setSidebarOpen(false);
    setSidebarHoverOpen(false);
  };

  const goLedger = (page) => {
    goApp(page);
  };

  const selectBusiness = (businessId) => {
    const next = ownerBusinesses.find((item) => sameBusinessId(item.id, businessId));
    if (!next) return;
    setSelectedBusinessId(next.id);
    writeStorage("restore-business-id", next.id);
  };

  const logout = () => {
    auth.logout().finally(() => navigate("/"));
  };

  const openSidebarPreview = () => {
    if (sidebarOpen) return;
    if (sidebarHoverCloseTimer.current) window.clearTimeout(sidebarHoverCloseTimer.current);
    setSidebarHoverOpen(true);
  };

  const closeSidebarPreview = () => {
    if (sidebarOpen) return;
    if (sidebarHoverCloseTimer.current) window.clearTimeout(sidebarHoverCloseTimer.current);
    sidebarHoverCloseTimer.current = window.setTimeout(() => setSidebarHoverOpen(false), 140);
  };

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
    setSearchVal("");
    setKeyword("");
    setWriteMode(null);

    const activityMap = {
      "my-posts":     "posts",
      "my-comments":  "comments",
      "my-commented": "commented",
      "my-liked":     "liked",
    };
    if (activityMap[tab]) {
      setActiveTab("applications");
      setMyPostTab(activityMap[tab]);
    } else {
      setActiveTab(tab);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setKeyword(searchVal.trim());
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

  // ── 협업 신청 ──
  const handleCollabApply = (post, message) => {
    // 신청자 → 보낸 신청에 추가
    setSentApps((prev) => [{
      id: `APP-SENT-${Date.now()}`,
      postId: post.id,
      title: post.title,
      targetBusiness: post.business,
      createdAt: "방금",
      status: "대기",
      message,
    }, ...prev]);

    // 작성자 → 받은 신청에 추가
    setReceivedApps((prev) => [{
      id: `APP-${Date.now()}`,
      postId: post.id,
      title: post.title,
      applicant: nickname,
      business: currentBusinessName,
      createdAt: "방금",
      status: "대기",
      message,
    }, ...prev]);

    // 해당 글 inquiries +1
    setCollabPosts((prev) =>
      prev.map((i) => i.id === post.id ? { ...i, inquiries: (i.inquiries || 0) + 1 } : i)
    );
  };

  // ── 신청 수락 → 채팅방 생성 ──
  const handleAccept = (item) => {
    // 신청 상태 → 승인
    setReceivedApps((prev) =>
      prev.map((a) => a.id === item.id ? { ...a, status: "승인" } : a)
    );
    setSentApps((prev) =>
      prev.map((a) => a.postId === item.postId && a.applicant === item.applicant
        ? { ...a, status: "승인" } : a)
    );

    // 채팅방 생성
    const existing = rooms.find((r) => r.targetId === item.postId && r.applicant === item.applicant);
    if (!existing) {
      const fakeTarget = {
        id: item.postId,
        title: item.title,
        owner: item.applicant,
        business: item.business,
      };
      const room = makeRoom("협업", fakeTarget, nickname, currentBusinessName);
      setRooms((prev) => [room, ...prev]);
      setSelectedRoomId(room.id);
    }
  };

  // ── 신청 거절 ──
  const handleReject = (itemId) => {
    setReceivedApps((prev) =>
      prev.map((a) => a.id === itemId ? { ...a, status: "거절" } : a)
    );
  };

  // ── 채팅 로직 ──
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
    posts: "my-posts", comments: "my-comments",
    commented: "my-commented", liked: "my-liked",
  };
  const visibleRooms = rooms.filter((r) => chatFilter === "전체" || r.kind === chatFilter);
  const selectedRoom = rooms.find((r) => r.id === selectedRoomId) || visibleRooms[0];
  const myFreePosts = freePosts.filter((p) => p.author === nickname).concat(freePosts.slice(0, 1));
  const myTradePosts = ownedPostsWithFallback(tradePosts, nickname);
  const myCollabPosts = ownedPostsWithFallback(collabPosts, nickname);

  const headerProps = {
    businesses: headerBusinesses,
    currentBusinessName,
    navigate,
    nickname,
    onLogout: logout,
    selectBusiness,
    selectedBusinessId: effectiveSelectedBusinessId,
    setSidebarOpen,
    sidebarOpen,
  };
  const sidebarProps = {
    setSelectedMenu: changeTab, nickname,
    currentIndustry, currentDistrict,
    currentBusinessName, joinedAt: auth.member?.joinedAt || auth.member?.createdAt || mockOwner.joinedAt,
  };
  const appSidebarProps = {
    closeSidebarPreview,
    go: goApp,
    goLedger,
    openMenu,
    openSidebarPreview,
    setOpenMenu,
    sidebarHoverOpen,
    sidebarOpen,
  };
  const chatProps = {
    rooms, visibleRooms, selectedRoom, selectedRoomId,
    setSelectedRoomId, chatFilter, setChatFilter,
    leaveRoom, nickname, draft, setDraft, sendMessage,
    unreadCount: rooms.length,
  };

  const layoutProps = { headerProps, appSidebarProps, sidebarProps, chatProps };

  if (writeMode) {
    return (
      <PageLayout {...layoutProps} sidebarMenu={activeTab}>
        <CommunityWritePage
          mode={writeMode}
          nickname={nickname}
          currentBusinessName={currentBusinessName}
          currentDistrict={currentDistrict}
          memberId={currentOwnerId}
          onSubmit={addPost}
          onCancel={() => setWriteMode(null)}
        />
      </PageLayout>
    );
  }

  if (freeEditId) {
    const post = freePosts.find((p) => p.id === freeEditId);
    return (
      <PageLayout {...layoutProps} sidebarMenu="free">
        <FreeEditPage
          post={post}
          onSave={(id, form) => {
            setFreePosts((prev) => prev.map((p) => p.id === id ? { ...p, ...form } : p));
            setFreeEditId(null);
            setFreeDetailId(id);
          }}
          onCancel={() => {
            setFreeEditId(null);
            setFreeDetailId(freeEditId);
          }}
        />
      </PageLayout>
    );
  }

  if (freeDetailId) {
    const post = freePosts.find((p) => p.id === freeDetailId);
    return (
      <PageLayout {...layoutProps} sidebarMenu={activeTab === "applications" ? reverseActivityMap[myPostTab] ?? "applications" : activeTab}>
        <FreeDetailPage
          post={post}
          liked={likedIds.includes(freeDetailId)}
          likeCount={post ? currentLike(post) : 0}
          onLike={() => toggleLike(freeDetailId)}
          onBack={() => setFreeDetailId(null)}
          onEdit={() => {
            setFreeDetailId(null);
            setFreeEditId(freeDetailId);
          }}
        />
      </PageLayout>
    );
  }

  if (collabEditId) {
    const post = collabPosts.find((p) => p.id === collabEditId);
    return (
      <PageLayout {...layoutProps} sidebarMenu="collab">
        <CollaborationEditPage
          post={post}
          onSave={(id, changes) => {
            updateOwnedPost("collab", id, changes);
            setCollabEditId(null);
            // 수정 후 상세 페이지로 복귀
            setCollabDetailId(id);
          }}
          onCancel={() => {
            setCollabEditId(null);
            setCollabDetailId(collabEditId);
          }}
        />
      </PageLayout>
    );
  }

  if (collabDetailId) {
    const post = collabPosts.find((p) => p.id === collabDetailId);
    return (
      <PageLayout {...layoutProps} sidebarMenu="collab">
        <CollaborationDetailPage
          post={post}
          nickname={nickname}
          liked={likedIds.includes(collabDetailId)}
          likeCount={post ? currentLike(post) : 0}
          onLike={() => toggleLike(collabDetailId)}
          onBack={() => setCollabDetailId(null)}
          onInquiry={(message) => handleCollabApply(post, message)}
          onEdit={() => {           
            setCollabDetailId(null);
            setCollabEditId(post.id);
          }}
        />
      </PageLayout>
    );
  }

  if (tradeEditId) {
    const post = tradePosts.find((p) => p.id === tradeEditId);
    return (
      <PageLayout {...layoutProps} sidebarMenu="trade">
        <TradeEditPage
          post={post}
          onSave={(id, form) => {
            setTradePosts((prev) => prev.map((p) => p.id === id ? {
              ...p,
              title: form.title,
              item: form.product,
              quantity: form.quantity,
              price: form.price,
              place: form.region,
              status: form.status,
              description: form.content,
              image: form.images.length > 0 ? URL.createObjectURL(form.images[0]) : p.image,
            } : p));
            setTradeEditId(null);
            setTradeDetailId(id);
          }}
          onCancel={() => {
            setTradeEditId(null);
            setTradeDetailId(tradeEditId);
          }}
        />
      </PageLayout>
    );
  }

  if (tradeDetailId) {
    const post = tradePosts.find((p) => p.id === tradeDetailId);
    return (
      <PageLayout {...layoutProps} sidebarMenu="trade">
        <TradeDetailPage
          post={post}
          nickname={nickname}
          liked={likedIds.includes(tradeDetailId)}
          likeCount={post ? currentLike(post) : 0}
          onLike={() => toggleLike(tradeDetailId)}
          onBack={() => setTradeDetailId(null)}
          onInquiry={() => {/* 거래는 채팅 직접 연결 유지 시 여기서 처리 */}}
          onEdit={
            post?.owner === nickname || myTradePosts.some((p) => p.id === tradeDetailId)
              ? () => { setTradeDetailId(null); setTradeEditId(tradeDetailId); }
              : null
          }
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
      <AppSidebarShell sidebarProps={appSidebarProps} />
      <CommunityHeader {...headerProps} />
      <div className="community-center-wrap">
        <div className="community-banner">
          <img src="/community-banner.png" alt="RE:STORE 커뮤니티 배너" className="community-banner-img" />
        </div>
        <div className="community-layout">
          <CommunitySidebar {...sidebarProps} selectedMenu={activeTab} />
          <main className="community-main">

            {/* 공통 게시판 헤더 */}
            {!["applications", "messages", "received-applications", "sent-applications"].includes(activeTab) && (
              <div className="board-header">
                <h2 className="board-title">
                  {activeTab === "all" ? "전체글보기" : tabItems.find(([key]) => key === activeTab)?.[1]}
                </h2>
                <span className="board-post-count">{postCount}개의 글</span>
                <div className="community-search-bar">
                  <div className="community-search-filter">
                    <label className="community-check">
                      <input type="checkbox" checked={industryOnly} onChange={(e) => setIndustryOnly(e.target.checked)} />
                      같은 업종
                    </label>
                    <label className="community-check">
                      <input type="checkbox" checked={regionOnly} onChange={(e) => setRegionOnly(e.target.checked)} />
                      같은 지역
                    </label>
                  </div>
                  <form className="community-search-form" onSubmit={handleSearchSubmit}>
                    <input
                      type="text"
                      value={searchVal}
                      onChange={(e) => setSearchVal(e.target.value)}
                      placeholder="제목, 작성자, 업체명 검색"
                    />
                    <button type="submit">검색</button>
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
                openInquiryChat={() => {}}
                openWrite={() => requireUser(() => setWriteMode("trade"))}
                onOpenDetail={(id) => setTradeDetailId(id)}
              />
            )}

            {/* 협업 탭 */}
            {activeTab === "collab" && (
              <CollaborationBoardPage
                posts={filteredCollabPosts}
                nickname={nickname}
                openInquiryChat={() => {}}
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

            {/* 받은 신청 */}
            {activeTab === "received-applications" && (
              <CommunityApplicationPage
                mode="received"
                receivedList={receivedApps}
                sentList={sentApps}
                onAccept={handleAccept}
                onReject={handleReject}
              />
            )}

            {/* 보낸 신청 */}
            {activeTab === "sent-applications" && (
              <CommunityApplicationPage
                mode="sent"
                receivedList={receivedApps}
                sentList={sentApps}
                onAccept={handleAccept}
                onReject={handleReject}
              />
            )}

          </main>
        </div>
      </div>
      <FloatingChat {...chatProps} />
    </div>
  );
}
