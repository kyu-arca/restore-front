export const TRADE_STATUS_LABEL = {
  OPEN: "모집중",
  RESERVED: "예약중",
  COMPLETED: "거래완료",
  CANCELLED: "취소됨",
  CLOSED: "마감",
};

const TRADE_STATUS_CLASS_BY_LABEL = {
  "모집 중": "open",
  모집중: "open",
  "예약 중": "reserved",
  예약중: "reserved",
  "거래 중": "reserved",
  완료: "completed",
  거래완료: "completed",
  취소: "cancelled",
  취소됨: "cancelled",
  마감: "closed",
};

export function normalizeTradeStatus(value) {
  const raw = String(value ?? "").trim();
  if (!raw) return "OPEN";
  const code = raw.toUpperCase();
  if (TRADE_STATUS_LABEL[code]) return code;
  return raw;
}

export function getTradeStatusLabel(postOrStatus) {
  const raw =
    typeof postOrStatus === "object" && postOrStatus !== null
      ? postOrStatus.tradeStatus ?? postOrStatus.status
      : postOrStatus;
  const normalized = normalizeTradeStatus(raw);
  return TRADE_STATUS_LABEL[normalized] ?? String(raw || "모집중");
}

export function getTradeStatusClassName(postOrStatus) {
  const raw =
    typeof postOrStatus === "object" && postOrStatus !== null
      ? postOrStatus.tradeStatus ?? postOrStatus.status
      : postOrStatus;
  const normalized = normalizeTradeStatus(raw);
  if (TRADE_STATUS_LABEL[normalized]) return normalized.toLowerCase();
  return TRADE_STATUS_CLASS_BY_LABEL[String(raw || "")] || "open";
}
