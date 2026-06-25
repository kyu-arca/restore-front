import { readJsonStorage, readStorage, writeJsonStorage } from "../common/storage";

export const defaultNotices = [
  {
    id: "NOT-001",
    title: "[중요] re:store 서비스 이용약관 및 개인정보처리방침 개정 안내",
    scope: "전체",
    pinned: true,
    createdAt: "2026.06.15",
    period: "상시",
    content: "안녕하세요. 소상공인의 든든한 AI 파트너 re:store입니다.\n\n회원님들께 보다 안정적이고 차별화된 서비스를 제공해 드리기 위해 서비스 이용약관 및 개인정보처리방침이 개정될 예정입니다.\n\n■ 주요 개정 내용\n1. AI 상권 진단 및 매장 분석 결과 제공에 따른 데이터 활용 범위 구체화\n2. 프리미엄 요금제(정기 결제) 출시에 따른 환불 및 이용 정책 조항 신설\n3. 커뮤니티 내 부정 게시물 신고 처리에 대한 관리 기준 강화\n\n■ 개정 적용일: 2026년 07월 15일\n\n본 개정 내용에 동의하지 않으시는 경우 회원 탈퇴를 요청하실 수 있으며, 적용일 전까지 별도의 거부 의사를 표시하지 않으시면 개정 약관에 동의하신 것으로 간주됩니다. 앞으로도 사장님들의 성공적인 매장 운영을 위해 최선을 다하는 re:store가 되겠습니다. 감사합니다.",
  },
  {
    id: "NOT-002",
    title: "AI 매출 진단 리포트 및 맞춤형 실행 계획(Action Plan) 기능 업데이트",
    scope: "회원",
    pinned: true,
    createdAt: "2026.06.22",
    period: "상시",
    content: "안녕하세요, re:store 운영팀입니다!\n\n많은 사장님들께서 기다려 주셨던 'AI 매출 진단 리포트 고도화' 및 '주간 실행 계획(Action Plan)' 기능이 전면 업데이트되었습니다.\n\n■ 업데이트 상세 안내\n1. 배달 플랫폼(배민, 요기요, 쿠팡이츠) 매출 자동 연동 및 채널별 수수료 정산 내역 시각화\n2. 우리 매장 반경 500m 이내 동종 업종 소비 트렌드 비교 진단 추가\n3. 진단 결과를 바탕으로 '이번 주 꼭 해야 하는 임대료 절감 팁 및 마케팅 행동 가이드' 주간 자동 생성\n\n지금 바로 [AI 진단] 메뉴에서 사장님 매장의 최신 리포트를 확인하고, 이번 주 실행 계획을 실천해 보세요!",
  },
  {
    id: "NOT-003",
    title: "안전한 사장님 커뮤니티 공간을 위한 운영 정책 및 비매너 행위 규제 안내",
    scope: "전체",
    pinned: false,
    createdAt: "2026.06.18",
    period: "상시",
    content: "안녕하세요. re:store 커뮤니티 관리자입니다.\n\nre:store 커뮤니티는 전국 소상공인 사장님들이 따뜻한 위로를 나누고 현장 노하우를 공유하는 소중한 공간입니다. 최근 일부 게시판에서 홍보성 도배 게시물 및 무분별한 비방 댓글로 불편을 겪으시는 사장님들의 의견이 접수되어 커뮤니티 가이드라인을 재안내해 드립니다.\n\n■ 주요 규제 대상 행위\n1. 사설 대출, 불법 마케팅, 양도 광고 등 반복적인 상업성 홍보 게시물 작성\n2. 특정 업체 비방, 사장님 간의 분쟁을 유도하는 욕설 및 모욕적인 언행\n3. 허위 사실 유포 및 타인의 매장 정보를 무단으로 노출하는 행위\n\n위반 게시물 발견 시 운영진의 판단에 따라 사전 예고 없이 삭제될 수 있으며, 누적 신고 3회 이상 발생 시 커뮤니티 이용이 영구 제한될 수 있으니 사장님들의 자발적인 협조를 부탁드립니다.",
  },
  {
    id: "NOT-004",
    title: "[안내] 시스템 정기 점검에 따른 서비스 일시 중단 안내 (6월 28일 새벽)",
    scope: "전체",
    pinned: false,
    createdAt: "2026.06.20",
    period: "2026.06.20 ~ 2026.06.28",
    content: "안녕하세요, re:store 개발팀입니다.\n\n클라우드 서버 안정화 및 금융 데이터 연동 모듈 업그레이드를 위해 아래와 같이 시스템 정기 점검이 진행될 예정입니다. 점검 시간 동안에는 서비스 접속 및 데이터 조회가 원활하지 않을 수 있으니 이용에 참고해 주시기 바랍니다.\n\n■ 점검 일시: 2026년 06월 28일 (일) 새벽 02:00 ~ 06:00 (약 4시간)\n■ 영향 범위: re:store 웹/모바일 앱 전체 서비스, 장부 입력 및 포스(POS) 데이터 동기화 기능\n\n작업이 예정보다 빠르게 완료되면 즉시 서비스를 재개하도록 하겠습니다. 이용에 불편을 드려 죄송하며, 더욱 빠르고 안전한 서비스를 위해 노력하겠습니다.",
  }
];

export const defaultBenefits = [
  {
    id: "BEN-001",
    title: "2026년 소상공인 스마트상점 기술도입 지원이 사업 (소상공인시장진흥공단)",
    category: "음식점·소매업·서비스업",
    region: "전국",
    period: "2026.06.01 ~ 2026.07.15",
    status: "접수 중",
    link: "https://www.semas.or.kr/",
    summary: "대한민국 소상공인시장진흥공단에서 주관하는 국비 지원 사업입니다. 서빙로봇, 키오스크, 테이블오더, 스마트 테이블 등 매장 디지털화를 위한 첨단 기기 도입 비용의 최대 70%(최대 500만 원 한도)를 전액 국비로 보조해 드립니다. 선착순 조기 마감될 수 있으니 조건 요건을 갖춘 사장님들께서는 빠르게 신청해 보시기 바랍니다.",
  },
  {
    id: "BEN-002",
    title: "서울시 소상공인 동행마케팅 및 간판 교체·환경개선 지원사업",
    category: "음식점·카페·이용업",
    region: "서울",
    period: "2026.06.10 ~ 2026.06.30",
    status: "마감 임박",
    link: "https://www.seoul.go.kr/",
    summary: "서울시 관내 영세 소상공인의 경쟁력을 높이기 위한 환경 개선 자금 지원책입니다. 매장 노후 간판 교체, 내부 인테리어 보수, 방역 장비 도입 비용을 매장당 최대 300만 원까지 무상 지원합니다. 신청 시 사업자등록증상 주소지가 서울특별시여야 하며, 최근 1년 이내 매출 증빙 자료 제출이 필요합니다.",
  },
  {
    id: "BEN-003",
    title: "영세 소상공인 고용보험료 및 산재보험료 특별 지원 (최대 50%)",
    category: "전 업종",
    region: "전국",
    period: "2026.01.01 ~ 2026.12.31",
    status: "접수 중",
    link: "https://www.kcomwel.or.kr/",
    summary: "1인 자영업자 및 근로자가 적은 영세 소상공인의 사회안전망 강화를 위한 중소벤처기업부 연계 복지 혜택입니다. 자영업자 고용보험에 가입한 소상공인을 대상으로 등급별 납부 보험료의 20%~50%를 최대 5년간 환급 지원합니다. 예산 소진 시 당해 연도 접수가 제한되므로 상시 확인하시길 권장합니다.",
  },
  {
    id: "BEN-004",
    title: "경기도 소상공인 고효율 냉난방기 교체 지원 및 에너지 비용 경감 사업",
    category: "제조업·유통업 제외 전 업종",
    region: "경기",
    period: "2026.06.15 ~ 2026.07.20",
    status: "접수 중",
    link: "https://www.gbsa.or.kr/",
    summary: "여름철 전기세 폭탄으로 걱정이 많으신 경기도 내 사장님들을 위한 에너지 효율화 사업입니다. 5년 이상 노후된 냉난방기 또는 전기 에어컨을 1등급 고효율 가전제품으로 교체할 때 구입 비용의 40%(매장당 최대 160만 원 한도)를 현금 환급 방식으로 보조합니다. 서류 심사 후 순차 지급됩니다.",
  }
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
  const parsed = readJsonStorage(key, fallback);
  return Array.isArray(parsed) ? parsed : fallback;
}

export function writeStoredList(key, value) {
  writeJsonStorage(key, value);
}

export function ensureSharedContent() {
  if (typeof window === "undefined") return;
  if (!readStorage("restore-notices")) {
    writeStoredList("restore-notices", defaultNotices);
  }
  if (!readStorage("restore-benefits")) {
    writeStoredList("restore-benefits", defaultBenefits);
  }
  if (!readStorage("restore-inquiries")) {
    writeStoredList("restore-inquiries", defaultInquiries);
  }
}
