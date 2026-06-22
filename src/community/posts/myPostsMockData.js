import { myPostTabs, ownedPostStatusOptions } from "../communityMockData";

export const myPostsSeed = {
  free: [
    { id:"FREE-MY-1", title:"아침 시간대 손님 흐름이 줄었을 때 기록하는 방법", type:"자유게시판", date:"2026.06.17", status:"게시 중", comments:8, report:"없음" },
    { id:"FREE-MY-2", title:"성수동 카페 사장님들 우천 시 매출 어때요?", type:"자유게시판", date:"2026.06.11", status:"게시 중", comments:12, report:"없음" },
  ],
  trade: [
    { id:"TRADE-MY-1", title:"원두 보관통 3개 재고거래", type:"재고거래", date:"2026.06.14", status:"문의 중", comments:3, report:"없음", body:"원두 보관통 3개 상태 확인 후 거래 가능합니다." },
    { id:"TRADE-MY-2", title:"테이크아웃 컵홀더 소량 나눔", type:"재고거래", date:"2026.06.04", status:"완료", comments:5, report:"없음", body:"컵홀더 소량 나눔 완료했습니다." },
  ],
  collab: [
    { id:"COLLAB-MY-1", title:"근처 꽃집과 시즌 세트 협업 모집", type:"협업", date:"2026.06.09", status:"모집 중", comments:4, report:"검토 1건", body:"카페 쿠폰과 꽃다발을 묶은 시즌 세트 협업을 모집합니다." },
  ],
};


export const myPostsTabs = myPostTabs;


export const myPostsStatusOptions = ownedPostStatusOptions;
