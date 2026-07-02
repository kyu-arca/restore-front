// 커뮤니티 화면에서 사용하는 게시판/거래/협업 더미데이터입니다.

export const tabItems = [
  ["all", "전체글"],
  ["free", "자유게시판"],
  ["trade", "재고거래게시판"],
  ["collab", "협업게시판"],
  ["applications", "내가 작성한 글 목록"],
  ["messages", "다이렉트 채팅방"],
];

export function uniquePostsById(posts) {
  const seen = new Set();
  return posts.filter((post) => {
    if (!post?.id || seen.has(post.id)) return false;
    seen.add(post.id);
    return true;
  });
}

export function ownedPostsWithFallback(posts, nickname) {
  const mine = posts.filter((post) => (post.owner || post.author) === nickname);
  return uniquePostsById(mine.length > 0 ? mine : posts.slice(0, 1));
}

export const initialFreePosts = [
  { id:"FREE-001", board:"자유글", type:"정보공유", industry:"카페", district:"마포구", dong:"연남동", title:"평일 오후 방문객을 늘린 프로모션 사례 공유합니다.", author:"연남커피지기", business:"리본카페 연남점", createdAt:"10분 전", summary:"오후 2시부터 5시까지 디저트 세트를 운영한 사례를 공유합니다.", content:"디저트 세트를 너무 복잡하게 구성하지 않고 대표 메뉴 2개만 묶었습니다. 손님이 고민할 시간을 줄이고 주문 흐름을 단순하게 만드는 것이 목적이었습니다. 적용 전후 매출은 아직 더 확인 중이라 단정하지는 않습니다.", likes:31, views:142, comments:[{ id:"C-1", author:"라떼연구소", business:"모어댄커피", time:"8분 전", text:"저희도 오후 시간대가 약해서 참고해보겠습니다." }, { id:"C-2", author:"골목알리미", business:"연남상권 알림", time:"5분 전", text:"행사 있는 주말에는 더 잘 맞을 것 같아요." }], image:"https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=520&q=60" },
  { id:"FREE-002", board:"자유글", type:"일상", industry:"카페", district:"마포구", dong:"연남동", title:"우유 단가가 올랐을 때 라떼 원가를 조정한 방법", author:"라떼연구소", business:"모어댄커피", createdAt:"45분 전", summary:"사이즈와 옵션 구성을 바꾸고 공급처를 비교하면서 가격 인상 폭을 줄인 과정을 공유합니다.", content:"라떼 메뉴만 가격을 올리기보다 옵션 구성을 조정했습니다. 고객 반응은 아직 더 확인이 필요합니다.", likes:39, views:198, comments:[{ id:"C-3", author:"카페선배", business:"카페 온더웨이", time:"30분 전", text:"옵션 조정 방식이 현실적인 것 같습니다." }] },
  { id:"FREE-003", board:"자유글", type:"후기", industry:"미용실", district:"광진구", dong:"화양동", title:"예약 취소율을 낮춘 안내 메시지 문구 공유", author:"살롱봄", business:"봄헤어", createdAt:"1시간 전", summary:"예약 하루 전 확인 메시지와 취소 규정을 간결하게 정리해 노쇼를 줄인 사례입니다.", content:"예약 하루 전 안내와 당일 변경 가능 시간을 함께 보냈습니다. 실제 효과는 기간을 더 두고 확인 중입니다.", likes:44, views:235, comments:[] },
  { id:"FREE-004", board:"자유글", type:"질문", industry:"카페", district:"성동구", dong:"성수동", title:"성수동 카페 사장님들 우천 시 매출 흐름 어때요?", author:"드롭준", business:"블렌어", createdAt:"어제", summary:"비 오는 날 포장 주문과 매장 주문 비중이 많이 달라지는지 궁금합니다.", content:"저희는 우천일에 배달앱 주문은 늘지만 객단가가 낮아지는 흐름이 있습니다. 다른 매장 사례도 궁금합니다.", likes:18, views:156, comments:[{ id:"C-4", author:"서울숲로스터", business:"숲길커피", time:"어제", text:"저희는 오전 포장이 오히려 늘었습니다." }] },
];

export const initialTradePosts = [
  { id:"TRADE-001", type:"제공", title:"미개봉 바닐라 시럽 3병 제공합니다.", item:"바닐라 시럽", quantity:"3병", price:"무료 나눔", status:"모집 중", distanceKm:.35, owner:"연남커피지기", business:"리본카페 연남점", place:"연남동", createdAt:"25분 전", description:"메뉴 개편으로 남은 미개봉 상품입니다. 유통기한과 보관 상태를 확인한 뒤 거래할 수 있습니다.", inquiries:2, image:"https://images.unsplash.com/photo-1589733955941-5eeaf752f6dd?auto=format&fit=crop&w=520&q=60" },
  { id:"TRADE-002", type:"요청", title:"12온스 종이컵 200개를 요청합니다.", item:"12온스 종이컵", quantity:"200개", price:"협의", status:"모집 중", distanceKm:.62, owner:"모어사장", business:"모어댄커피", place:"연남동", createdAt:"3시간 전", description:"배송 지연으로 이번 주 사용할 컵이 부족합니다. 가까운 거리에서 직접 수령 가능합니다.", inquiries:1 },
  { id:"TRADE-003", type:"제공", title:"냉동 크루아상 생지 30개 판매합니다.", item:"크루아상 생지", quantity:"30개", price:"20,000원", status:"예약 중", distanceKm:1.2, owner:"디어대표", business:"디어모먼트", place:"송정동", createdAt:"어제", description:"발주 수량 착오로 남은 상품입니다. 냉동 상태로 보관 중입니다.", inquiries:4, image:"https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=520&q=60" },
];

export const initialCollabPosts = [
  { id:"COLLAB-001", type:"공동 마케팅", title:"연남동 디저트 지도 공동 제작할 매장을 모집합니다.", role:"지도 참여 매장 4곳", period:"2026-06-18 ~ 2026-07-05", place:"연남동", owner:"리본사장", business:"리본카페 연남점", status:"모집 중", inquiries:2, description:"참여 매장의 대표 메뉴를 한 장의 지도로 제작해 각 매장과 SNS에서 함께 홍보하려고 합니다." },
  { id:"COLLAB-002", type:"공동 상품", title:"꽃집과 카페가 함께 만드는 여름 선물 세트 파트너를 찾습니다.", role:"꽃집 또는 소품점 1곳", period:"2026-07-01 ~ 2026-08-15", place:"마포구", owner:"온더웨이", business:"카페 온더웨이", status:"모집 중", inquiries:1, description:"음료 쿠폰과 미니 꽃다발을 결합한 선물 세트를 기획하고 판매 채널을 함께 운영합니다." },
  { id:"COLLAB-003", type:"공동 행사", title:"주말 플리마켓 부스를 함께 운영할 사장님을 구합니다.", role:"현장 운영 파트너 2명", period:"2026-06-27 ~ 2026-06-28", place:"서울숲", owner:"꽃길대표", business:"서울꽃집", status:"협의 중", inquiries:3, description:"부스 비용과 운영 시간을 나누고 각 매장의 상품을 함께 판매하는 방식입니다." },
];


export const myPostTabs = [
  ["posts", "작성글"],
  ["comments", "작성댓글"],
  ["commented", "댓글단 글"],
  ["liked", "좋아요한 글"],
];

export const ownedPostStatusOptions = {
  trade: ["모집 중", "예약 중", "거래 중", "완료", "취소"],
  collab: ["모집 중", "문의 중", "진행 중", "확정", "완료", "취소"],
};

/* =========================================================
   협업 신청 내역
   ========================================================= */

export const receivedApplications = [
  {
    id: "APP-001",
    postId: "COLLAB-001",
    title: "연남동 디저트 지도 공동 제작",
    applicant: "카페하루",
    business: "카페하루",
    createdAt: "10분 전",
    status: "대기",
    message: "SNS 홍보 경험이 있어 함께 참여하고 싶습니다."
  },
  {
    id: "APP-002",
    postId: "COLLAB-003",
    title: "주말 플리마켓 공동 운영",
    applicant: "플라워온",
    business: "플라워온",
    createdAt: "어제",
    status: "승인",
    message: "플리마켓 운영 경험이 있습니다."
  }
];

export const sentApplications = [
  {
    id: "APP-101",
    postId: "COLLAB-002",
    title: "여름 선물세트 공동 제작",
    targetBusiness: "카페 온더웨이",
    createdAt: "2시간 전",
    status: "대기",
    message: "꽃다발을 함께 구성하고 싶습니다."
  },
  {
    id: "APP-102",
    postId: "COLLAB-001",
    title: "연남동 디저트 지도",
    targetBusiness: "리본카페 연남점",
    createdAt: "3일 전",
    status: "거절",
    message: "디저트 메뉴를 함께 소개하고 싶습니다."
  }
];
