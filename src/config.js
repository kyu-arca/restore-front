export const ROUTE_PATHS = {
  home: "/",
  login: "/login",
  oauth2Success: "/auth/oauth2/success",
  oauth2Failure: "/auth/oauth2/failure",
  signup: "/signup",
  passwordReset: "/password-reset",
  support: "/support",
  notices: "/notices",
  benefits: "/benefits",
  guide: "/guide",
  terms: "/terms",
  privacy: "/privacy",
  community: "/community/*",
  admin: "/admin/*",
  app: "/app/*",
};

export default ROUTE_PATHS;

export const ownerMenuConfig = [
  { key: "dashboard", label: "대시보드" },
  {
    key: "diagnosisPlan",
    label: "진단 및 계획",
    children: [
      { key: "diagnosis-start", label: "진단 및 계획 생성하기" },
      { key: "diagnosis-history", label: "진단 이력 조회" },
      { key: "plan-history", label: "계획 이력 조회" },
    ],
  },
  {
    key: "performanceGroup",
    label: "성과 확인",
    children: [
      { key: "performance", label: "성과 확인하기" },
      { key: "performance-history", label: "성과 확인 이력" },
    ],
  },
  {
    key: "business",
    label: "사업장 관리",
    children: [
      { key: "business-list", label: "사업장 목록" },
      { key: "business-register", label: "사업장 등록" },
    ],
  },
  {
    key: "ledgerGroup",
    label: "장부 관리",
    children: [
      { key: "ledger-main", label: "장부 메인" },
      { key: "ledger-sales", label: "매출 입력·내역" },
      { key: "ledger-expense", label: "지출 입력·내역" },
      { key: "waste-list", label: "손실 입력·내역" },
    ],
  },
  { key: "product-list", label: "상품 관리" },
  {
    key: "marketGroup",
    label: "상권 분석",
    children: [
      { key: "market", label: "상권 분석" },
      { key: "market-history", label: "상권분석 이력 조회" },
    ],
  },
  { key: "point", label: "포인트 관리" },
  { key: "account-profile", label: "마이페이지" },
];

export const communityMenuConfig = [
  { key: "free", label: "자유게시판" },
  { key: "trade", label: "재고거래" },
  { key: "collaboration", label: "협업" },
  { key: "my-posts", label: "내가 작성한 글 목록" },
  { key: "chat", label: "다이렉트 채팅방" },
];

export const adminMenuConfig = [
  { key: "admin-dashboard", label: "관리자 대시보드" },
  { key: "admin-members", label: "회원 관리" },
  { key: "admin-notices", label: "공지사항 & FAQ 관리" },
  { key: "admin-benefits", label: "정부 지원 혜택 관리" },
  { key: "admin-board", label: "게시판 관리" },
];

export const publicNavConfig = [
  { key: "features", label: "주요 기능", path: "/#features" },
  { key: "notices", label: "공지사항", path: "/notices" },
  { key: "support", label: "고객센터", path: "/support" },
];

export const userPublicNavConfig = [
  { key: "features", label: "주요 기능", path: "/#features" },
  { key: "notices", label: "공지사항", path: "/notices" },
  { key: "benefits", label: "정부 지원 혜택", path: "/benefits" },
  { key: "support", label: "고객센터", path: "/support" },
];
