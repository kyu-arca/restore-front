import { useMemo, useState } from "react";
import { useNavigate } from "react-router";
import {
  defaultBenefits,
  defaultNotices,
  ensureSharedContent,
  readStoredList,
} from "./sharedContent";
import "./CommunityPage.css";

const communityTabs = [
  { key: "free", label: "자유게시판" },
  { key: "trade", label: "재고거래" },
  { key: "owners", label: "사장님 찾아보기" },
  { key: "mutual", label: "품앗이·협업" },
  { key: "benefits", label: "정부 지원 혜택" },
];

const freeBoards = [
  { key: "all", label: "전체 게시글" },
  { key: "industry", label: "내 업종" },
  { key: "local", label: "내 지역" },
];

const postsSeed = [
  { id:"POST-001", board:"industry", industry:"카페", badge:"카페 사장님", title:"평일 오후 방문객을 늘린 프로모션 사례 공유합니다.", author:"연남커피지기", business:"리본카페 연남점", district:"마포구", dong:"연남동", createdAt:"10분 전", views:142, comments:18, likes:31, summary:"오후 2시부터 5시까지 디저트 세트를 운영했더니 평일 매출이 개선됐습니다. 운영 방식과 결과를 정리했습니다." },
  { id:"POST-002", board:"industry", industry:"카페", badge:"카페 사장님", title:"우유 단가가 올랐을 때 라떼 원가를 조정한 방법", author:"라떼연구소", business:"모어댄커피", district:"마포구", dong:"연남동", createdAt:"45분 전", views:198, comments:24, likes:39, summary:"사이즈와 옵션 구성을 바꾸고 공급처를 비교하면서 가격 인상 폭을 줄인 과정을 공유합니다." },
  { id:"POST-003", board:"industry", industry:"미용실", badge:"미용실 사장님", title:"예약 취소율을 낮춘 안내 메시지 문구 공유", author:"살롱봄", business:"봄헤어", district:"광진구", dong:"화양동", createdAt:"1시간 전", views:235, comments:27, likes:44, summary:"예약 하루 전 확인 메시지와 취소 규정을 간결하게 정리해 노쇼가 줄었습니다." },
  { id:"POST-004", board:"local", industry:"카페", badge:"연남동", title:"이번 주말 경의선숲길 행사로 차량 통제가 예정되어 있습니다.", author:"골목알리미", business:"연남상권 알림", district:"마포구", dong:"연남동", createdAt:"2시간 전", views:418, comments:11, likes:22, summary:"토요일 오후 일부 구간 차량 통제가 예정되어 있어 배달 및 입고 일정 조정이 필요합니다." },
  { id:"POST-005", board:"local", industry:"음식점", badge:"연남동", title:"홍대입구역 인근 공동 방역 일정 확인하세요.", author:"연남밥상", business:"연남밥상", district:"마포구", dong:"연남동", createdAt:"어제", views:164, comments:8, likes:18, summary:"다음 주 화요일 오전 골목 공동 방역이 예정되어 있어 오픈 준비 시간을 조정할 수 있습니다." },
  { id:"POST-006", board:"all", industry:"소매업", badge:"자유", title:"카드 수수료 정산 내역 확인할 때 보는 항목", author:"문구사장", business:"연남문구", district:"마포구", dong:"연남동", createdAt:"어제", views:287, comments:19, likes:26, summary:"매입사 수수료, 정산 예정일과 환불 반영 시점을 확인하는 순서를 정리했습니다." },
];

const tradePostsSeed = [
  { id:"TRADE-001", type:"제공", title:"미개봉 바닐라 시럽 3병 제공합니다.", item:"바닐라 시럽", quantity:"3병", price:"무료 나눔", status:"모집 중", distanceKm:.35, owner:"연남커피지기", business:"리본카페 연남점", place:"연남동", createdAt:"25분 전", description:"메뉴 개편으로 남은 미개봉 상품입니다. 유통기한과 보관 상태를 확인한 뒤 거래할 수 있습니다." },
  { id:"TRADE-002", type:"요청", title:"이번 주 사용할 12온스 종이컵 200개를 요청합니다.", item:"12온스 종이컵", quantity:"200개", price:"협의", status:"모집 중", distanceKm:.62, owner:"모어사장", business:"모어댄커피", place:"연남동", createdAt:"3시간 전", description:"배송 지연으로 이번 주 사용할 컵이 부족합니다. 가까운 거리에서 직접 수령 가능합니다." },
  { id:"TRADE-003", type:"제공", title:"냉동 크루아상 생지 30개 판매합니다.", item:"크루아상 생지", quantity:"30개", price:"20,000원", status:"예약 중", distanceKm:1.2, owner:"디어대표", business:"디어모먼트", place:"송정동", createdAt:"어제", description:"발주 수량 착오로 남은 상품입니다. 냉동 상태로 보관 중입니다." },
  { id:"TRADE-004", type:"제공", title:"카페용 빨대 500개 제공합니다.", item:"일회용 빨대", quantity:"500개", price:"5,000원", status:"모집 중", distanceKm:4.8, owner:"온더웨이", business:"카페 온더웨이", place:"화양동", createdAt:"어제", description:"포장 규격을 변경하면서 남은 미사용 상품입니다." },
  { id:"TRADE-005", type:"요청", title:"테이크아웃 봉투 300장을 구합니다.", item:"종이 봉투", quantity:"300장", price:"협의", status:"모집 중", distanceKm:8.7, owner:"꽃길대표", business:"서울꽃집", place:"왕십리동", createdAt:"2일 전", description:"행사 포장에 사용할 무지 종이 봉투를 찾고 있습니다." },
];

const ownerProfiles = [
  { id:"OWNER-001", nickname:"카페선배", business:"카페 온더웨이", industry:"카페", career:"운영 8년", place:"마포구", topics:["원가 관리","단골 고객"], intro:"작은 카페 운영과 원가 개선 경험을 나눕니다." },
  { id:"OWNER-002", nickname:"살롱봄", business:"봄헤어", industry:"미용실", career:"운영 11년", place:"광진구", topics:["예약 관리","직원 교육"], intro:"예약제 매장의 노쇼와 직원 스케줄 운영을 도와드립니다." },
  { id:"OWNER-003", nickname:"꽃길대표", business:"서울꽃집", industry:"꽃집", career:"운영 6년", place:"마포구", topics:["시즌 상품","SNS 홍보"], intro:"기념일 상품 구성과 SNS 촬영 노하우를 공유합니다." },
];

const mutualPostsSeed = [
  { id:"MUT-001", date:"2026-06-13", time:"14:00~17:00", title:"주말 행사 포장 업무 1명 도움 요청", task:"포장·정리", place:"연남동", owner:"연남커피지기", status:"모집 중", reward:"시간 교환 3시간" },
  { id:"MUT-002", date:"2026-06-15", time:"10:00~12:00", title:"신메뉴 사진 촬영 서로 도와요", task:"사진 촬영", place:"연남동", owner:"라떼연구소", status:"모집 중", reward:"촬영 상호 지원" },
  { id:"MUT-003", date:"2026-06-20", time:"09:00~11:00", title:"매장 앞 공동 정리 참여 사업장 모집", task:"환경 정리", place:"송정동", owner:"골목알리미", status:"확정", reward:"공동 참여" },
];

const collaborationPostsSeed = [
  { id:"COLLAB-001", category:"공동 마케팅", title:"연남동 디저트 지도 공동 제작할 매장을 모집합니다.", role:"지도 참여 매장 4곳", period:"2026-06-18 ~ 2026-07-05", place:"연남동", owner:"리본사장", business:"리본카페 연남점", status:"모집 중", applicants:2, description:"참여 매장의 대표 메뉴를 한 장의 지도로 제작해 각 매장과 SNS에서 함께 홍보하려고 합니다." },
  { id:"COLLAB-002", category:"공동 상품", title:"꽃집과 카페가 함께 만드는 여름 선물 세트 파트너를 찾습니다.", role:"꽃집 또는 소품점 1곳", period:"2026-07-01 ~ 2026-08-15", place:"마포구", owner:"온더웨이", business:"카페 온더웨이", status:"모집 중", applicants:1, description:"음료 쿠폰과 미니 꽃다발을 결합한 선물 세트를 기획하고 판매 채널을 함께 운영합니다." },
  { id:"COLLAB-003", category:"공동 행사", title:"주말 플리마켓 부스를 함께 운영할 사장님을 구합니다.", role:"현장 운영 파트너 2명", period:"2026-06-27 ~ 2026-06-28", place:"서울숲", owner:"꽃길대표", business:"서울꽃집", status:"협의중", applicants:3, description:"부스 비용과 운영 시간을 나누고 각 매장의 상품을 함께 판매하는 방식입니다." },
];

const applicationSeed = [
  { id:"APP-001", kind:"협업", targetId:"COLLAB-001", targetTitle:"연남동 디저트 지도 공동 제작할 매장을 모집합니다.", applicant:"꽃길대표", recipient:"리본사장", message:"서울꽃집의 시즌 상품과 함께 지도 제작에 참여하고 싶습니다.", status:"대기", createdAt:"오늘 10:20" },
  { id:"APP-002", kind:"협업", targetId:"COLLAB-001", targetTitle:"연남동 디저트 지도 공동 제작할 매장을 모집합니다.", applicant:"연남밥상", recipient:"리본사장", message:"점심 메뉴 쿠폰을 함께 제공하는 방식으로 참여 가능합니다.", status:"대기", createdAt:"어제 18:40" },
  { id:"APP-003", kind:"재고거래", targetId:"TRADE-MY-001", targetTitle:"공동 구매한 원두 5kg를 나눕니다.", applicant:"모어사장", recipient:"리본사장", message:"2kg 구매를 희망하며 오늘 오후 방문 가능합니다.", status:"승인", createdAt:"2026-06-10", chatRoomId:"CHAT-APP-003" },
  { id:"APP-004", kind:"1:1 대화", targetId:"OWNER-001", targetTitle:"카페선배님에게 1:1 대화 요청", applicant:"리본사장", recipient:"카페선배", message:"메뉴별 원가율 관리 방법을 대화로 문의하고 싶습니다.", status:"대기", createdAt:"오늘 09:10" },
  { id:"APP-005", kind:"협업", targetId:"COLLAB-002", targetTitle:"꽃집과 카페가 함께 만드는 여름 선물 세트 파트너를 찾습니다.", applicant:"리본사장", recipient:"온더웨이", message:"카페 쿠폰 구성을 함께 논의하고 싶습니다.", status:"거절", createdAt:"어제 15:35" },
];

const chatRoomSeed = [
  {
    id:"CHAT-APP-003",
    applicationId:"APP-003",
    kind:"재고거래",
    title:"공동 구매한 원두 5kg를 나눕니다.",
    participants:["리본사장","모어사장"],
    unread:1,
    updatedAt:"오늘 11:24",
    messages:[
      { id:"MSG-001", sender:"system", text:"신청이 승인되어 1:1 대화방이 열렸습니다.", createdAt:"2026-06-10 16:20" },
      { id:"MSG-002", sender:"모어사장", text:"안녕하세요. 오늘 오후 4시쯤 방문해도 괜찮을까요?", createdAt:"오늘 11:24" },
    ],
  },
];

const heroCopy = {
  free: ["사장님들이 함께 만드는 자유게시판", "운영 경험과 고민을 편하게 나누세요.", "전체 이야기와 내 업종·내 지역에 맞는 게시글을 구분해 확인할 수 있습니다."],
  trade: ["위치 기반 재고거래", "남는 재고는 나누고, 필요한 재고는 요청하세요.", "사용자가 직접 거래 반경을 설정하며 최대 10km 안의 사업장을 조회합니다."],
  owners: ["사장님 찾아보기", "가까운 사장님과 1:1로 연결하세요.", "업종과 지역을 기준으로 사장님을 찾아보고, 프로필 확인 후 실시간 대화를 신청할 수 있습니다."],
  mutual: ["품앗이·협업", "같이 돕고 같이 만드는 일을 한곳에서 찾으세요.", "품앗이, 공동 마케팅, 공동 상품, 공동 행사 글을 탭과 필터로 구분해 확인합니다."],
  applications: ["신청 관리", "받은 신청과 보낸 신청을 한곳에서 확인하세요.", "거절된 보낸 신청은 상대방 거절로 표시하고, 수락된 신청은 1:1 대화방으로 이어집니다."],
  messages: ["사장님 1:1 메시지", "수락된 신청 상대와 자세한 조건을 대화하세요.", "상대방 프로필을 확인하면서 거래, 품앗이, 협업 일정을 조율할 수 있습니다."],
  benefits: ["관리자가 선별한 지원 정보", "신청 가능한 정부 지원 혜택을 확인하세요.", "대상 업종, 지역과 신청 기간을 확인한 뒤 원문 공고로 이동할 수 있습니다."],
  notices: ["re:store 운영 공지", "서비스 변경과 운영 안내를 확인하세요.", "커뮤니티 회원은 운영 공지와 변경 사항을 이곳에서 확인할 수 있습니다."],
};

function parseBenefitPeriod(period) {
  const matches = period.match(/\d{4}\.\d{2}\.\d{2}/g) || [];
  if (matches.length === 0) return { start: null, end: null };
  const toDate = (value) => value.replaceAll(".", "-");
  return { start: toDate(matches[0]), end: matches[1] ? toDate(matches[1]) : null };
}

function benefitMatchesDate(period, targetDate) {
  if (!targetDate) return true;
  const { start, end } = parseBenefitPeriod(period);
  if (!start) return true;
  if (targetDate < start) return false;
  if (end && targetDate > end) return false;
  return true;
}

export default function CommunityPage() {
  ensureSharedContent();
  const navigate = useNavigate();
  const loggedIn = localStorage.getItem("restore-demo-login") === "true";
  const role = localStorage.getItem("restore-demo-role");
  const nickname = localStorage.getItem("restore-nickname") || "리본사장";
  const currentIndustry = "카페";
  const currentDistrict = "마포구";
  const currentDong = "연남동";

  const [activeTab, setActiveTab] = useState(() => {
    const requestedTab = localStorage.getItem("restore-community-tab");
    if (requestedTab) localStorage.removeItem("restore-community-tab");
    return requestedTab || "free";
  });
  const [freeBoard, setFreeBoard] = useState("all");
  const [freeIndustry, setFreeIndustry] = useState(currentIndustry);
  const [freeRegion, setFreeRegion] = useState(currentDistrict);
  const [keyword, setKeyword] = useState("");
  const [posts, setPosts] = useState(postsSeed);
  const [tradePosts, setTradePosts] = useState(tradePostsSeed);
  const [mutualPosts, setMutualPosts] = useState(mutualPostsSeed);
  const [collaborationPosts, setCollaborationPosts] = useState(collaborationPostsSeed);
  const [applications, setApplications] = useState(applicationSeed);
  const [applicationView, setApplicationView] = useState("received");
  const [chatRooms, setChatRooms] = useState(chatRoomSeed);
  const [selectedChatId, setSelectedChatId] = useState(chatRoomSeed[0]?.id || null);
  const [messageDraft, setMessageDraft] = useState("");
  const [tradeType, setTradeType] = useState("전체");
  const [maxDistance, setMaxDistance] = useState(3);
  const [tradePlace, setTradePlace] = useState("전체");
  const [ownerIndustry, setOwnerIndustry] = useState("전체");
  const [ownerPlace, setOwnerPlace] = useState("전체");
  const [mutualDate, setMutualDate] = useState("");
  const [mutualPlace, setMutualPlace] = useState("전체");
  const [cooperationType, setCooperationType] = useState("전체");
  const [collabCategory, setCollabCategory] = useState("전체");
  const [collabPlace, setCollabPlace] = useState("전체");
  const [benefitIndustry, setBenefitIndustry] = useState("전체");
  const [benefitRegion, setBenefitRegion] = useState("전체");
  const [benefitStatus, setBenefitStatus] = useState("전체");
  const [benefitDate, setBenefitDate] = useState("");
  const [applicationKindFilter, setApplicationKindFilter] = useState("전체");
  const [applicationStatusFilter, setApplicationStatusFilter] = useState("전체");
  const [selectedItem, setSelectedItem] = useState(null);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [communityMenuOpen, setCommunityMenuOpen] = useState(false);
  const [writeModal, setWriteModal] = useState(null);
  const [likedPostIds, setLikedPostIds] = useState([]);
  const notices = readStoredList("restore-notices", defaultNotices);
  const benefits = readStoredList("restore-benefits", defaultBenefits);

  const requireOwner = (callback) => {
    if (!loggedIn || role !== "owner") {
      alert("게시글 작성과 신청은 사장님 로그인 후 이용할 수 있습니다.");
      navigate("/login");
      return;
    }
    callback();
  };

  const logout = () => {
    localStorage.removeItem("restore-demo-login");
    localStorage.removeItem("restore-demo-role");
    localStorage.removeItem("restore-demo-provider");
    navigate("/", { replace: true });
  };

  const openOwnerAccountPage = (page = "account-profile") => {
    localStorage.setItem("restore-open-page", page);
    navigate(role === "admin" ? "/admin" : "/app");
  };

  const filteredPosts = useMemo(() => posts.filter((post) => {
    const boardMatch = freeBoard === "all" ? true : post.board === freeBoard;
    const industryMatch = freeIndustry === "전체" || post.industry === freeIndustry;
    const localMatch = freeRegion === "전체" || post.district === freeRegion;
    const keywordMatch = !keyword || [post.title, post.summary, post.badge, post.author].some((value) => value.includes(keyword));
    return boardMatch && industryMatch && localMatch && keywordMatch;
  }), [posts, freeBoard, freeIndustry, freeRegion, keyword]);

  const filteredTrades = useMemo(() => tradePosts.filter((post) => {
    const typeMatch = tradeType === "전체" || post.type === tradeType || (tradeType === "모집 중" && post.status === "모집 중");
    const distanceMatch = post.distanceKm <= maxDistance;
    const placeMatch = tradePlace === "전체" || post.place === tradePlace;
    const keywordMatch = !keyword || [post.title, post.item, post.owner, post.business].some((value) => value.includes(keyword));
    return typeMatch && distanceMatch && placeMatch && keywordMatch;
  }), [tradePosts, tradeType, maxDistance, tradePlace, keyword]);

  const filteredOwners = useMemo(() => ownerProfiles.filter((profile) => {
    const industryMatch = ownerIndustry === "전체" || profile.industry === ownerIndustry;
    const placeMatch = ownerPlace === "전체" || profile.place === ownerPlace;
    const keywordMatch = !keyword || [profile.nickname, profile.business, profile.industry, profile.intro, ...profile.topics].some((value) => value.includes(keyword));
    return industryMatch && placeMatch && keywordMatch;
  }), [ownerIndustry, ownerPlace, keyword]);

  const filteredMutual = useMemo(() => mutualPosts.filter((post) => {
    const dateMatch = !mutualDate || post.date === mutualDate;
    const placeMatch = mutualPlace === "전체" || post.place === mutualPlace;
    const keywordMatch = !keyword || [post.title, post.task, post.owner].some((value) => value.includes(keyword));
    return dateMatch && placeMatch && keywordMatch;
  }), [mutualPosts, mutualDate, mutualPlace, keyword]);

  const filteredCollaborations = useMemo(() => collaborationPosts.filter((post) => {
    const categoryMatch = collabCategory === "전체" || post.category === collabCategory;
    const placeMatch = collabPlace === "전체" || post.place.includes(collabPlace);
    const keywordMatch = !keyword || [post.title, post.category, post.role, post.owner, post.business].some((value) => value.includes(keyword));
    return categoryMatch && placeMatch && keywordMatch;
  }), [collaborationPosts, collabCategory, collabPlace, keyword]);

  const filteredBenefits = useMemo(() => benefits.filter((benefit) => {
    const industryMatch = benefitIndustry === "전체" || benefit.category.includes(benefitIndustry) || benefit.category === "전 업종";
    const regionMatch = benefitRegion === "전체" || benefit.region.includes(benefitRegion) || benefit.region === "전국";
    const statusMatch = benefitStatus === "전체" || benefit.status === benefitStatus;
    const dateMatch = benefitMatchesDate(benefit.period, benefitDate);
    const keywordMatch = !keyword || [benefit.title, benefit.summary, benefit.category, benefit.region].some((value) => value.includes(keyword));
    return industryMatch && regionMatch && statusMatch && dateMatch && keywordMatch;
  }), [benefits, benefitIndustry, benefitRegion, benefitStatus, benefitDate, keyword]);

  const receivedApplications = applications.filter((item) => item.recipient === nickname);
  const sentApplications = applications.filter((item) => item.applicant === nickname);
  const baseApplications = applicationView === "received" ? receivedApplications : sentApplications;
  const visibleApplications = baseApplications.filter((item) => {
    const kindMatch = applicationKindFilter === "전체" || item.kind === applicationKindFilter;
    const statusMatch = applicationStatusFilter === "전체" || item.status === applicationStatusFilter;
    const keywordMatch = !keyword || [item.targetTitle, item.applicant, item.recipient, item.kind, item.status].some((value) => value.includes(keyword));
    return kindMatch && statusMatch && keywordMatch;
  });
  const pendingReceivedCount = receivedApplications.filter((item) => item.status === "대기").length;
  const unreadMessageCount = chatRooms.reduce((sum, room) => sum + (room.unread || 0), 0);
  const selectedChat = chatRooms.find((room) => room.id === selectedChatId) || chatRooms[0] || null;

  const changeTab = (tab) => {
    setActiveTab(tab);
    setKeyword("");
    setSelectedItem(null);
  };

  const [eyebrow, title, description] = heroCopy[activeTab];
  const searchPlaceholder = activeTab === "trade" ? "품목, 사업장 또는 닉네임 검색" : activeTab === "owners" ? "사장님, 업종 또는 관심 분야 검색" : activeTab === "collab" ? "협업 분야, 역할 또는 사업장 검색" : activeTab === "benefits" ? "지원 사업명 검색" : activeTab === "notices" ? "공지사항 검색" : activeTab === "applications" ? "신청 제목 또는 닉네임 검색" : "게시글 또는 닉네임 검색";

  const addWriteItem = (form) => {
    if (writeModal === "trade") {
      setTradePosts((prev) => [{ id:`TRADE-${Date.now()}`, type:form.type, title:form.title, item:form.item, quantity:form.quantity, price:form.price || "협의", status:"모집 중", distanceKm:0, owner:nickname, business:"리본카페 연남점", place:currentDong, createdAt:"방금", description:form.content }, ...prev]);
    } else if (writeModal === "mutual") {
      setMutualPosts((prev) => [{ id:`MUT-${Date.now()}`, date:form.date, time:form.time, title:form.title, task:form.task, place:currentDong, owner:nickname, status:"모집 중", reward:form.reward || "협의" }, ...prev]);
    } else if (writeModal === "collab") {
      setCollaborationPosts((prev) => [{ id:`COLLAB-${Date.now()}`, category:form.category, title:form.title, role:form.role, period:`${form.startDate} ~ ${form.endDate}`, place:form.place || currentDistrict, owner:nickname, business:"리본카페 연남점", status:"모집 중", applicants:0, description:form.content }, ...prev]);
    } else {
      const board = freeBoard === "all" ? "all" : freeBoard;
      setPosts((prev) => [{ id:`POST-${Date.now()}`, board, industry:currentIndustry, badge:board === "industry" ? `${currentIndustry} 사장님` : board === "local" ? currentDong : "자유", title:form.title, author:nickname, business:"리본카페 연남점", district:currentDistrict, dong:currentDong, createdAt:"방금", views:0, comments:0, likes:0, summary:form.content }, ...prev]);
    }
    setWriteModal(null);
    alert("게시글이 등록되었습니다.");
  };

  const submitApplication = (kind, target, message = "참여를 희망합니다. 세부 조건을 협의하고 싶습니다.") => {
    const recipient = target.owner || target.nickname;
    if (recipient === nickname) {
      alert("내가 작성한 글에는 신청할 수 없습니다. 신청 관리에서 받은 신청을 확인하세요.");
      setActiveTab("applications");
      setApplicationView("received");
      return;
    }
    const targetId = target.id;
    if (applications.some((item) => item.targetId === targetId && item.applicant === nickname && item.status === "대기")) {
      alert("이미 신청한 항목입니다. 신청 관리에서 상태를 확인하세요.");
      setActiveTab("applications");
      setApplicationView("sent");
      return;
    }
    const application = {
      id: `APP-${String(applications.length + 1).padStart(3, "0")}`,
      kind,
      targetId,
      targetTitle: target.title || `${target.nickname}님에게 멘토링 요청`,
      applicant: nickname,
      recipient,
      message,
      status: "대기",
      createdAt: "방금",
    };
    setApplications((prev) => [application, ...prev]);
    if (kind === "협업") {
      setCollaborationPosts((prev) => prev.map((item) => item.id === targetId ? { ...item, applicants: item.applicants + 1 } : item));
    }
    alert(`${kind} 신청이 접수되었습니다. 신청 관리에서 진행 상태를 확인할 수 있습니다.`);
    setActiveTab("applications");
    setApplicationView("sent");
  };

  const openChatRoom = (roomId) => {
    setSelectedChatId(roomId);
    setChatRooms((prev) => prev.map((room) => room.id === roomId ? { ...room, unread:0 } : room));
    setActiveTab("messages");
    setKeyword("");
  };

  const updateApplication = (id, status) => {
    const application = applications.find((item) => item.id === id);
    if (!application) return;

    if (status === "수락") {
      const roomId = application.chatRoomId || `CHAT-${application.id}`;
      setApplications((prev) => prev.map((item) => item.id === id ? { ...item, status, chatRoomId:roomId } : item));
      setChatRooms((prev) => {
        if (prev.some((room) => room.id === roomId)) return prev;
        return [{
          id:roomId,
          applicationId:application.id,
          kind:application.kind,
          title:application.targetTitle,
          participants:[application.applicant, application.recipient],
          unread:0,
          updatedAt:"방금",
          messages:[
            { id:`MSG-${Date.now()}-SYSTEM`, sender:"system", text:`${application.kind} 신청이 수락되어 1:1 대화방이 열렸습니다.`, createdAt:"방금" },
            { id:`MSG-${Date.now()}-APPLY`, sender:application.applicant, text:application.message, createdAt:application.createdAt },
          ],
        }, ...prev];
      });
      setSelectedChatId(roomId);
      setActiveTab("messages");
      alert("신청을 수락했습니다. 상대방과 연결된 1:1 대화방으로 이동합니다.");
      return;
    }

    setApplications((prev) => prev.map((item) => item.id === id ? { ...item, status } : item));
    alert("신청을 거절했습니다.");
  };

  const sendMessage = (event) => {
    event.preventDefault();
    const text = messageDraft.trim();
    if (!text || !selectedChat) return;
    setChatRooms((prev) => prev.map((room) => room.id === selectedChat.id ? {
      ...room,
      updatedAt:"방금",
      messages:[...room.messages, { id:`MSG-${Date.now()}`, sender:nickname, text, createdAt:"방금" }],
    } : room));
    setMessageDraft("");
  };

  return (
    <div className="community-page">
      <header className="community-header app-like-community-header shared-service-header">
        <div className="community-header-inner unified-community-header shared-service-header-inner">
          <div className="community-left-zone shared-header-left">
            <div className="community-menu-wrap">
              <button className={`community-menu-button ${communityMenuOpen ? "active" : ""}`} onClick={() => setCommunityMenuOpen((prev) => !prev)} aria-expanded={communityMenuOpen} aria-label="커뮤니티 메뉴 열기">☰</button>
              {communityMenuOpen && (
                <section className="community-menu-popover">
                  <b>커뮤니티 메뉴</b>
                  {communityTabs.map((tab) => (
                    <button key={tab.key} className={activeTab === tab.key ? "active" : ""} onClick={() => { changeTab(tab.key); setCommunityMenuOpen(false); }}>
                      {tab.label}
                    </button>
                  ))}
                </section>
              )}
            </div>
            <button className="community-logo community-logo-stacked shared-header-logo" onClick={() => { setActiveTab("free"); setKeyword(""); navigate("/community"); }}>
              <b>re:store</b>
              <span>커뮤니티</span>
            </button>
            <div className="community-global-actions shared-header-actions">
              <button className={activeTab === "applications" ? "active" : ""} onClick={() => changeTab("applications")}>신청 관리{pendingReceivedCount > 0 && <b>{pendingReceivedCount}</b>}</button>
              <button className={activeTab === "messages" ? "active" : ""} onClick={() => changeTab("messages")} >1:1 메시지{unreadMessageCount > 0 && <b>{unreadMessageCount}</b>}</button>
              <button className={activeTab === "notices" ? "active" : ""} onClick={() => changeTab("notices")}>공지사항</button>
              <button onClick={() => navigate(role === "admin" ? "/admin" : "/app")}>{role === "admin" ? "관리자 화면" : "관리 화면"}</button>
            </div>
          </div>

          <div className="community-right-zone shared-header-right">
            <button className="community-context-pill" aria-label="현재 커뮤니티 기준">
              <span>현재 기준</span>
              <b>{currentIndustry} · {currentDistrict}</b>
            </button>
            <div className="community-profile-wrap">
              <button className="community-profile-button" onClick={() => setProfileMenuOpen((prev) => !prev)} aria-expanded={profileMenuOpen}>
                <span><b>{role === "admin" ? "관리자" : nickname}</b><small>{role === "admin" ? "관리자 계정" : "사장님 계정"}</small></span>
                <em>⌄</em>
              </button>
              {profileMenuOpen && (
                <section className="community-profile-menu">
                  <div className="community-profile-menu-head"><b>{role === "admin" ? "관리자" : nickname}</b><small>{role === "admin" ? "관리자 계정" : `${currentIndustry} · ${currentDistrict}`}</small></div>
                  <button onClick={() => openOwnerAccountPage("account-profile")}>개인정보 조회/수정</button>
                  <button onClick={() => navigate("/support?from=community")}>고객센터</button>
                  <button className="logout" onClick={logout}>로그아웃</button>
                </section>
              )}
            </div>
          </div>
        </div>
      </header>

      <nav className="community-section-nav" aria-label="커뮤니티 카테고리">
        <div>
          {communityTabs.map((tab) => (
            <button key={tab.key} className={activeTab === tab.key ? "active" : ""} onClick={() => changeTab(tab.key)}>
              {tab.label}
            </button>
          ))}
        </div>
      </nav>

      <main>
        <section className="community-hero">
          <div className="community-hero-copy">
            <span className="community-eyebrow">{eyebrow}</span><h1>{title}</h1><p>{description}</p>
            {!(["applications", "messages"].includes(activeTab)) && <div className="community-search"><input value={keyword} onChange={(event) => setKeyword(event.target.value)} placeholder={searchPlaceholder}/><button onClick={() => setKeyword((value) => value.trim())}>검색</button></div>}
          </div>
        </section>

        <section className="community-container">
          {activeTab === "free" && <>
            <div className="free-board-tabs">{freeBoards.map((board) => <button key={board.key} className={freeBoard === board.key ? "active" : ""} onClick={() => setFreeBoard(board.key)}>{board.label}</button>)}</div>
            <div className="community-filter-bar free-filters">
              <label>업종<select value={freeIndustry} onChange={(event) => setFreeIndustry(event.target.value)}><option>전체</option><option>카페</option><option>음식점</option><option>미용실</option><option>꽃집</option><option>소매업</option></select></label>
              <label>지역<select value={freeRegion} onChange={(event) => setFreeRegion(event.target.value)}><option>전체</option><option>마포구</option><option>광진구</option><option>마포구</option></select></label>
              <span>기본값은 내 사업장 업종과 지역입니다.</span>
            </div>
            <div className="community-board-heading"><div><span>{freeBoard === "industry" ? `${currentIndustry} 업종 인증` : freeBoard === "local" ? `사업장 기준 ${currentDistrict}` : "전체 사장님"}</span><h2>{freeBoard === "industry" ? `${currentIndustry} 사장님 커뮤니티` : freeBoard === "local" ? `${currentDistrict} 지역 커뮤니티` : "자유게시판"}</h2><p>{freeBoard === "industry" ? `${currentIndustry} 업종으로 등록된 사업장끼리 운영 경험을 나눕니다.` : freeBoard === "local" ? `게시글에는 작성 사업장 기준 동 정보가 표시됩니다. 현재 사업장: ${currentDong}` : "업종과 지역에 관계없이 운영 이야기를 나눕니다."}</p></div><button className="community-write" onClick={() => requireOwner(() => setWriteModal("post"))}>게시글 작성</button></div>
            <div className="community-post-layout"><div className="community-post-list">{filteredPosts.length === 0 ? <EmptyState /> : filteredPosts.map((post) => { const liked = likedPostIds.includes(post.id); return <article className="community-post-card" key={post.id}><button className="community-post-body" onClick={() => setSelectedItem({ kind:"post", data:post })}><div className="community-post-top"><span className={`community-badge ${post.board}`}>{post.badge}</span><span>{post.createdAt}</span></div><h3>{post.title}</h3><p>{post.summary}</p><div className="community-author"><b>{post.author}</b><span>{post.business}</span><span>{post.dong}</span></div></button><div className="community-post-footer"><span>조회 {post.views}</span><span>댓글 {post.comments}</span><button className={liked ? "liked" : ""} onClick={() => setLikedPostIds((prev) => liked ? prev.filter((id) => id !== post.id) : [...prev, post.id])}>{liked ? "♥" : "♡"} {post.likes + (liked ? 1 : 0)}</button></div></article>; })}</div><aside className="community-side"><section><h3>현재 커뮤니티 기준</h3><dl><div><dt>닉네임</dt><dd>{nickname}</dd></div><div><dt>업종</dt><dd>{currentIndustry}</dd></div><div><dt>지역</dt><dd>{currentDistrict} {currentDong}</dd></div></dl></section><section><h3>신청 알림</h3><p>내 게시글에 들어온 신청 {pendingReceivedCount}건이 대기 중입니다.</p><button onClick={() => { setActiveTab("applications"); setApplicationView("received"); }}>신청 관리 열기</button></section></aside></div>
          </>}

          {activeTab === "trade" && <>
            <div className="community-filter-bar trade-filters"><select value={tradeType} onChange={(event) => setTradeType(event.target.value)}><option>전체</option><option>제공</option><option>요청</option><option>모집 중</option></select><label>거래 거리<select value={maxDistance} onChange={(event) => setMaxDistance(Number(event.target.value))}><option value="1">1km 이내</option><option value="3">3km 이내</option><option value="5">5km 이내</option><option value="10">10km 이내</option></select></label><select value={tradePlace} onChange={(event) => setTradePlace(event.target.value)}><option>전체</option><option>연남동</option><option>연남동</option><option>송정동</option><option>화양동</option><option>왕십리동</option></select><span>권장 최대 거리 10km</span><button onClick={() => requireOwner(() => setWriteModal("trade"))}>재고거래 등록</button></div>
            <div className="trade-community-list">{filteredTrades.length === 0 ? <EmptyState /> : filteredTrades.map((post) => <article className="trade-community-card" key={post.id}><div className="trade-community-card-main"><div className="trade-card-head"><span className={`trade-type-badge ${post.type}`}>{post.type}</span><span>{post.status}</span><span>{post.distanceKm < 1 ? `${Math.round(post.distanceKm * 1000)}m` : `${post.distanceKm}km`}</span></div><h3>{post.title}</h3><p>{post.description}</p><div className="trade-info-row"><span>{post.item}</span><span>{post.quantity}</span><span>{post.price}</span><span>{post.owner} · {post.place}</span></div></div><div className="trade-card-actions"><button onClick={() => setSelectedItem({ kind:"trade", data:post })}>상세보기</button><button className="primary" onClick={() => requireOwner(() => submitApplication("재고거래", post, `${post.item} 거래를 신청합니다.`))}>거래 신청</button></div></article>)}</div>
          </>}

          {activeTab === "owners" && <>
            <div className="community-filter-bar owner-filters"><select value={ownerIndustry} onChange={(event) => setOwnerIndustry(event.target.value)}><option>전체</option><option>카페</option><option>미용실</option><option>꽃집</option></select><select value={ownerPlace} onChange={(event) => setOwnerPlace(event.target.value)}><option>전체</option><option>마포구</option><option>광진구</option></select></div>
            <div className="owner-profile-grid">{filteredOwners.length === 0 ? <EmptyState /> : filteredOwners.map((profile) => <article key={profile.id}><div className="owner-avatar">{profile.nickname.slice(0,1)}</div><span>{profile.industry} · {profile.place}</span><h3>{profile.nickname}</h3><b>{profile.business} · {profile.career}</b><p>{profile.intro}</p><div>{profile.topics.map((topic) => <em key={topic}>{topic}</em>)}</div><button onClick={() => requireOwner(() => submitApplication("1:1 대화", profile, `${profile.business} 사장님과 1:1 대화를 신청합니다.`))}>1:1 대화 신청</button></article>)}</div>
          </>}

          {activeTab === "mutual" && <>
            <div className="community-filter-bar cooperation-filters">
              <select value={cooperationType} onChange={(event) => setCooperationType(event.target.value)}><option>전체</option><option>품앗이</option><option>협업</option></select>
              <label>필요 날짜<input type="date" value={mutualDate} onChange={(event) => setMutualDate(event.target.value)} /></label>
              <select value={mutualPlace} onChange={(event) => { setMutualPlace(event.target.value); setCollabPlace(event.target.value); }}><option>전체</option><option>연남동</option><option>연남동</option><option>송정동</option><option>마포구</option><option>서울숲</option></select>
              <select value={collabCategory} onChange={(event) => setCollabCategory(event.target.value)}><option>전체</option><option>공동 마케팅</option><option>공동 상품</option><option>공동 행사</option><option>콘텐츠 제작</option></select>
              <div className="community-filter-actions"><button onClick={() => requireOwner(() => setWriteModal("mutual"))}>품앗이 등록</button><button onClick={() => requireOwner(() => setWriteModal("collab"))}>협업 등록</button></div>
            </div>
            {cooperationType !== "협업" && <section className="cooperation-section"><div className="community-board-heading compact"><div><span>품앗이</span><h2>서로 도와요</h2><p>단기 도움, 촬영, 포장, 공동 정리처럼 같이 할 수 있는 일을 모았습니다.</p></div></div><div className="mutual-list">{filteredMutual.length === 0 ? <EmptyState /> : filteredMutual.map((post) => <article key={post.id}><div className="mutual-date"><b>{post.date.slice(5).replace("-","/")}</b><span>{post.time}</span></div><div><div className="trade-card-head"><span>{post.task}</span><span>{post.status}</span></div><h3>{post.title}</h3><p>{post.owner} · {post.place} · {post.reward}</p></div><button onClick={() => requireOwner(() => submitApplication("품앗이", post, `${post.date} 품앗이에 참여하고 싶습니다.`))}>참여 신청</button></article>)}</div></section>}
            {cooperationType !== "품앗이" && <section className="cooperation-section"><div className="community-board-heading compact"><div><span>협업</span><h2>같이 만들어요</h2><p>공동 상품, 공동 마케팅, 공동 행사처럼 함께 진행할 일을 확인합니다.</p></div></div><div className="collab-grid">{filteredCollaborations.length === 0 ? <EmptyState /> : filteredCollaborations.map((post) => <article className="collab-card" key={post.id}><div className="collab-card-head"><span>{post.category}</span><b>{post.status}</b></div><h3>{post.title}</h3><p>{post.description}</p><dl><div><dt>모집 대상</dt><dd>{post.role}</dd></div><div><dt>진행 기간</dt><dd>{post.period}</dd></div><div><dt>지역</dt><dd>{post.place}</dd></div><div><dt>작성자</dt><dd>{post.owner} · {post.business}</dd></div></dl><div className="collab-card-actions"><small>신청 {post.applicants}건</small>{post.owner === nickname ? <button onClick={() => { setActiveTab("applications"); setApplicationView("received"); }}>받은 신청 보기</button> : <button className="primary" onClick={() => requireOwner(() => submitApplication("협업", post, `${post.role} 역할로 협업을 신청합니다.`))}>협업 신청</button>}</div></article>)}</div></section>}
          </>}

          {activeTab === "collab" && <>
            <div className="community-filter-bar collab-filters"><select value={collabCategory} onChange={(event) => setCollabCategory(event.target.value)}><option>전체</option><option>공동 마케팅</option><option>공동 상품</option><option>공동 행사</option><option>콘텐츠 제작</option></select><select value={collabPlace} onChange={(event) => setCollabPlace(event.target.value)}><option>전체</option><option>연남동</option><option>마포구</option><option>서울숲</option></select><button onClick={() => requireOwner(() => setWriteModal("collab"))}>협업 모집 글 등록</button></div>
            <div className="collab-grid">{filteredCollaborations.length === 0 ? <EmptyState /> : filteredCollaborations.map((post) => <article className="collab-card" key={post.id}><div className="collab-card-head"><span>{post.category}</span><b>{post.status}</b></div><h3>{post.title}</h3><p>{post.description}</p><dl><div><dt>모집 대상</dt><dd>{post.role}</dd></div><div><dt>진행 기간</dt><dd>{post.period}</dd></div><div><dt>지역</dt><dd>{post.place}</dd></div><div><dt>작성자</dt><dd>{post.owner} · {post.business}</dd></div></dl><div className="collab-card-actions"><small>신청 {post.applicants}건</small>{post.owner === nickname ? <button onClick={() => { setActiveTab("applications"); setApplicationView("received"); }}>받은 신청 보기</button> : <button className="primary" onClick={() => requireOwner(() => submitApplication("협업", post, `${post.role} 역할로 협업을 신청합니다.`))}>협업 신청</button>}</div></article>)}</div>
          </>}

          {activeTab === "applications" && <>
            <div className="application-tabs"><button className={applicationView === "received" ? "active" : ""} onClick={() => setApplicationView("received")}>받은 신청 <b>{receivedApplications.length}</b></button><button className={applicationView === "sent" ? "active" : ""} onClick={() => setApplicationView("sent")}>보낸 신청 <b>{sentApplications.length}</b></button></div>
            <div className="community-filter-bar application-filters"><select value={applicationKindFilter} onChange={(event) => setApplicationKindFilter(event.target.value)}><option>전체</option><option>재고거래</option><option>품앗이</option><option>협업</option><option>1:1 대화</option></select><select value={applicationStatusFilter} onChange={(event) => setApplicationStatusFilter(event.target.value)}><option>전체</option><option>대기</option><option>수락</option><option>승인</option><option>거절</option></select><span>보낸 신청이 거절되면 상대방 거절로 표시됩니다.</span></div>
            <div className="application-summary"><span><small>처리 대기</small><b>{applicationView === "received" ? pendingReceivedCount : sentApplications.filter((item) => item.status === "대기").length}건</b></span><span><small>수락·승인</small><b>{visibleApplications.filter((item) => ["수락","승인"].includes(item.status)).length}건</b></span><span><small>조회 결과</small><b>{visibleApplications.length}건</b></span></div>
            <div className="application-list">{visibleApplications.length === 0 ? <EmptyState /> : visibleApplications.map((item) => {
              const roomId = item.chatRoomId || `CHAT-${item.id}`;
              const hasChat = ["수락", "승인"].includes(item.status) && chatRooms.some((room) => room.id === roomId);
              return <article key={item.id}><div className="application-kind"><span>{item.kind}</span><small>{item.createdAt}</small></div><div className="application-main"><h3>{item.targetTitle}</h3><p>{item.message}</p><small>{applicationView === "received" ? `신청자 ${item.applicant}` : `받는 사람 ${item.recipient}`}</small></div><span className={`application-status ${item.status}`}>{applicationView === "sent" && item.status === "거절" ? "상대방 거절" : item.status}</span>{applicationView === "received" && item.status === "대기" ? <div className="application-actions"><button onClick={() => updateApplication(item.id, "거절")}>거절</button><button className="primary" onClick={() => updateApplication(item.id, "수락")}>수락</button></div> : hasChat ? <button className="application-detail-button chat-open-button" onClick={() => openChatRoom(roomId)}>1:1 메시지 열기</button> : <button className="application-detail-button" onClick={() => alert(`${item.kind} 신청 상세\n\n${item.message}\n상태: ${item.status}`)}>상세</button>}</article>;
            })}</div>
          </>}

          {activeTab === "messages" && <div className="messenger-layout">
            <aside className="messenger-room-list">
              <div className="messenger-room-heading"><div><small>연결된 대화</small><h2>1:1 메시지</h2></div><b>{chatRooms.length}</b></div>
              {chatRooms.length === 0 ? <div className="messenger-empty-small"><b>아직 연결된 대화가 없습니다.</b><p>신청이 수락되면 대화방이 자동으로 생성됩니다.</p></div> : chatRooms.map((room) => {
                const other = room.participants.find((person) => person !== nickname) || room.participants[0];
                const lastMessage = room.messages[room.messages.length - 1];
                return <button key={room.id} className={`messenger-room-item ${selectedChat?.id === room.id ? "active" : ""}`} onClick={() => openChatRoom(room.id)}><span className="messenger-avatar">{other.slice(0,1)}</span><span><b>{other}</b><small>{room.kind} · {room.title}</small><em>{lastMessage?.text}</em></span><time>{room.updatedAt}</time>{room.unread > 0 && <strong>{room.unread}</strong>}</button>;
              })}
            </aside>
            <section className="messenger-conversation">
              {!selectedChat ? <div className="messenger-empty"><b>대화를 선택하세요.</b><p>왼쪽에서 연결된 사장님을 선택하면 메시지를 확인할 수 있습니다.</p></div> : <>
                <header className="messenger-conversation-head"><div><span className="messenger-avatar">{(selectedChat.participants.find((person) => person !== nickname) || selectedChat.participants[0]).slice(0,1)}</span><div><h3>{selectedChat.participants.find((person) => person !== nickname) || selectedChat.participants[0]}</h3><p>{selectedChat.kind} · {selectedChat.title}</p></div></div><div className="messenger-head-actions"><button onClick={() => { const other = selectedChat.participants.find((person) => person !== nickname) || selectedChat.participants[0]; const profile = ownerProfiles.find((owner) => owner.nickname === other) || { nickname: other, business: "연결된 사장님", industry: selectedChat.kind, career: "신청 연결", place: "커뮤니티", topics: [selectedChat.kind], intro: selectedChat.title }; setSelectedItem({ kind:"ownerProfile", data:profile }); }}>프로필 보기</button><button onClick={() => { setActiveTab("applications"); setApplicationView("received"); }}>연결 신청 보기</button></div></header>
                <div className="messenger-messages">{selectedChat.messages.map((message) => message.sender === "system" ? <div className="messenger-system" key={message.id}>{message.text}</div> : <div className={`messenger-bubble-row ${message.sender === nickname ? "mine" : "theirs"}`} key={message.id}><div className="messenger-bubble"><b>{message.sender === nickname ? "나" : message.sender}</b><p>{message.text}</p><time>{message.createdAt}</time></div></div>)}</div>
                <form className="messenger-composer" onSubmit={sendMessage}><textarea value={messageDraft} onChange={(event) => setMessageDraft(event.target.value)} placeholder="자세한 일정, 장소, 역할과 조건을 이야기해 보세요." /><button className="primary" type="submit" disabled={!messageDraft.trim()}>보내기</button></form>
              </>}
            </section>
          </div>}

          {activeTab === "benefits" && <>
            <div className="community-filter-bar benefit-filters"><select value={benefitIndustry} onChange={(event) => setBenefitIndustry(event.target.value)}><option>전체</option><option>카페</option><option>음식점</option><option>소매업</option></select><select value={benefitRegion} onChange={(event) => setBenefitRegion(event.target.value)}><option>전체</option><option>서울</option><option>경기</option><option>전국</option></select><select value={benefitStatus} onChange={(event) => setBenefitStatus(event.target.value)}><option>전체</option><option>접수 중</option><option>마감 임박</option></select><label>기준일<input type="date" value={benefitDate} onChange={(event) => setBenefitDate(event.target.value)} /></label></div>
            <div className="benefit-community-grid">{filteredBenefits.length === 0 ? <EmptyState /> : filteredBenefits.map((benefit) => <article key={benefit.id}><div><span>{benefit.status}</span><small>{benefit.region}</small></div><h3>{benefit.title}</h3><p>{benefit.summary}</p><dl><div><dt>대상</dt><dd>{benefit.category}</dd></div><div><dt>신청 기간</dt><dd>{benefit.period}</dd></div></dl><button onClick={() => setSelectedItem({ kind:"benefit", data:benefit })}>상세·신청 링크</button></article>)}</div>
          </>}

          {activeTab === "notices" && <div className="notice-community-list">{notices.filter((notice) => !keyword || notice.title.includes(keyword) || notice.content.includes(keyword)).sort((a,b) => Number(b.pinned)-Number(a.pinned)).map((notice) => <button key={notice.id} onClick={() => setSelectedItem({ kind:"notice", data:notice })}><span>{notice.pinned ? "중요" : notice.scope}</span><div><h3>{notice.title}</h3><p>{notice.content}</p><small>{notice.createdAt} · {notice.period}</small></div><b>보기 ›</b></button>)}</div>}
        </section>
      </main>

      {selectedItem && <CommunityDetailModal item={selectedItem} onClose={() => setSelectedItem(null)} onApply={() => requireOwner(() => submitApplication("재고거래", selectedItem.data))} />}
      {writeModal && <WriteModal mode={writeModal} freeBoard={freeBoard} nickname={nickname} currentDong={currentDong} currentDistrict={currentDistrict} onClose={() => setWriteModal(null)} onSubmit={addWriteItem} />}
    </div>
  );
}

function EmptyState() { return <div className="community-empty"><b>조건에 맞는 항목이 없습니다.</b><p>검색어나 필터 조건을 변경해 보세요.</p></div>; }

function CommunityDetailModal({ item, onClose, onApply }) {
  const data = item.data;
  if (item.kind === "ownerProfile") {
    return <div className="community-modal-backdrop" onMouseDown={onClose}><article className="community-modal" onMouseDown={(event) => event.stopPropagation()}><div className="community-modal-header"><span>사장님 프로필</span><button onClick={onClose}>×</button></div><h2>{data.nickname}</h2><div className="modal-meta-grid"><span><b>사업장</b>{data.business}</span><span><b>업종</b>{data.industry}</span><span><b>지역</b>{data.place}</span><span><b>운영 정보</b>{data.career}</span></div><p>{data.intro}</p><div className="owner-modal-topics">{(data.topics || []).map((topic) => <em key={topic}>{topic}</em>)}</div><div className="community-modal-actions"><button onClick={onClose}>닫기</button></div></article></div>;
  }
  return <div className="community-modal-backdrop" onMouseDown={onClose}><article className="community-modal" onMouseDown={(event) => event.stopPropagation()}><div className="community-modal-header"><span>{item.kind === "notice" ? "공지사항" : item.kind === "benefit" ? "정부 지원 혜택" : item.kind === "trade" ? "재고거래" : data.badge}</span><button onClick={onClose}>×</button></div><h2>{data.title}</h2>{item.kind === "post" && <small>{data.author} · {data.business} · {data.dong}</small>}{item.kind === "trade" && <div className="modal-meta-grid"><span><b>품목</b>{data.item}</span><span><b>수량</b>{data.quantity}</span><span><b>가격</b>{data.price}</span><span><b>위치</b>{data.place}</span></div>}{item.kind === "benefit" && <div className="modal-meta-grid"><span><b>대상 업종</b>{data.category}</span><span><b>지역</b>{data.region}</span><span><b>기간</b>{data.period}</span><span><b>상태</b>{data.status}</span></div>}<p>{data.summary || data.description || data.content}</p><div className="community-modal-actions"><button onClick={onClose}>닫기</button>{item.kind === "trade" && <button className="primary" onClick={onApply}>거래 신청</button>}{item.kind === "benefit" && <button className="primary" onClick={() => alert(`원문 링크: ${data.link}`)}>공고 링크 확인</button>}</div></article></div>;
}

function WriteModal({ mode, freeBoard, nickname, currentDong, currentDistrict, onClose, onSubmit }) {
  const [form, setForm] = useState({ title:"", content:"", type:"제공", item:"", quantity:"", price:"", date:"2026-06-13", time:"14:00~17:00", task:"매장 운영 지원", reward:"시간 교환", category:"공동 마케팅", role:"참여 사업장 2곳", startDate:"2026-06-20", endDate:"2026-07-20", place:currentDistrict });
  const submit = (event) => { event.preventDefault(); if (!form.title.trim() || !form.content.trim()) return alert("제목과 내용을 입력하세요."); if (mode === "collab" && form.startDate > form.endDate) return alert("협업 종료일은 시작일보다 빠를 수 없습니다."); onSubmit(form); };
  const title = mode === "trade" ? "재고거래 등록" : mode === "mutual" ? "품앗이 요청 등록" : mode === "collab" ? "협업 모집 글 등록" : freeBoard === "industry" ? "업종별 게시글 작성" : freeBoard === "local" ? "지역 게시글 작성" : "자유게시글 작성";
  return <div className="community-modal-backdrop" onMouseDown={onClose}><form className="community-modal write-modal" onSubmit={submit} onMouseDown={(event) => event.stopPropagation()}><div className="community-modal-header"><div><small>{nickname} · {currentDong}</small><h2>{title}</h2></div><button type="button" onClick={onClose}>×</button></div><label>제목<input value={form.title} onChange={(event) => setForm({...form,title:event.target.value})} placeholder="제목을 입력하세요." /></label>{mode === "trade" && <><div className="write-grid"><label>구분<select value={form.type} onChange={(event) => setForm({...form,type:event.target.value})}><option>제공</option><option>요청</option></select></label><label>품목명<input value={form.item} onChange={(event) => setForm({...form,item:event.target.value})} /></label></div><div className="write-grid"><label>수량<input value={form.quantity} onChange={(event) => setForm({...form,quantity:event.target.value})} /></label><label>가격<input value={form.price} onChange={(event) => setForm({...form,price:event.target.value})} placeholder="무료 또는 협의" /></label></div></>}{mode === "mutual" && <><div className="write-grid"><label>필요 날짜<input type="date" value={form.date} onChange={(event) => setForm({...form,date:event.target.value})} /></label><label>시간<input value={form.time} onChange={(event) => setForm({...form,time:event.target.value})} /></label></div><div className="write-grid"><label>업무 유형<input value={form.task} onChange={(event) => setForm({...form,task:event.target.value})} /></label><label>교환 방식<input value={form.reward} onChange={(event) => setForm({...form,reward:event.target.value})} /></label></div></>}{mode === "collab" && <><div className="write-grid"><label>협업 분야<select value={form.category} onChange={(event) => setForm({...form,category:event.target.value})}><option>공동 마케팅</option><option>공동 상품</option><option>공동 행사</option><option>콘텐츠 제작</option><option>기타</option></select></label><label>모집 대상<input value={form.role} onChange={(event) => setForm({...form,role:event.target.value})} placeholder="예: 카페 2곳, 촬영 가능한 사장님 1명" /></label></div><div className="write-grid"><label>시작일<input type="date" value={form.startDate} onChange={(event) => setForm({...form,startDate:event.target.value})} /></label><label>종료일<input type="date" value={form.endDate} min={form.startDate} onChange={(event) => setForm({...form,endDate:event.target.value})} /></label></div><label>협업 지역<input value={form.place} onChange={(event) => setForm({...form,place:event.target.value})} /></label></>}<label>상세 내용<textarea value={form.content} onChange={(event) => setForm({...form,content:event.target.value})} placeholder="진행 방식, 역할 분담, 비용과 일정 등 상세 내용을 입력하세요." /></label><div className="write-note">작성자 이름 대신 닉네임 <b>{nickname}</b>이 표시됩니다. 신청이 들어오면 <b>신청 관리</b>에서 수락하거나 거절할 수 있습니다.</div><div className="community-modal-actions"><button type="button" onClick={onClose}>취소</button><button className="primary" type="submit">등록</button></div></form></div>;
}
