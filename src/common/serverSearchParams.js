const POINT_CATEGORY_BY_FILTER = {
  usage: "USE",
  charge: "CHARGE",
  refund: "REFUND",
  사용: "USE",
  충전: "CHARGE",
  환불: "REFUND",
};

const PAYMENT_STATUS_BY_FILTER = {
  결제완료: "PAID",
  "결제 완료": "PAID",
  PAID: "PAID",
  입금확인중: "READY",
  "입금 확인중": "READY",
  READY: "READY",
  결제취소: "CANCELLED",
  "결제 취소": "CANCELLED",
  CANCELLED: "CANCELLED",
  환불완료: "REFUNDED",
  "환불 완료": "REFUNDED",
  REFUNDED: "REFUNDED",
  결제실패: "FAILED",
  "결제 실패": "FAILED",
  FAILED: "FAILED",
};

const INQUIRY_STATUS_BY_FILTER = {
  접수: "PENDING",
  PENDING: "PENDING",
  "처리 중": "IN_PROGRESS",
  IN_PROGRESS: "IN_PROGRESS",
  답변완료: "COMPLETED",
  "답변 완료": "COMPLETED",
  COMPLETED: "COMPLETED",
};

const INQUIRY_TYPE_BY_FILTER = {
  "가입 전 문의": "PRE_SIGNUP",
  PRE_SIGNUP: "PRE_SIGNUP",
  "서비스 이용": "SERVICE",
  SERVICE: "SERVICE",
  "포인트·결제": "PAYMENTS",
  PAYMENTS: "PAYMENTS",
  "장부·데이터 연동": "DATA",
  DATA: "DATA",
  "AI 진단": "AI",
  AI: "AI",
  "커뮤니티 신고": "COMMUNITY",
  COMMUNITY: "COMMUNITY",
  기타: "ETC",
  ETC: "ETC",
};

const MEMBER_STATUS_BY_FILTER = {
  정상: "ACTIVE",
  ACTIVE: "ACTIVE",
  정지: "SUSPENDED",
  SUSPENDED: "SUSPENDED",
  탈퇴: "WITHDRAWN",
  WITHDRAWN: "WITHDRAWN",
};

function normalizeKeyword(keyword) {
  return String(keyword || "").trim();
}

function compactSearchParams(params) {
  return Object.fromEntries(
    Object.entries(params).filter(([, value]) => {
      return (
        value !== "" && value !== null && value !== undefined && value !== "all"
      );
    }),
  );
}

export function buildPointHistorySearchParams({
  page,
  size,
  keyword,
  historyType,
  category,
  startDate,
  endDate,
} = {}) {
  return compactSearchParams({
    page,
    size,
    keyword: normalizeKeyword(keyword),
    category: category || POINT_CATEGORY_BY_FILTER[historyType],
    startDate,
    endDate,
  });
}

export function buildPaymentSearchParams({
  page,
  size,
  keyword,
  status,
  startDate,
  endDate,
} = {}) {
  return compactSearchParams({
    page,
    size,
    keyword: normalizeKeyword(keyword),
    status: PAYMENT_STATUS_BY_FILTER[status] || status,
    startDate,
    endDate,
  });
}

export function buildInquirySearchParams({
  page,
  size,
  keyword,
  status,
  type,
  startDate,
  endDate,
} = {}) {
  return compactSearchParams({
    page,
    size,
    keyword: normalizeKeyword(keyword),
    status: INQUIRY_STATUS_BY_FILTER[status] || status,
    type: INQUIRY_TYPE_BY_FILTER[type] || type,
    startDate,
    endDate,
  });
}

export function buildMemberSearchParams({
  page,
  size,
  keyword,
  status,
  role,
} = {}) {
  return compactSearchParams({
    page,
    size,
    keyword: normalizeKeyword(keyword),
    status: MEMBER_STATUS_BY_FILTER[status] || status,
    role,
  });
}
