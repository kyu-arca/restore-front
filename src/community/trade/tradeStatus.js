export const TRADE_STATUS_LABEL = {
  OPEN: "판매중",
  RESERVED: "예약중",
  COMPLETED: "거래완료",
};

const TRADE_STATUS_CLASS_BY_LABEL = {
  "모집 중": "open",
  판매중: "open",
  "예약 중": "reserved",
  예약중: "reserved",
  "거래 중": "reserved",
  완료: "completed",
  거래완료: "completed",
};

export function getTradeStatusLabel(post) {
  if (post?.tradeStatus && TRADE_STATUS_LABEL[post.tradeStatus]) {
    return TRADE_STATUS_LABEL[post.tradeStatus];
  }
  return post?.status || "판매중";
}

export function getTradeStatusClassName(post) {
  if (post?.tradeStatus) {
    return post.tradeStatus.toLowerCase();
  }
  return TRADE_STATUS_CLASS_BY_LABEL[post?.status] || "open";
}
