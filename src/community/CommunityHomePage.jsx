import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { getAccessToken } from "../common/apiClient";
import {
  businessListSeed,
  ownerAccountsSeed,
} from "../user/business/businessMockData";
import "../styles/community/CommunityPage.css";
import "../styles/community/Community-layout.css";
import "../styles/community/Community-board.css";
import "../styles/community/Community-chat.css";
import "../styles/community/Community-detail.css";
import "../styles/community/Community-write.css";
import "../styles/community/Community-Search.css";
import { readStorage, removeStorage } from "../common/storage";
import { getAppPathForPage } from "../common/internalRoutes";
import useCurrentBusiness from "../user/business/useCurrentBusiness";
import { canUseNotificationApi } from "../user/notification/notificationApi";

import { tabItems } from "./communityMockData";
import { useBoardList, PAGE_SIZE } from "./hooks/useBoardList";
import { useTradeDetail } from "./hooks/useTradeDetail";
import { useCollabDetail } from "./hooks/useCollabDetail";
import { useFreeDetail } from "./hooks/useFreeDetail";
import { useMyActivity } from "./hooks/useMyActivity";
import Pagination from "./common/Pagination";

import {
  createFreePost,
  updateFreePost as updateFreePostApi,
  deleteFreePost,
  getFreePosts,
  getMyFreePosts,
  toFreeListItem,
  toggleFreePostLike,
} from "./free/freeApi";
import {
  createCollaborationPost,
  deleteCollaborationPost,
  getCollaborationPosts,
  getMyCollaborationPosts,
  toCollabListItem,
  toggleCollaborationPostLike,
} from "./collab/collaborationApi";
import {
  createTradePost,
  deleteTradePost,
  getTradePosts,
  getMyTradePosts,
  toTradeListItem,
  toggleTradePostLike,
} from "./trade/tradeApi";
import {
  applyCollaboration,
  cancelCollaborationApplication,
  decideCollaborationApplication,
} from "./collab/collaborationParticipantApi";
import { useCollabApplications } from "./hooks/useCollabApplications";
import {
  createTradeChatRoom,
  createCollaborationChatRoom,
} from "./chat/chatApi";

import CommunityHeader from "./common/CommunityHeader";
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

// "전체글보기"는 통합 조회 API가 없어서, 각 게시판에서 넉넉히 가져와 합친 뒤
// 프론트에서 정렬·페이징합니다. 게시글이 아주 많아지면 백엔드에 통합 엔드포인트를
// 만드는 걸 권장합니다.
const ALL_TAB_FETCH_SIZE = 50;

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
      />
    </div>
  );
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

function getBusinessDong(business) {
  const parts = getAddressParts(business?.address);
  return (
    parts.find((part) => /[가-힣A-Za-z0-9]+(동|읍|면|리)$/.test(part)) ||
    getBusinessDistrict(business)
  );
}

function PageLayout({ headerProps, appSidebarProps, chatProps, children }) {
  return (
    <div className="community-page community-flow-page v80">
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
  const navigate = useNavigate();

  // ── 현재 사용자 ──
  const mockOwnerId =
    readStorage("restore-account-id") || ownerAccountsSeed[0].id;
  const mockOwner =
    ownerAccountsSeed.find((o) => o.id === mockOwnerId) || ownerAccountsSeed[0];
  const fallbackBusinesses = useMemo(
    () =>
      businessListSeed.filter((item) =>
        mockOwner.businessIds.includes(item.id),
      ),
    [mockOwner.businessIds],
  );
  const {
    auth,
    businesses: ownerBusinesses,
    currentBusiness,
    isRealUser,
    selectBusiness,
    selectedBusinessId: effectiveSelectedBusinessId,
  } = useCurrentBusiness({
    fallbackBusinesses,
    fallbackBusinessId: mockOwner.defaultBusinessId,
  });
  const loggedIn = auth.isAuthenticated;
  const nickname =
    auth.member?.nickname ||
    readStorage("restore-nickname") ||
    mockOwner.nickname;
  const currentOwnerId =
    auth.member?.memberId || auth.member?.id || mockOwner.id;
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
  const headerBusiness =
    currentBusiness ||
    (isRealUser
      ? null
      : {
          id: effectiveSelectedBusinessId || mockOwner.defaultBusinessId,
          name: currentBusinessName,
        });
  const headerBusinesses =
    ownerBusinesses.length > 0
      ? ownerBusinesses
      : headerBusiness
        ? [headerBusiness]
        : [];
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarHoverOpen, setSidebarHoverOpen] = useState(false);
  const sidebarHoverCloseTimer = useRef(null);
  const [openMenu, setOpenMenu] = useState({
    communityBoard: true,
    communityActivity: false,
    communityApplications: false,
  });
  useEffect(() => {
    return () => {
      if (sidebarHoverCloseTimer.current)
        window.clearTimeout(sidebarHoverCloseTimer.current);
    };
  }, []);

  // ── 탭 & 검색 상태 ──
  const [activeTab, setActiveTab] = useState(() => {
    const stored = readStorage("restore-community-tab");
    return tabItems.some(([key]) => key === stored) ? stored : "free";
  });
  const [myPostTab, setMyPostTab] = useState("posts");

  const [searchVal, setSearchVal] = useState("");
  const [keyword, setKeyword] = useState("");
  const [industryOnly, setIndustryOnly] = useState(false);
  const [regionOnly, setRegionOnly] = useState(false);

  const commonSearchParams = {
    businessId: effectiveSelectedBusinessId,
    region: currentDistrict,
    keyword,
    sameBusiness: industryOnly,
    sameRegion: regionOnly,
  };

  // 글 등록/수정/삭제 후 해당 게시판 목록을 다시 불러오기 위한 트리거
  const [freeRefreshKey, setFreeRefreshKey] = useState(0);
  const [tradeRefreshKey, setTradeRefreshKey] = useState(0);
  const [collabRefreshKey, setCollabRefreshKey] = useState(0);
  // "내 활동"(작성 댓글/댓글단 글/좋아요한 글) 즉시 반영용 트리거
  const [activityRefreshKey, setActivityRefreshKey] = useState(0);

  // ── 게시판 목록 (페이징 포함) ──
  const free = useBoardList({
    enabled: activeTab === "free" && !!effectiveSelectedBusinessId,
    fetchFn: getFreePosts,
    mapFn: toFreeListItem,
    searchParams: commonSearchParams,
    refreshKey: freeRefreshKey,
  });
  const trade = useBoardList({
    enabled: activeTab === "trade" && !!effectiveSelectedBusinessId,
    fetchFn: getTradePosts,
    mapFn: toTradeListItem,
    searchParams: commonSearchParams,
    refreshKey: tradeRefreshKey,
  });
  const collab = useBoardList({
    enabled: activeTab === "collab" && !!effectiveSelectedBusinessId,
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
  );

  // ── 화면 모드 ──
  const [freeDetailId, setFreeDetailId] = useState(null);
  const [collabDetailId, setCollabDetailId] = useState(null);
  const [tradeDetailId, setTradeDetailId] = useState(null);
  const [freeEditId, setFreeEditId] = useState(null);
  const [collabEditId, setCollabEditId] = useState(null);
  const [tradeEditId, setTradeEditId] = useState(null);
  const [writeMode, setWriteMode] = useState(null);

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

  // ── "내 활동"에서 게시판별로 알맞은 상세로 이동 ──
  const openActivityPost = (post) => {
    if (!post) return;
    if (post.boardType === "trade") {
      setTradeDetailId(post.id);
    } else if (post.boardType === "collab") {
      setCollabDetailId(post.id);
    } else {
      setFreeDetailId(post.id);
    }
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
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setKeyword(searchVal.trim());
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
    if (activeTab !== "all" || !effectiveSelectedBusinessId) return;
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
    keyword,
    industryOnly,
    regionOnly,
    effectiveSelectedBusinessId,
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
          break;
        }

        case "collab": {
          await createCollaborationPost(form, effectiveSelectedBusinessId);

          collab.setPage(0);
          setCollabRefreshKey((k) => k + 1);
          setActiveTab("collab");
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
          break;
        }

        default:
          alert("게시판을 선택해주세요.");
          return;
      }

      setWriteMode(null);
    } catch (error) {
      console.error(error);
      alert("게시글 등록에 실패했습니다.");
    }
  };

  // ── 수정 / 상태변경 ──
  const updateOwnedStatus = (kind) => {
    if (kind === "trade") setTradeRefreshKey((k) => k + 1);
    if (kind === "collab") setCollabRefreshKey((k) => k + 1);
  };
  const updateOwnedPost = (kind) => {
    if (kind === "trade") setTradeRefreshKey((k) => k + 1);
    if (kind === "collab") setCollabRefreshKey((k) => k + 1);
  };

  // ── 삭제 ──
  const handleDelete = async (id) => {
    if (!window.confirm("정말 삭제하시겠습니까?")) return;

    try {
      await deleteFreePost(id, currentOwnerId);
      setFreeDetailId(null);
      setFreeRefreshKey((k) => k + 1);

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
    businesses: headerBusinesses,
    currentBusinessName,
    navigate,
    nickname,
    notificationApiEnabled: loggedIn && isRealUser && canUseNotificationApi(),
    onLogout: logout,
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
    communitySelectedMenu: activeTab,
    onSelectCommunityMenu: changeTab,
    nickname,
    currentIndustry,
    currentDistrict,
    currentBusinessName,
    joinedAt: auth.member?.joinedAt || auth.member?.createdAt || mockOwner.joinedAt,
  };

  // ── 신고 ──
  const [searchParams] = useSearchParams();

  /* eslint-disable react-hooks/set-state-in-effect -- 최초 진입 URL을 기존 화면 상태에 한 번만 반영합니다. */
  useEffect(() => {
    const tab = searchParams.get("tab");
    const postIdParam = searchParams.get("postId");
    if (!postIdParam) return;
    const postId = Number(postIdParam);
    if (!Number.isFinite(postId)) return;

    if (tab === "trade") {
      setActiveTab("trade");
      setTradeDetailId(postId);
    } else if (tab === "collab") {
      setActiveTab("collab");
      setCollabDetailId(postId);
    } else {
      setActiveTab("free");
      setFreeDetailId(postId);
    }
    // 최초 진입 시 한 번만 반영
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  // FloatingChat은 이제 서버 데이터를 직접 관리합니다. 특정 방을 열어야 할 때만 openRoomId를 넘겨줍니다.
  const chatProps = {
    accessToken: getAccessToken(), // TODO: 실제 토큰 저장 위치 확인 후 필요시 수정
    nickname,
    openRoomId: openChatRoomId,
  };

  const layoutProps = { headerProps, appSidebarProps, chatProps };

  if (writeMode) {
    return (
      <PageLayout
        {...layoutProps}
        appSidebarProps={{ ...appSidebarProps, communitySelectedMenu: activeTab }}
      >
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
    return (
      <PageLayout
        {...layoutProps}
        appSidebarProps={{ ...appSidebarProps, communitySelectedMenu: getSidebarMenu("free") }}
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
        appSidebarProps={{ ...appSidebarProps, communitySelectedMenu: getSidebarMenu("free") }}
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
            }}
            onEdit={
              freeDetail.isOwner
                ? () => {
                    setFreeDetailId(null);
                    setFreeEditId(freeDetailId);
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
        appSidebarProps={{ ...appSidebarProps, communitySelectedMenu: getSidebarMenu("collab") }}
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
            }}
            onCancel={() => {
              setCollabEditId(null);
              setCollabDetailId(collabEditId);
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
        appSidebarProps={{ ...appSidebarProps, communitySelectedMenu: getSidebarMenu("collab") }}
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
            }}
            onInquiry={(message) => handleCollabApply(collabDetail, message)}
            onEdit={
              collabDetail.isOwner
                ? () => {
                    setCollabDetailId(null);
                    setCollabEditId(collabDetailId);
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
        appSidebarProps={{ ...appSidebarProps, communitySelectedMenu: getSidebarMenu("trade") }}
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
            }}
            onCancel={() => {
              setTradeEditId(null);
              setTradeDetailId(tradeEditId);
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
        appSidebarProps={{ ...appSidebarProps, communitySelectedMenu: getSidebarMenu("trade") }}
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
            }}
            onInquiry={handleTradeInquiry}
            onEdit={
              tradeDetail.isOwner
                ? () => {
                    setTradeDetailId(null);
                    setTradeEditId(tradeDetailId);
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
    <div className="community-page community-flow-page v80">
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
                              setTradeDetailId(post.id);
                            } else if (post.boardType === "collab") {
                              setCollabDetailId(post.id);
                            } else {
                              setFreeDetailId(post.id);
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
                <Pagination
                  page={allPage}
                  totalPages={allTotalPages}
                  onChange={setAllPage}
                />
                <div className="board-write-wrap">
                  <button
                    className="board-write-btn"
                    onClick={() => requireUser(() => setWriteMode("free"))}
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
              </>
            )}

            {activeTab === "free" && (
              <>
                <FreeBoardPage
                  posts={free.posts}
                  showBoardLabel={false}
                  currentLike={currentLike}
                  onOpenDetail={(id) => setFreeDetailId(id)}
                  onWrite={() => requireUser(() => setWriteMode("free"))}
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
                  openWrite={() => requireUser(() => setWriteMode("trade"))}
                  onOpenDetail={(id) => setTradeDetailId(id)}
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
                  openWrite={() => requireUser(() => setWriteMode("collab"))}
                  likedIds={likedIds}
                  toggleLike={toggleLike}
                  currentLike={currentLike}
                  onOpenDetail={(id) => setCollabDetailId(id)}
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
                openFreePost={(id) => setFreeDetailId(id)}
                openActivityPost={openActivityPost}
                updateOwnedStatus={updateOwnedStatus}
                updateOwnedPost={updateOwnedPost}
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
