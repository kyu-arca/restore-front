export const defaultNotices = [
  {
    id: "NOT-001",
    title: "re:store 서비스 이용 안내",
    scope: "전체",
    pinned: true,
    createdAt: "2026.06.10",
    period: "상시",
    content: "장부 입력, AI 진단, 실행 계획과 커뮤니티 기능의 화면 흐름을 확인할 수 있습니다.",
  },
  {
    id: "NOT-002",
    title: "AI 진단 요청 화면 개선 안내",
    scope: "회원",
    pinned: false,
    createdAt: "2026.06.08",
    period: "2026.06.08 ~ 2026.06.30",
    content: "분석 기간별 더미 데이터와 실행 계획 생성 흐름이 개선되었습니다.",
  },
  {
    id: "NOT-003",
    title: "커뮤니티 운영 정책 안내",
    scope: "전체",
    pinned: false,
    createdAt: "2026.06.05",
    period: "상시",
    content: "거래 제한 품목, 신고 처리 기준과 게시글 작성 원칙을 확인해 주세요.",
  },
];

export const defaultBenefits = [
  {
    id: "BEN-001",
    title: "소상공인 디지털 전환 지원사업",
    category: "전 업종",
    region: "서울",
    period: "2026.06.01 ~ 2026.07.15",
    status: "접수 중",
    link: "https://example.com/support/digital",
    summary: "POS·온라인 판매·경영 관리 도구 도입 비용 일부를 지원하는 예시 공고입니다.",
  },
  {
    id: "BEN-002",
    title: "골목상권 경영개선 지원",
    category: "음식점·카페",
    region: "서울 성동구",
    period: "2026.06.10 ~ 2026.06.28",
    status: "마감 임박",
    link: "https://example.com/support/local",
    summary: "상권 환경 개선과 홍보 콘텐츠 제작을 지원하는 예시 공고입니다.",
  },
  {
    id: "BEN-003",
    title: "1인 소상공인 고용보험료 지원",
    category: "전 업종",
    region: "전국",
    period: "2026.01.01 ~ 예산 소진 시",
    status: "접수 중",
    link: "https://example.com/support/insurance",
    summary: "고용보험 가입 소상공인의 보험료 일부를 지원하는 예시 공고입니다.",
  },
];

export const defaultInquiries = [
  {
    id: "INQ-001",
    type: "서비스 이용",
    title: "사업장을 추가 등록하는 방법이 궁금합니다.",
    content: "두 번째 사업장을 등록하고 전환하는 방법을 안내해 주세요.",
    writer: "리본사장",
    email: "kimsajang@restoreai.store",
    member: true,
    status: "답변 완료",
    createdAt: "2026.06.09 13:20",
    answer: "사업장 메뉴의 사업장 등록에서 추가한 뒤 사이드바 하단 현재 사업장 목록에서 전환할 수 있습니다.",
  },
  {
    id: "INQ-002",
    type: "가입 전 문의",
    title: "회원가입 전에도 문의를 남길 수 있나요?",
    content: "도입 검토 중인데 요금제와 데이터 연동 범위를 알고 싶습니다.",
    writer: "비회원",
    email: "visitor@restoreai.store",
    accessPassword: "visitor1234",
    member: false,
    status: "접수",
    createdAt: "2026.06.11 09:05",
    answer: "",
  },
];

export function readStoredList(key, fallback) {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export function writeStoredList(key, value) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(key, JSON.stringify(value));
}

export function ensureSharedContent() {
  if (typeof window === "undefined") return;
  if (!window.localStorage.getItem("restore-notices")) {
    writeStoredList("restore-notices", defaultNotices);
  }
  if (!window.localStorage.getItem("restore-benefits")) {
    writeStoredList("restore-benefits", defaultBenefits);
  }
  if (!window.localStorage.getItem("restore-inquiries")) {
    writeStoredList("restore-inquiries", defaultInquiries);
  }
}
