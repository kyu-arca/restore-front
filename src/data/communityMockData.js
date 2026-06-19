export const communityTabs = [
  { key: "free", label: "자유게시판" },
  { key: "trade", label: "재고거래" },
  { key: "collab", label: "협업" },
  { key: "applications", label: "내가 작성한 글 목록" },
  { key: "messages", label: "다이렉트 채팅방" },
];

export const freeBoards = [
  { key: "all", label: "전체 게시글" },
  { key: "industry", label: "내 업종" },
  { key: "local", label: "내 지역" },
];

export const postsSeed = [
  { id:"POST-001", board:"industry", industry:"카페", badge:"카페 사장님", title:"평일 오후 방문객을 늘린 프로모션 사례 공유합니다.", author:"연남커피지기", business:"리본카페 연남점", district:"마포구", dong:"연남동", createdAt:"10분 전", views:142, comments:18, likes:31, summary:"오후 2시부터 5시까지 디저트 세트를 운영했더니 평일 매출이 개선됐습니다. 운영 방식과 결과를 정리했습니다." },
  { id:"POST-002", board:"industry", industry:"카페", badge:"카페 사장님", title:"우유 단가가 올랐을 때 라떼 원가를 조정한 방법", author:"라떼연구소", business:"모어댄커피", district:"마포구", dong:"연남동", createdAt:"45분 전", views:198, comments:24, likes:39, summary:"사이즈와 옵션 구성을 바꾸고 공급처를 비교하면서 가격 인상 폭을 줄인 과정을 공유합니다." },
  { id:"POST-003", board:"industry", industry:"미용실", badge:"미용실 사장님", title:"예약 취소율을 낮춘 안내 메시지 문구 공유", author:"살롱봄", business:"봄헤어", district:"광진구", dong:"화양동", createdAt:"1시간 전", views:235, comments:27, likes:44, summary:"예약 하루 전 확인 메시지와 취소 규정을 간결하게 정리해 노쇼가 줄었습니다." },
  { id:"POST-004", board:"local", industry:"카페", badge:"연남동", title:"이번 주말 경의선숲길 행사로 차량 통제가 예정되어 있습니다.", author:"골목알리미", business:"연남상권 알림", district:"마포구", dong:"연남동", createdAt:"2시간 전", views:418, comments:11, likes:22, summary:"토요일 오후 일부 구간 차량 통제가 예정되어 있어 배달 및 입고 일정 조정이 필요합니다." },
  { id:"POST-005", board:"local", industry:"음식점", badge:"연남동", title:"홍대입구역 인근 공동 방역 일정 확인하세요.", author:"연남밥상", business:"연남밥상", district:"마포구", dong:"연남동", createdAt:"어제", views:164, comments:8, likes:18, summary:"다음 주 화요일 오전 골목 공동 방역이 예정되어 있어 오픈 준비 시간을 조정할 수 있습니다." },
  { id:"POST-006", board:"all", industry:"소매업", badge:"자유", title:"카드 수수료 정산 내역 확인할 때 보는 항목", author:"문구사장", business:"연남문구", district:"마포구", dong:"연남동", createdAt:"어제", views:287, comments:19, likes:26, summary:"매입사 수수료, 정산 예정일과 환불 반영 시점을 확인하는 순서를 정리했습니다." },
];

export const tradePostsSeed = [
  { id:"TRADE-001", type:"제공", title:"미개봉 바닐라 시럽 3병 제공합니다.", item:"바닐라 시럽", quantity:"3병", price:"무료 나눔", status:"모집 중", distanceKm:.35, owner:"연남커피지기", business:"리본카페 연남점", place:"연남동", createdAt:"25분 전", description:"메뉴 개편으로 남은 미개봉 상품입니다. 유통기한과 보관 상태를 확인한 뒤 거래할 수 있습니다." },
  { id:"TRADE-002", type:"요청", title:"이번 주 사용할 12온스 종이컵 200개를 요청합니다.", item:"12온스 종이컵", quantity:"200개", price:"협의", status:"모집 중", distanceKm:.62, owner:"모어사장", business:"모어댄커피", place:"연남동", createdAt:"3시간 전", description:"배송 지연으로 이번 주 사용할 컵이 부족합니다. 가까운 거리에서 직접 수령 가능합니다." },
  { id:"TRADE-003", type:"제공", title:"냉동 크루아상 생지 30개 판매합니다.", item:"크루아상 생지", quantity:"30개", price:"20,000원", status:"예약 중", distanceKm:1.2, owner:"디어대표", business:"디어모먼트", place:"송정동", createdAt:"어제", description:"발주 수량 착오로 남은 상품입니다. 냉동 상태로 보관 중입니다." },
  { id:"TRADE-004", type:"제공", title:"카페용 빨대 500개 제공합니다.", item:"일회용 빨대", quantity:"500개", price:"5,000원", status:"모집 중", distanceKm:4.8, owner:"온더웨이", business:"카페 온더웨이", place:"화양동", createdAt:"어제", description:"포장 규격을 변경하면서 남은 미사용 상품입니다." },
  { id:"TRADE-005", type:"요청", title:"테이크아웃 봉투 300장을 구합니다.", item:"종이 봉투", quantity:"300장", price:"협의", status:"모집 중", distanceKm:8.7, owner:"꽃길대표", business:"서울꽃집", place:"왕십리동", createdAt:"2일 전", description:"행사 포장에 사용할 무지 종이 봉투를 찾고 있습니다." },
];

export const ownerProfiles = [
  { id:"OWNER-001", nickname:"카페선배", business:"카페 온더웨이", industry:"카페", career:"운영 8년", place:"마포구", topics:["원가 관리","단골 고객"], intro:"작은 카페 운영과 원가 개선 경험을 나눕니다." },
  { id:"OWNER-002", nickname:"살롱봄", business:"봄헤어", industry:"미용실", career:"운영 11년", place:"광진구", topics:["예약 관리","직원 교육"], intro:"예약제 매장의 노쇼와 직원 스케줄 운영을 도와드립니다." },
  { id:"OWNER-003", nickname:"꽃길대표", business:"서울꽃집", industry:"꽃집", career:"운영 6년", place:"마포구", topics:["시즌 상품","SNS 홍보"], intro:"기념일 상품 구성과 SNS 촬영 노하우를 공유합니다." },
];


export const collaborationPostsSeed = [
  { id:"COLLAB-001", category:"공동 마케팅", title:"연남동 디저트 지도 공동 제작할 매장을 모집합니다.", role:"지도 참여 매장 4곳", period:"2026-06-18 ~ 2026-07-05", place:"연남동", owner:"리본사장", business:"리본카페 연남점", status:"모집 중", applicants:2, description:"참여 매장의 대표 메뉴를 한 장의 지도로 제작해 각 매장과 SNS에서 함께 홍보하려고 합니다." },
  { id:"COLLAB-002", category:"공동 상품", title:"꽃집과 카페가 함께 만드는 여름 선물 세트 파트너를 찾습니다.", role:"꽃집 또는 소품점 1곳", period:"2026-07-01 ~ 2026-08-15", place:"마포구", owner:"온더웨이", business:"카페 온더웨이", status:"모집 중", applicants:1, description:"음료 쿠폰과 미니 꽃다발을 결합한 선물 세트를 기획하고 판매 채널을 함께 운영합니다." },
  { id:"COLLAB-003", category:"공동 행사", title:"주말 플리마켓 부스를 함께 운영할 사장님을 구합니다.", role:"현장 운영 파트너 2명", period:"2026-06-27 ~ 2026-06-28", place:"서울숲", owner:"꽃길대표", business:"서울꽃집", status:"협의 중", applicants:3, description:"부스 비용과 운영 시간을 나누고 각 매장의 상품을 함께 판매하는 방식입니다." },
];

export const applicationSeed = [
  { id:"APP-001", kind:"협업", targetId:"COLLAB-001", targetTitle:"연남동 디저트 지도 공동 제작할 매장을 모집합니다.", applicant:"꽃길대표", recipient:"리본사장", message:"서울꽃집의 시즌 상품과 함께 지도 제작 참여 가능 여부를 문의드립니다.", status:"문의 중", createdAt:"오늘 10:20" },
  { id:"APP-002", kind:"협업", targetId:"COLLAB-001", targetTitle:"연남동 디저트 지도 공동 제작할 매장을 모집합니다.", applicant:"연남밥상", recipient:"리본사장", message:"점심 메뉴 쿠폰을 함께 제공하는 방식이 가능한지 먼저 문의드립니다.", status:"문의 중", createdAt:"어제 18:40" },
  { id:"APP-003", kind:"재고거래", targetId:"TRADE-MY-001", targetTitle:"공동 구매한 원두 5kg를 나눕니다.", applicant:"모어사장", recipient:"리본사장", message:"2kg 거래 가능 여부와 제품 상태를 확인하고 싶습니다. 오늘 오후 방문 가능합니다.", status:"완료", createdAt:"2026-06-10", chatRoomId:"CHAT-APP-003" },
  { id:"APP-005", kind:"협업", targetId:"COLLAB-002", targetTitle:"꽃집과 카페가 함께 만드는 여름 선물 세트 파트너를 찾습니다.", applicant:"리본사장", recipient:"온더웨이", message:"카페 쿠폰 구성을 함께 논의할 수 있는지 문의드립니다.", status:"거절", createdAt:"어제 15:35" },
];

export const chatRoomSeed = [
  {
    id:"CHAT-APP-003",
    applicationId:"APP-003",
    kind:"재고거래",
    title:"공동 구매한 원두 5kg를 나눕니다.",
    participants:["리본사장","모어사장"],
    unread:1,
    updatedAt:"오늘 11:24",
    messages:[
      { id:"MSG-001", sender:"system", text:"문의 후 거래 조건을 확인하는 1:1 대화방입니다.", createdAt:"2026-06-10 16:20" },
      { id:"MSG-002", sender:"모어사장", text:"안녕하세요. 오늘 오후 4시쯤 방문해도 괜찮을까요?", createdAt:"오늘 11:24" },
    ],
  },
];

export const heroCopy = {
  free: ["사장님들이 함께 만드는 자유게시판", "운영 경험과 고민을 편하게 나누세요.", "전체 이야기와 내 업종·내 지역에 맞는 게시글을 구분해 확인할 수 있습니다."],
  trade: ["위치 기반 재고거래", "남는 재고는 나누고, 필요한 재고는 요청하세요.", "사용자가 직접 거래 반경을 설정하며 최대 10km 안의 사업장을 조회합니다."],
  collab: ["협업", "같이 만들고 함께 홍보할 일을 찾으세요.", "공동 마케팅, 공동 상품, 공동 행사처럼 함께 진행할 협업 글을 확인합니다."],
  applications: ["내가 작성한 글 목록", "문의한 글과 내 글에 들어온 문의를 확인하세요.", "신청 없이 먼저 대화하고, 글 작성자가 예약 중·진행 중·확정·완료 상태로 변경합니다."],
  messages: ["사장님 다이렉트 채팅방", "문의한 상대와 자세한 조건을 대화하세요.", "재고거래는 제품 상태와 사진, 협업은 역할과 일정을 확정 전 조율할 수 있습니다."],
  benefits: ["관리자가 선별한 지원 정보", "신청 가능한 정부 지원 혜택을 확인하세요.", "대상 업종, 지역과 신청 기간을 확인한 뒤 원문 공고로 이동할 수 있습니다."],
  notices: ["re:store 운영 공지", "서비스 변경과 운영 안내를 확인하세요.", "커뮤니티 회원은 운영 공지와 변경 사항을 이곳에서 확인할 수 있습니다."],
};
