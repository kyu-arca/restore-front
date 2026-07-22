import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router";
import { getAccessToken } from "../common/apiClient";
import { getAppPathForPage } from "../common/internalRoutes";
import { removeStorage } from "../common/storage";
import {
  readSidebarOpenPreference,
  writeSidebarOpenPreference,
} from "../common/sidebarPreference";
import "../styles/community/Community-board.css";
import "../styles/community/Community-chat.css";
import "../styles/community/Community-detail.css";
import "../styles/community/Community-layout.css";
import "../styles/community/Community-Search.css";
import "../styles/community/Community-write.css";
import "../styles/community/CommunityPage.css";
import "../styles/community/CommunityTheme.css";
import "../styles/community/CommunityTypography.css";
import useCurrentBusiness from "../user/business/useCurrentBusiness";
import { canUseNotificationApi } from "../user/notification/notificationApi";

import Pagination from "./common/Pagination";
import { tabItems } from "./communityUiData";
import { PAGE_SIZE, useBoardList } from "./hooks/useBoardList";
import { useCollabDetail } from "./hooks/useCollabDetail";
import { useFreeDetail } from "./hooks/useFreeDetail";
import { useMyActivity } from "./hooks/useMyActivity";
import { useTradeDetail } from "./hooks/useTradeDetail";

import {
  createCollaborationChatRoom,
  createTradeChatRoom,
} from "./chat/chatApi";
import {
  createCollaborationPost,
  deleteCollaborationPost,
  getCollaborationPosts,
  getMyCollaborationPosts,
  toCollabListItem,
  toggleCollaborationPostLike,
} from "./collab/collaborationApi";
import {
  applyCollaboration,
  cancelCollaborationApplication,
  decideCollaborationApplication,
} from "./collab/collaborationParticipantApi";
import {
  createFreePost,
  deleteFreePost,
  getFreePosts,
  getMyFreePosts,
  toFreeListItem,
  toggleFreePostLike,
  updateFreePost as updateFreePostApi,
} from "./free/freeApi";
import { useCollabApplications } from "./hooks/useCollabApplications";
import {
  createTradePost,
  deleteTradePost,
  getMyTradePosts,
  getTradePosts,
  toTradeListItem,
  toggleTradePostLike,
} from "./trade/tradeApi";

import FloatingChat from "./chat/FloatingChatPage";
import CommunityHeader from "./common/CommunityHeader";
import CommunitySidebar from "./common/CommunitySidebar";
import CommunityApplicationPage from "./posts/CommunityApplicationPage";
import CommunityMyPostsPage from "./posts/CommunityMyPostsPage";
import CommunityWritePage from "./write/CommunityWritePage";

import CollaborationBoardPage from "./collab/CollaborationBoardPage";
import FreeBoardPage from "./free/FreeBoardPage";
import TradeBoardPage from "./trade/TradeBoardPage";

import CollaborationDetailPage from "./collab/CollaborationDetailPage";
import FreeDetailPage from "./free/FreeDetailPage";
import TradeDetailPage from "./trade/TradeDetailPage";

import CollaborationEditPage from "./collab/CollaborationEditPage";
import FreeEditPage from "./free/FreeEditPage";
import TradeEditPage from "./trade/TradeEditPage";

// "전체글보기"는 통합 조회 API가 없어서, 각 게시판에서 넉넉히 가져와 합친 뒤
// 프론트에서 정렬·페이징합니다. 게시글이 아주 많아지면 백엔드에 통합 엔드포인트를
// 만드는 걸 권장합니다.
const ALL_TAB_FETCH_SIZE = 50;


const COMMUNITY_BOARD_TABS = new Set(["all", "free", "trade", "collab"]);
const COMMUNITY_ACTIVITY_ROUTES = {
  "my-posts": "posts",
  "my-comments": "comments",
  "my-commented": "commented",
  "my-liked": "liked",
};

function normalizeCommunityPostId(value) {
  const numeric = Number(value);
  return Number.isFinite(numeric) && numeric > 0 ? numeric : null;
}

function getCommunityRouteState(pathname = "", legacySearchParams = null) {
  const parts = String(pathname)
    .replace(/^\/community\/?/, "")
    .split("/")
    .filter(Boolean);
  const [first = "", second = "", third = ""] = parts;

  if (first === "write") {
    const mode = ["free", "trade", "collab"].includes(second)
      ? second
      : "free";
    return {
      activeTab: mode,
      myPostTab: "posts",
      writeMode: mode,
      detailBoard: null,
      detailId: null,
      editBoard: null,
      editId: null,
    };
  }

  if (first === "posts") {
    const activityTab = ["comments", "commented", "liked"].includes(second)
      ? second
      : "posts";
    return {
      activeTab: "applications",
      myPostTab: activityTab,
      writeMode: null,
      detailBoard: null,
      detailId: null,
      editBoard: null,
      editId: null,
    };
  }

  if (COMMUNITY_ACTIVITY_ROUTES[first]) {
    return {
      activeTab: "applications",
      myPostTab: COMMUNITY_ACTIVITY_ROUTES[first],
      writeMode: null,
      detailBoard: null,
      detailId: null,
      editBoard: null,
      editId: null,
    };
  }

  if (first === "received-applications" || first === "sent-applications") {
    return {
      activeTab: first,
      myPostTab: "posts",
      writeMode: null,
      detailBoard: null,
      detailId: null,
      editBoard: null,
      editId: null,
    };
  }

  if (first === "messages") {
    return {
      activeTab: "messages",
      myPostTab: "posts",
      writeMode: null,
      detailBoard: null,
      detailId: null,
      editBoard: null,
      editId: null,
    };
  }

  if (COMMUNITY_BOARD_TABS.has(first)) {
    const postId = first === "all" ? null : normalizeCommunityPostId(second);
    const isEdit = Boolean(postId && third === "edit");
    return {
      activeTab: first,
      myPostTab: "posts",
      writeMode: null,
      detailBoard: postId && !isEdit ? first : null,
      detailId: postId && !isEdit ? postId : null,
      editBoard: postId && isEdit ? first : null,
      editId: postId && isEdit ? postId : null,
    };
  }

  const legacyTab = legacySearchParams?.get?.("tab");
  const legacyPostId = normalizeCommunityPostId(
    legacySearchParams?.get?.("postId"),
  );
  const safeLegacyTab = ["free", "trade", "collab"].includes(legacyTab)
    ? legacyTab
    : "free";

  return {
    activeTab: safeLegacyTab,
    myPostTab: "posts",
    writeMode: null,
    detailBoard: legacyPostId ? safeLegacyTab : null,
    detailId: legacyPostId,
    editBoard: null,
    editId: null,
  };
}

function getCommunityMenuPath(menu = "free") {
  if (COMMUNITY_ACTIVITY_ROUTES[menu]) return `/community/${menu}`;
  if (menu === "applications") return "/community/my-posts";
  if (menu === "received-applications" || menu === "sent-applications") {
    return `/community/${menu}`;
  }
  if (menu === "messages") return "/community/messages";
  if (COMMUNITY_BOARD_TABS.has(menu)) return `/community/${menu}`;
  return "/community/free";
}

function getCommunityPostPath(board, postId, { edit = false } = {}) {
  const safeBoard = ["free", "trade", "collab"].includes(board)
    ? board
    : "free";
  const suffix = edit ? "/edit" : "";
  return `/community/${safeBoard}/${postId}${suffix}`;
}

function getCommunityWritePath(mode = "free") {
  const safeMode = ["free", "trade", "collab"].includes(mode)
    ? mode
    : "free";
  return `/community/write/${safeMode}`;
}

function AppSidebarShell({ sidebarProps }) {
  return (
    <div
      className={`restore-app community-app-sidebar-shell ${sidebarProps.sidebarOpen ? "sidebar-overlay-open" : ""} ${!sidebarProps.sidebarOpen && sidebarProps.sidebarHoverOpen ? "sidebar-hover-open" : ""}`.trim()}
    >
      {!sidebarProps.sidebarOpen && (
        <div
          className="sidebar-hover-strip"
          aria-hidden="true"
          onMouseEnter={sidebarProps.openSidebarPreview}
          onMouseLeave={sidebarProps.closeSidebarPreview}
        />
      )}
      <CommunitySidebar
        selectedMenu={sidebarProps.communitySelectedMenu}
        setSelectedMenu={sidebarProps.onSelectCommunityMenu}
        openMenu={sidebarProps.openMenu}
        setOpenMenu={sidebarProps.setOpenMenu}
        sidebarOpen={sidebarProps.sidebarOpen}
        onSidebarHoverEnter={sidebarProps.openSidebarPreview}
        onSidebarHoverLeave={sidebarProps.closeSidebarPreview}
        nickname={sidebarProps.nickname}
        currentIndustry={sidebarProps.currentIndustry}
        currentDistrict={sidebarProps.currentDistrict}
        currentBusinessName={sidebarProps.currentBusinessName}
        joinedAt={sidebarProps.joinedAt}
        profileImageUrl={sidebarProps.profileImageUrl}
      />
    </div>
  );
}

const BUSINESS_CATEGORY_LABEL = {
  CAFE: "카페",
  BAKERY: "제과·베이커리",
  KOREAN_RESTAURANT: "한식당",
  SNACK_FAST_FOOD: "분식·패스트푸드",
  CHICKEN: "치킨",
  CONVENIENCE_STORE: "편의점",
  SUPERMARKET: "슈퍼마켓",
  FASHION_STORE: "패션·의류",
  FLOWER_SHOP: "꽃집",
  COSMETICS_STORE: "화장품",
  BEAUTY_SALON: "미용실",
  SKIN_CARE_SHOP: "피부관리",
  NAIL_SHOP: "네일샵",
  MASSAGE_SHOP: "마사지",
  LAUNDRY: "세탁소",
  ACADEMY: "학원",
  LANGUAGE_ACADEMY: "어학원",
  MUSIC_ACADEMY: "음악학원",
  ART_ACADEMY: "미술학원",
  COMPUTER_ACADEMY: "컴퓨터학원",
  FITNESS_CENTER: "헬스장",
  YOGA_PILATES: "요가·필라테스",
  MARTIAL_ARTS: "무술·격투기",
  GOLF_PRACTICE: "골프연습장",
  BODY_CARE: "바디케어",
};

function getBusinessIndustry(business) {
  const category = business?.category;
  return (
    BUSINESS_CATEGORY_LABEL[category] ||
    category ||
    business?.industryMinor ||
    business?.businessCategory ||
    ""
  );
}

function getAddressParts(address = "") {
  return String(address)
    .split(/\s+/)
    .map((part) => part.trim())
    .filter(Boolean);
}

function getBusinessDistrict(business) {
  const parts = getAddressParts(business?.address);
  return (
    parts.find((part) => /[가-힣A-Za-z0-9]+(구|군)$/.test(part)) ||
    parts.find(
      (part) =>
        /[가-힣A-Za-z0-9]+시$/.test(part) && !/(특별시|광역시)$/.test(part),
    ) ||
    ""
  );
}

function PageLayout({
  headerProps,
  appSidebarProps,
  chatProps,
  isSidebarOpen,
  children,
}) {
  return (
    <div
      className={`community-page community-flow-page v80 ${
        isSidebarOpen ? "community-sidebar-open" : ""
      }`.trim()}
    >
      <AppSidebarShell sidebarProps={appSidebarProps} />
      <CommunityHeader {...headerProps} />
      <div className="community-center-wrap">
        <div className="community-layout">
          <main className="community-main">{children}</main>
        </div>
      </div>
      <FloatingChat {...chatProps} />
    </div>
  );
}

export default function CommunityHomePage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialRouteState = getCommunityRouteState(
    location.pathname,
    searchParams,
  );
  // ── 현재 사용자 ──
  const {
    auth,
    businesses,
    currentBusiness,
    isRealUser,
    selectBusiness,
    selectedBusinessId: effectiveSelectedBusinessId,
  } = useCurrentBusiness();
  const loggedIn = auth.isAuthenticated;
  const nickname = auth.member?.nickname || "사용자";
  const currentOwnerId = auth.member?.memberId || auth.member?.id || null;
  const currentBusinessName = currentBusiness?.name || "등록된 사업장 없음";
  const currentDistrict = getBusinessDistrict(currentBusiness) || "지역 미등록";
  const [sidebarOpen, setSidebarOpen] = useState(readSidebarOpenPreference);
  const [sidebarHoverOpen, setSidebarHoverOpen] = useState(false);
  const sidebarHoverCloseTimer = useRef(null);
  const [openMenu, setOpenMenu] = useState({
    communityBoard: true,
    communityActivity: false,
    communityApplications: false,
  });
  useEffect(() => {
    writeSidebarOpenPreference(sidebarOpen);
  }, [sidebarOpen]);

  useEffect(() => {
    return () => {
      if (sidebarHoverCloseTimer.current)
        window.clearTimeout(sidebarHoverCloseTimer.current);
    };
  }, []);
  const currentIndustry = getBusinessIndustry(currentBusiness) || "업종 미등록";
  const hasBusinessContext = Boolean(effectiveSelectedBusinessId);
  const canBrowsePosts = hasBusinessContext || auth.hasRole("admin");

  // ── 탭 & 검색 상태 ──
  const [activeTab, setActiveTab] = useState(initialRouteState.activeTab);
  const [myPostTab, setMyPostTab] = useState(initialRouteState.myPostTab);

  const [searchVal, setSearchVal] = useState("");
  const [keyword, setKeyword] = useState("");
  const [industryFilterDraft, setIndustryFilterDraft] = useState(false);
  const [regionFilterDraft, setRegionFilterDraft] = useState(false);
  const [industryOnly, setIndustryOnly] = useState(false);
  const [regionOnly, setRegionOnly] = useState(false);

  const commonSearchParams = {
    businessId: hasBusinessContext ? effectiveSelectedBusinessId : undefined,
    keyword: keyword || undefined,
    industry:
      hasBusinessContext && industryOnly ? currentIndustry : undefined,
    region: hasBusinessContext && regionOnly ? currentDistrict : undefined,
    sameBusiness:
      hasBusinessContext && industryOnly ? true : undefined,
    sameRegion: hasBusinessContext && regionOnly ? true : undefined,
  };

  // 글 등록/수정/삭제 후 해당 게시판 목록을 다시 불러오기 위한 트리거
  const [freeRefreshKey, setFreeRefreshKey] = useState(0);
  const [tradeRefreshKey, setTradeRefreshKey] = useState(0);
  const [collabRefreshKey, setCollabRefreshKey] = useState(0);
  // "내 활동"(작성 댓글/댓글단 글/좋아요한 글) 즉시 반영용 트리거
  const [activityRefreshKey, setActivityRefreshKey] = useState(0);

  // ── 게시판 목록 (페이징 포함) ──
  const free = useBoardList({
    enabled: activeTab === "free" && canBrowsePosts,
    fetchFn: getFreePosts,
    mapFn: toFreeListItem,
    searchParams: commonSearchParams,
    refreshKey: freeRefreshKey,
  });
  const trade = useBoardList({
    enabled: activeTab === "trade" && canBrowsePosts,
    fetchFn: getTradePosts,
    mapFn: toTradeListItem,
    searchParams: commonSearchParams,
    refreshKey: tradeRefreshKey,
  });
  const collab = useBoardList({
    enabled: activeTab === "collab" && canBrowsePosts,
    fetchFn: getCollaborationPosts,
    mapFn: toCollabListItem,
    searchParams: commonSearchParams,
    refreshKey: collabRefreshKey,
  });

  // ── "내 활동 > 작성글" 서브탭 (자유/거래/협업 각각 전용 "내 글" 조회 + 페이징) ──
  const [myPostsSubTab, setMyPostsSubTab] = useState("free");

  const myFreeList = useBoardList({
    enabled: activeTab === "applications" && myPostsSubTab === "free",
    fetchFn: (params) =>
      getMyFreePosts({
        page: params.page,
        size: params.size,
        sort: params.sort,
      }),
    mapFn: toFreeListItem,
    searchParams: {},
    refreshKey: freeRefreshKey,
  });
  const myTradeList = useBoardList({
    enabled: activeTab === "applications" && myPostsSubTab === "trade",
    fetchFn: (params) =>
      getMyTradePosts({
        page: params.page,
        size: params.size,
        sort: params.sort,
      }),
    mapFn: toTradeListItem,
    searchParams: {},
    refreshKey: tradeRefreshKey,
  });
  const myCollabList = useBoardList({
    enabled: activeTab === "applications" && myPostsSubTab === "collab",
    fetchFn: (params) =>
      getMyCollaborationPosts({
        page: params.page,
        size: params.size,
        sort: params.sort,
      }),
    mapFn: toCollabListItem,
    searchParams: {},
    refreshKey: collabRefreshKey,
  });

  // ── "내 활동 > 작성댓글/댓글단글/좋아요한글" ──
  const { myComments, myCommentedPosts, myLikedPosts } = useMyActivity(
    myPostTab,
    activityRefreshKey,
  );

  // "전체글보기" 탭에서만 쓰는, 세 게시판을 합쳐 정렬한 원본 배열
  const [allMergedPosts, setAllMergedPosts] = useState([]);
  const [allPage, setAllPage] = useState(0);

  // ── 신청 내역 상태 ──
  const [applicationsRefreshKey, setApplicationsRefreshKey] = useState(0);
  const { sentApps, receivedApps } = useCollabApplications(
    activeTab,
    applicationsRefreshKey,
    effectiveSelectedBusinessId,
  );

  // ── 화면 모드 ──
  const [freeDetailId, setFreeDetailId] = useState(
    initialRouteState.detailBoard === "free"
      ? initialRouteState.detailId
      : null,
  );
  const [collabDetailId, setCollabDetailId] = useState(
    initialRouteState.detailBoard === "collab"
      ? initialRouteState.detailId
      : null,
  );
  const [tradeDetailId, setTradeDetailId] = useState(
    initialRouteState.detailBoard === "trade"
      ? initialRouteState.detailId
      : null,
  );
  const [freeEditId, setFreeEditId] = useState(
    initialRouteState.editBoard === "free" ? initialRouteState.editId : null,
  );
  const [collabEditId, setCollabEditId] = useState(
    initialRouteState.editBoard === "collab"
      ? initialRouteState.editId
      : null,
  );
  const [tradeEditId, setTradeEditId] = useState(
    initialRouteState.editBoard === "trade" ? initialRouteState.editId : null,
  );
  const [writeMode, setWriteMode] = useState(initialRouteState.writeMode);

  useEffect(() => {
    const next = getCommunityRouteState(
      location.pathname,
      new URLSearchParams(location.search),
    );

    setActiveTab(next.activeTab);
    setMyPostTab(next.myPostTab);
    setWriteMode(next.writeMode);
    setFreeDetailId(
      next.detailBoard === "free" ? next.detailId : null,
    );
    setCollabDetailId(
      next.detailBoard === "collab" ? next.detailId : null,
    );
    setTradeDetailId(
      next.detailBoard === "trade" ? next.detailId : null,
    );
    setFreeEditId(next.editBoard === "free" ? next.editId : null);
    setCollabEditId(next.editBoard === "collab" ? next.editId : null);
    setTradeEditId(next.editBoard === "trade" ? next.editId : null);
  }, [location.pathname, location.search]);

  // ── 상세 조회 ({id, data} 파생 패턴 훅들) ──
  const activeTradeId = tradeDetailId ?? tradeEditId;
  const {
    data: tradeDetail,
    loading: tradeDetailLoading,
    patchData: patchTradeDetail,
  } = useTradeDetail(activeTradeId, tradeRefreshKey);

  const activeCollabId = collabDetailId ?? collabEditId;
  const {
    data: collabDetail,
    loading: collabDetailLoading,
    patchData: patchCollabDetail,
  } = useCollabDetail(activeCollabId, collabRefreshKey);

  const activeFreeId = freeDetailId ?? freeEditId;
  const { data: freeDetail, loading: freeDetailLoading } = useFreeDetail(
    activeFreeId,
    freeRefreshKey,
  );

  const [tradeLikeSubmitting, setTradeLikeSubmitting] = useState(false);
  const [collabLikeSubmitting, setCollabLikeSubmitting] = useState(false);
  const [freeLikeSubmitting, setFreeLikeSubmitting] = useState(false);

  // ── "내 활동"에서 왔을 때 사이드바 하이라이트 유지용 ──
  const reverseActivityMap = {
    posts: "my-posts",
    comments: "my-comments",
    commented: "my-commented",
    liked: "my-liked",
  };
  const getSidebarMenu = (boardTab) => {
    if (activeTab === "all") return "all";
    if (activeTab === "applications")
      return reverseActivityMap[myPostTab] ?? "applications";
    return boardTab;
  };

  const openBoardDetail = (board, postId) => {
    navigate(getCommunityPostPath(board, postId));
  };

  const openBoardEdit = (board, postId) => {
    navigate(getCommunityPostPath(board, postId, { edit: true }));
  };

  const returnToBoard = (board, options) => {
    navigate(getCommunityMenuPath(board), options);
  };

  const openWritePage = (mode) => {
    navigate(getCommunityWritePath(mode));
  };

  // ── "내 활동"에서 게시판별로 알맞은 상세로 이동 ──
  const openActivityPost = (post) => {
    if (!post) return;
    const board = ["trade", "collab"].includes(post.boardType)
      ? post.boardType
      : "free";
    openBoardDetail(board, post.id);
  };

  // ── 좋아요 (게시판 목록 컬럼 표시용 로컬 프리뷰) ──
  const [likedIds, setLikedIds] = useState([]);
  const toggleLike = (id) =>
    setLikedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id],
    );
  const currentLike = (post) =>
    (post?.likes ?? post?.likeCount ?? 0) +
    (post && likedIds.includes(post.id) ? 1 : 0);

  // ── 채팅 (실제 서버 연동 — FloatingChat 내부에서 useChatRooms/useChatSocket 사용) ──
  // 특정 방을 자동으로 열고 싶을 때(신청 수락, 문의하기) 이 값을 세팅합니다.
  const [openChatRoomId, setOpenChatRoomId] = useState(null);

  const goApp = (page) => {
    navigate(getAppPathForPage(page));
    setSidebarOpen(false);
    setSidebarHoverOpen(false);
  };

  const goLedger = (page) => {
    goApp(page);
  };

  const logout = () => {
    auth.logout().finally(() => navigate("/"));
  };

  const openSidebarPreview = () => {
    if (sidebarOpen) return;
    if (sidebarHoverCloseTimer.current)
      window.clearTimeout(sidebarHoverCloseTimer.current);
    setSidebarHoverOpen(true);
  };

  const closeSidebarPreview = () => {
    if (sidebarOpen) return;
    if (sidebarHoverCloseTimer.current)
      window.clearTimeout(sidebarHoverCloseTimer.current);
    sidebarHoverCloseTimer.current = window.setTimeout(
      () => setSidebarHoverOpen(false),
      140,
    );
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
    setFreeEditId(null);
    setCollabEditId(null);
    setTradeEditId(null);
    setSearchVal("");
    setKeyword("");
    setWriteMode(null);
    free.setPage(0);
    trade.setPage(0);
    collab.setPage(0);
    setAllPage(0);

    const activityMap = {
      "my-posts": "posts",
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

    navigate(getCommunityMenuPath(tab));
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setKeyword(searchVal.trim());
    setIndustryOnly(industryFilterDraft);
    setRegionOnly(regionFilterDraft);
    setAllPage(0);
    // free/trade/collab 페이지는 useBoardList 내부에서 검색어 변경 시 자동으로 0으로 리셋됩니다.
  };

  // ── 거래글 좋아요 ──
  const handleTradeLike = async (id) => {
    if (tradeLikeSubmitting) return;
    setTradeLikeSubmitting(true);
    try {
      const liked = await toggleTradePostLike(id);
      patchTradeDetail((prevData) => ({
        isLiked: liked,
        likeCount: (prevData?.likeCount ?? 0) + (liked ? 1 : -1),
      }));
      setActivityRefreshKey((k) => k + 1);
    } catch (error) {
      console.error("좋아요 처리 실패", error);
    } finally {
      setTradeLikeSubmitting(false);
    }
  };

  // ── 협업글 좋아요 ──
  const handleCollabLike = async (id) => {
    if (collabLikeSubmitting) return;
    setCollabLikeSubmitting(true);
    try {
      const liked = await toggleCollaborationPostLike(id);
      patchCollabDetail((prevData) => ({
        isLiked: liked,
        likeCount: (prevData?.likeCount ?? 0) + (liked ? 1 : -1),
      }));
      setActivityRefreshKey((k) => k + 1);
    } catch (error) {
      console.error("좋아요 처리 실패", error);
    } finally {
      setCollabLikeSubmitting(false);
    }
  };

  // ── 자유글 좋아요 ──
  const handleFreeLike = async (id) => {
    if (freeLikeSubmitting) return;
    setFreeLikeSubmitting(true);
    try {
      await toggleFreePostLike(id);
      setFreeRefreshKey((k) => k + 1);
      setActivityRefreshKey((k) => k + 1);
    } catch (error) {
      console.error("좋아요 처리 실패", error);
    } finally {
      setFreeLikeSubmitting(false);
    }
  };

  // ── 전체글보기 목록 조회 (세 게시판을 넉넉히 가져와 합치고 정렬) ──
  useEffect(() => {
    if (activeTab !== "all" || !canBrowsePosts) return;
    let cancelled = false;

    Promise.all([
      getFreePosts({
        ...commonSearchParams,
        page: 0,
        size: ALL_TAB_FETCH_SIZE,
        sort: "createdAt,desc",
      }).then((data) =>
        data.content.map((item) => ({
          ...toFreeListItem(item),
          boardType: "free",
          boardLabel: "자유",
        })),
      ),
      getTradePosts({
        ...commonSearchParams,
        page: 0,
        size: ALL_TAB_FETCH_SIZE,
        sort: "createdAt,desc",
      }).then((data) =>
        data.content.map((item) => ({
          ...toTradeListItem(item),
          boardType: "trade",
          boardLabel: "거래",
          author: item.authorNickname,
        })),
      ),
      getCollaborationPosts({
        ...commonSearchParams,
        page: 0,
        size: ALL_TAB_FETCH_SIZE,
        sort: "createdAt,desc",
      }).then((data) =>
        data.content.map((item) => ({
          ...toCollabListItem(item),
          boardType: "collab",
          boardLabel: "협업",
          author: item.authorNickname,
        })),
      ),
    ])
      .then(([freeItems, tradeItems, collabItems]) => {
        if (cancelled) return;
        const merged = [...freeItems, ...tradeItems, ...collabItems].sort(
          (a, b) =>
            a.createdAt < b.createdAt ? 1 : a.createdAt > b.createdAt ? -1 : 0,
        );
        setAllMergedPosts(merged);
      })
      .catch((error) => console.error("전체글보기 목록 조회 실패", error));

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    activeTab,
    canBrowsePosts,
    keyword,
    industryOnly,
    regionOnly,
    effectiveSelectedBusinessId,
    currentIndustry,
    currentDistrict,
    freeRefreshKey,
    tradeRefreshKey,
    collabRefreshKey,
  ]);

  const allTotalPages = Math.ceil(allMergedPosts.length / PAGE_SIZE);
  const allPosts = allMergedPosts.slice(
    allPage * PAGE_SIZE,
    allPage * PAGE_SIZE + PAGE_SIZE,
  );

  // ── 협업 신청 ──
  const handleCollabApply = async (post, message) => {
    try {
      await applyCollaboration(
        post.collaborationId,
        message,
        effectiveSelectedBusinessId,
      );
      setCollabRefreshKey((k) => k + 1);
      alert("협업 신청이 완료되었습니다.");
    } catch (error) {
      console.error("협업 신청 실패", error);
      alert(error?.message ?? "이미 신청했거나 신청할 수 없는 상태입니다.");
    }
  };

  // ── 신청 수락 → 실제 채팅방 생성 후 자동으로 열기 ──
  const handleAccept = async (item) => {
    try {
      await decideCollaborationApplication(item.id, "APPROVED");
      setApplicationsRefreshKey((k) => k + 1);

      const roomId = await createCollaborationChatRoom(item.id);
      setOpenChatRoomId(roomId);
    } catch (error) {
      console.error("신청 승인 실패", error);
      alert(error?.message ?? "승인 처리에 실패했습니다.");
    }
  };

  // ── 신청 거절 ──
  const handleReject = async (applicationId) => {
    try {
      await decideCollaborationApplication(applicationId, "REJECTED");
      setApplicationsRefreshKey((k) => k + 1);
    } catch (error) {
      console.error("신청 거절 실패", error);
      alert(error?.message ?? "거절 처리에 실패했습니다.");
    }
  };

  // ── 신청 취소 ──
  const handleCancelApplication = async (applicationId) => {
    if (!window.confirm("신청을 취소하시겠습니까?")) return;
    try {
      await cancelCollaborationApplication(applicationId);
      setApplicationsRefreshKey((k) => k + 1);
    } catch (error) {
      console.error("신청 취소 실패", error);
      alert(error?.message ?? "취소 처리에 실패했습니다.");
    }
  };

  // ── 거래글 문의하기 → 실제 채팅방 생성 후 자동으로 열기 ──
  const handleTradeInquiry = async () => {
    if (!tradeDetail) return;
    try {
      const roomId = await createTradeChatRoom(
        tradeDetail.tradePostId,
        effectiveSelectedBusinessId,
      );
      setOpenChatRoomId(roomId);
    } catch (error) {
      console.error("채팅방 생성 실패", error);
      alert(error?.message ?? "채팅방을 열 수 없습니다.");
    }
  };

  // ── 글 등록 ──
  // 등록 후에는 로컬에 mock 데이터를 직접 밀어넣지 않고,
  // 해당 게시판의 첫 페이지를 다시 조회해서 서버 값을 그대로 반영합니다.
  const addPost = async (form) => {
    try {
      let completedBoard = null;
      switch (form.category) {
        case "free": {
          await createFreePost(
            {
              ...form,
              freeType: form.type,
            },
            currentOwnerId,
            effectiveSelectedBusinessId,
            currentIndustry,
            form.fileIds || [],
          );

          free.setPage(0);
          setFreeRefreshKey((k) => k + 1);
          setActiveTab("free");
          completedBoard = "free";
          break;
        }

        case "collab": {
          await createCollaborationPost(form, effectiveSelectedBusinessId);

          collab.setPage(0);
          setCollabRefreshKey((k) => k + 1);
          setActiveTab("collab");
          completedBoard = "collab";
          break;
        }

        case "trade": {
          await createTradePost(
            form,
            form.type,
            currentOwnerId,
            effectiveSelectedBusinessId,
          );

          trade.setPage(0);
          setTradeRefreshKey((k) => k + 1);
          setActiveTab("trade");
          completedBoard = "trade";
          break;
        }

        default:
          alert("게시판을 선택해주세요.");
          return;
      }

      setWriteMode(null);
      if (completedBoard) {
        returnToBoard(completedBoard, { replace: true });
      }
    } catch (error) {
      console.error(error);
      alert("게시글 등록에 실패했습니다.");
    }
  };

  // ── 삭제 ──
  const handleDelete = async (id) => {
    if (!window.confirm("정말 삭제하시겠습니까?")) return;

    try {
      await deleteFreePost(id, currentOwnerId);
      setFreeDetailId(null);
      setFreeRefreshKey((k) => k + 1);
      returnToBoard("free", { replace: true });

      alert("게시글이 삭제되었습니다.");
    } catch (error) {
      console.error("게시글 삭제 실패", error);
      alert(
        "본인이 작성한 글이 아니거나 서버 오류로 삭제할 수 없습니다. 다시 시도해주세요",
      );
    }
  };

  const handleDeleteTrade = async (id) => {
    if (!window.confirm("정말 삭제하시겠습니까?")) return;

    try {
      await deleteTradePost(id, currentOwnerId);
      setTradeDetailId(null);
      setTradeRefreshKey((k) => k + 1);
      returnToBoard("trade", { replace: true });

      alert("게시글이 삭제되었습니다.");
    } catch (error) {
      console.error("거래글 삭제 실패", error);
      alert(
        "본인이 작성한 글이 아니거나 서버 오류로 삭제할 수 없습니다. 다시 시도해주세요",
      );
    }
  };

  const handleDeleteCollab = async (id) => {
    if (!window.confirm("정말 삭제하시겠습니까?")) return;

    try {
      await deleteCollaborationPost(id);
      setCollabDetailId(null);
      setCollabRefreshKey((k) => k + 1);
      returnToBoard("collab", { replace: true });

      alert("게시글이 삭제되었습니다.");
    } catch (error) {
      console.error("협업글 삭제 실패", error);
      alert(
        "본인이 작성한 글이 아니거나 서버 오류로 삭제할 수 없습니다. 다시 시도해주세요",
      );
    }
  };

  // ── 파생값 ──
  const myFreePosts = myFreeList.posts;
  const myTradePosts = myTradeList.posts;
  const myCollabPosts = myCollabList.posts;

  const headerProps = {
    businesses,
    currentBusinessName,
    isAdmin: auth.hasRole("admin"),
    navigate,
    nickname,
    notificationApiEnabled: loggedIn && isRealUser && canUseNotificationApi(),
    onLogout: logout,
    profileImageUrl: auth.member?.profileImageUrl || null,
    selectBusiness,
    selectedBusinessId: effectiveSelectedBusinessId,
    setSidebarOpen,
    sidebarOpen,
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
    communitySelectedMenu:
      activeTab === "applications"
        ? `my-${myPostTab}` // "posts" → "my-posts"
        : activeTab,
    onSelectCommunityMenu: changeTab,
    nickname,
    currentIndustry,
    currentDistrict,
    currentBusinessName,
    joinedAt: auth.member?.joinedAt || auth.member?.createdAt || "",
    profileImageUrl: auth.member?.profileImageUrl || null,
  };

  // ── 신고 ──
  // FloatingChat은 이제 서버 데이터를 직접 관리합니다. 특정 방을 열어야 할 때만 openRoomId를 넘겨줍니다.
  const chatProps = {
    accessToken: getAccessToken(), // TODO: 실제 토큰 저장 위치 확인 후 필요시 수정
    nickname,
    openRoomId: openChatRoomId,
  };

  const layoutProps = {
    headerProps,
    appSidebarProps,
    chatProps,
    isSidebarOpen: sidebarOpen,
  };

  if (writeMode) {
    return (
      <PageLayout
        {...layoutProps}
        appSidebarProps={{
          ...appSidebarProps,
          communitySelectedMenu: activeTab,
        }}
      >
        <CommunityWritePage
          mode={writeMode}
          nickname={nickname}
          currentBusinessName={currentBusinessName}
          currentDistrict={currentDistrict}
          memberId={currentOwnerId}
          onSubmit={addPost}
          onCancel={() => returnToBoard(writeMode || activeTab, { replace: true })}
        />
      </PageLayout>
    );
  }

  if (freeEditId) {
    return (
      <PageLayout
        {...layoutProps}
        appSidebarProps={{
          ...appSidebarProps,
          communitySelectedMenu: getSidebarMenu("free"),
        }}
      >
        {freeDetailLoading || !freeDetail ? (
          <div className="community-loading">불러오는 중...</div>
        ) : (
          <FreeEditPage
            post={freeDetail}
            memberId={currentOwnerId}
            onSave={async (id, form) => {
              try {
                await updateFreePostApi(id, form, currentIndustry);
                setFreeEditId(null);
                setFreeDetailId(id);
                setFreeRefreshKey((k) => k + 1);
                navigate(getCommunityPostPath("free", id), { replace: true });

                alert("게시글이 수정되었습니다.");
              } catch (error) {
                console.error("게시글 수정 실패", error);
                alert(
                  "본인이 작성한 글이 아니거나 서버 오류로 수정할 수 없습니다. 다시 시도해주세요",
                );
              }
            }}
            onCancel={() => {
              setFreeEditId(null);
              setFreeDetailId(freeEditId);
              navigate(getCommunityPostPath("free", freeEditId), { replace: true });
            }}
          />
        )}
      </PageLayout>
    );
  }

  if (freeDetailId) {
    return (
      <PageLayout
        {...layoutProps}
        appSidebarProps={{
          ...appSidebarProps,
          communitySelectedMenu: getSidebarMenu("free"),
        }}
      >
        {freeDetailLoading || !freeDetail ? (
          <div className="community-loading">불러오는 중...</div>
        ) : (
          <FreeDetailPage
            post={freeDetail}
            liked={freeDetail.isLiked}
            likeCount={freeDetail.likeCount}
            onLike={() => handleFreeLike(freeDetailId)}
            businessId={effectiveSelectedBusinessId}
            onActivityChange={() => setActivityRefreshKey((k) => k + 1)}
            onBack={() => {
              setFreeDetailId(null);
              setFreeRefreshKey((k) => k + 1);
              returnToBoard("free", { replace: true });
            }}
            onEdit={
              freeDetail.isOwner
                ? () => {
                    setFreeDetailId(null);
                    setFreeEditId(freeDetailId);
                    openBoardEdit("free", freeDetailId);
                  }
                : null
            }
            onDelete={
              freeDetail.isOwner ? () => handleDelete(freeDetailId) : null
            }
          />
        )}
      </PageLayout>
    );
  }

  if (collabEditId) {
    return (
      <PageLayout
        {...layoutProps}
        appSidebarProps={{
          ...appSidebarProps,
          communitySelectedMenu: getSidebarMenu("collab"),
        }}
      >
        {collabDetailLoading || !collabDetail ? (
          <div className="community-loading">불러오는 중...</div>
        ) : (
          <CollaborationEditPage
            post={collabDetail}
            onSave={(id) => {
              setCollabEditId(null);
              setCollabDetailId(id);
              setCollabRefreshKey((k) => k + 1);
              navigate(getCommunityPostPath("collab", id), { replace: true });
            }}
            onCancel={() => {
              setCollabEditId(null);
              setCollabDetailId(collabEditId);
              navigate(getCommunityPostPath("collab", collabEditId), { replace: true });
            }}
          />
        )}
      </PageLayout>
    );
  }

  if (collabDetailId) {
    return (
      <PageLayout
        {...layoutProps}
        appSidebarProps={{
          ...appSidebarProps,
          communitySelectedMenu: getSidebarMenu("collab"),
        }}
      >
        {collabDetailLoading || !collabDetail ? (
          <div className="community-loading">불러오는 중...</div>
        ) : (
          <CollaborationDetailPage
            post={collabDetail}
            nickname={nickname}
            liked={collabDetail.isLiked}
            likeCount={collabDetail.likeCount}
            onLike={() => handleCollabLike(collabDetailId)}
            onBack={() => {
              setCollabDetailId(null);
              setCollabRefreshKey((k) => k + 1);
              returnToBoard("collab", { replace: true });
            }}
            onInquiry={(message) => handleCollabApply(collabDetail, message)}
            onEdit={
              collabDetail.isOwner
                ? () => {
                    setCollabDetailId(null);
                    setCollabEditId(collabDetailId);
                    openBoardEdit("collab", collabDetailId);
                  }
                : null
            }
            onDelete={
              collabDetail.isOwner
                ? () => handleDeleteCollab(collabDetailId)
                : null
            }
          />
        )}
      </PageLayout>
    );
  }

  if (tradeEditId) {
    return (
      <PageLayout
        {...layoutProps}
        appSidebarProps={{
          ...appSidebarProps,
          communitySelectedMenu: getSidebarMenu("trade"),
        }}
      >
        {tradeDetailLoading || !tradeDetail ? (
          <div className="community-loading">불러오는 중...</div>
        ) : (
          <TradeEditPage
            post={tradeDetail}
            onSave={(id) => {
              setTradeEditId(null);
              setTradeDetailId(id);
              setTradeRefreshKey((k) => k + 1);
              navigate(getCommunityPostPath("trade", id), { replace: true });
            }}
            onCancel={() => {
              setTradeEditId(null);
              setTradeDetailId(tradeEditId);
              navigate(getCommunityPostPath("trade", tradeEditId), { replace: true });
            }}
          />
        )}
      </PageLayout>
    );
  }

  if (tradeDetailId) {
    return (
      <PageLayout
        {...layoutProps}
        appSidebarProps={{
          ...appSidebarProps,
          communitySelectedMenu: getSidebarMenu("trade"),
        }}
      >
        {tradeDetailLoading || !tradeDetail ? (
          <div className="community-loading">불러오는 중...</div>
        ) : (
          <TradeDetailPage
            post={tradeDetail}
            nickname={nickname}
            liked={tradeDetail.isLiked}
            likeCount={tradeDetail.likeCount}
            onLike={() => handleTradeLike(tradeDetailId)}
            onBack={() => {
              setTradeDetailId(null);
              setTradeRefreshKey((k) => k + 1);
              returnToBoard("trade", { replace: true });
            }}
            onInquiry={handleTradeInquiry}
            onEdit={
              tradeDetail.isOwner
                ? () => {
                    setTradeDetailId(null);
                    setTradeEditId(tradeDetailId);
                    openBoardEdit("trade", tradeDetailId);
                  }
                : null
            }
            onDelete={
              tradeDetail.isOwner
                ? () => handleDeleteTrade(tradeDetailId)
                : null
            }
          />
        )}
      </PageLayout>
    );
  }

  const postCount =
    activeTab === "collab"
      ? collab.total
      : activeTab === "trade"
        ? trade.total
        : activeTab === "all"
          ? allMergedPosts.length
          : free.total;

  return (
    <div
      className={`community-page community-flow-page v80 ${
        sidebarOpen ? "community-sidebar-open" : ""
      }`.trim()}
    >
      <AppSidebarShell sidebarProps={appSidebarProps} />
      <CommunityHeader {...headerProps} />
      <div className="community-center-wrap">
        <div className="community-layout">
          <main className="community-main">
            {![
              "applications",
              "messages",
              "received-applications",
              "sent-applications",
            ].includes(activeTab) && (
              <div className="board-header">
                <h2 className="board-title">
                  {activeTab === "all"
                    ? "전체글보기"
                    : tabItems.find(([key]) => key === activeTab)?.[1]}
                </h2>
                <span className="board-post-count">{postCount}개의 글</span>
                <div className="community-search-bar">
                  <div className="community-search-filter">
                    <label
                      className={`community-check ${industryFilterDraft ? "selected" : ""}`.trim()}
                    >
                      <input
                        type="checkbox"
                        checked={industryFilterDraft}
                        disabled={!hasBusinessContext}
                        onChange={(e) => setIndustryFilterDraft(e.target.checked)}
                      />
                      <span>같은 업종</span>
                    </label>
                    <label
                      className={`community-check ${regionFilterDraft ? "selected" : ""}`.trim()}
                    >
                      <input
                        type="checkbox"
                        checked={regionFilterDraft}
                        disabled={!hasBusinessContext}
                        onChange={(e) => setRegionFilterDraft(e.target.checked)}
                      />
                      <span>같은 지역</span>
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
                    <button type="submit">검색</button>
                  </form>
                </div>
              </div>
            )}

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
                      if (post.boardType === "collab")
                        labelClass = "board-label-collab";
                      if (post.boardType === "trade")
                        labelClass = "board-label-trade";
                      return (
                        <tr
                          key={`${post.boardType}-${post.id}`}
                          className="board-row"
                          onClick={() => {
                            if (post.boardType === "trade") {
                              openBoardDetail("trade", post.id);
                            } else if (post.boardType === "collab") {
                              openBoardDetail("collab", post.id);
                            } else {
                              openBoardDetail("free", post.id);
                            }
                          }}
                        >
                          <td className="col-title">
                            <span className={`board-label ${labelClass}`}>
                              {post.boardLabel}
                            </span>
                            <span className="board-row-title">
                              {post.title}
                              {post.boardType === "free" &&
                                post.commentCount > 0 && (
                                  <span className="board-comment-count">
                                    {" "}
                                    [{post.commentCount}]
                                  </span>
                                )}
                            </span>
                          </td>
                          <td className="col-author">{post.author}</td>
                          <td className="col-date">
                            {post.createdAt || "어제"}
                          </td>
                          <td className="col-views">{post.views ?? 0}</td>
                          <td className="col-status">{currentLike(post)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                <div className="board-write-wrap">
                  <button
                    className="board-write-btn"
                    onClick={() => requireUser(() => openWritePage("free"))}
                    type="button"
                  >
                    <span
                      className="material-symbols-outlined"
                      style={{ fontSize: "16px", verticalAlign: "middle" }}
                    >
                      border_color
                    </span>
                    글쓰기
                  </button>
                </div>
                <Pagination
                  page={allPage}
                  totalPages={allTotalPages}
                  onChange={setAllPage}
                />
              </>
            )}

            {activeTab === "free" && (
              <>
                <FreeBoardPage
                  posts={free.posts}
                  showBoardLabel={false}
                  currentLike={currentLike}
                  onOpenDetail={(id) => openBoardDetail("free", id)}
                  onWrite={() => requireUser(() => openWritePage("free"))}
                />
                <Pagination
                  page={free.page}
                  totalPages={free.totalPages}
                  onChange={free.setPage}
                />
              </>
            )}

            {activeTab === "trade" && (
              <>
                <TradeBoardPage
                  posts={trade.posts}
                  nickname={nickname}
                  openInquiryChat={() => {}}
                  openWrite={() => requireUser(() => openWritePage("trade"))}
                  onOpenDetail={(id) => openBoardDetail("trade", id)}
                />
                <Pagination
                  page={trade.page}
                  totalPages={trade.totalPages}
                  onChange={trade.setPage}
                />
              </>
            )}

            {activeTab === "collab" && (
              <>
                <CollaborationBoardPage
                  posts={collab.posts}
                  nickname={nickname}
                  openInquiryChat={() => {}}
                  openWrite={() => requireUser(() => openWritePage("collab"))}
                  likedIds={likedIds}
                  toggleLike={toggleLike}
                  currentLike={currentLike}
                  onOpenDetail={(id) => openBoardDetail("collab", id)}
                />
                <Pagination
                  page={collab.page}
                  totalPages={collab.totalPages}
                  onChange={collab.setPage}
                />
              </>
            )}

            {activeTab === "applications" && (
              <CommunityMyPostsPage
                myPostTab={myPostTab}
                setMyPostTab={setMyPostTab}
                myPostsSubTab={myPostsSubTab}
                setMyPostsSubTab={setMyPostsSubTab}
                myFreePosts={myFreePosts}
                myTradePosts={myTradePosts}
                myCollabPosts={myCollabPosts}
                myFreePage={myFreeList.page}
                myFreeTotalPages={myFreeList.totalPages}
                setMyFreePage={myFreeList.setPage}
                myTradePage={myTradeList.page}
                myTradeTotalPages={myTradeList.totalPages}
                setMyTradePage={myTradeList.setPage}
                myCollabPage={myCollabList.page}
                myCollabTotalPages={myCollabList.totalPages}
                setMyCollabPage={myCollabList.setPage}
                openFreePost={(id) => openBoardDetail("free", id)}
                openActivityPost={openActivityPost}
                myComments={myComments}
                myCommentedPosts={myCommentedPosts}
                myLikedPosts={myLikedPosts}
              />
            )}

            {activeTab === "received-applications" && (
              <CommunityApplicationPage
                mode="received"
                receivedList={receivedApps}
                sentList={sentApps}
                onAccept={handleAccept}
                onReject={handleReject}
              />
            )}

            {activeTab === "sent-applications" && (
              <CommunityApplicationPage
                mode="sent"
                receivedList={receivedApps}
                sentList={sentApps}
                onAccept={handleAccept}
                onReject={handleReject}
                onCancel={handleCancelApplication}
              />
            )}
          </main>
        </div>
      </div>
      <FloatingChat {...chatProps} />
    </div>
  );
}
