// 관리자 단일 화면에서 쓰는 화면 전용 더미데이터입니다.
// 회원/사업장 기본 목록은 adminMockData의 한 곳에서만 관리하고, 이 화면에 필요한 표시값만 보강합니다.
import { adminMembersSeed, adminBusinessesSeed } from "./adminMockData";

const adminNicknameByMemberId = {
  "MEM-001": "리본사장",
  "MEM-002": "꽃길대표",
  "MEM-003": "살롱봄",
};

export const memberSeed = adminMembersSeed.map((member) => ({
  ...member,
  nickname: adminNicknameByMemberId[member.id] || member.name,
}));

export const businessSeed = adminBusinessesSeed.map((business) => ({
  ...business,
  snsUrl: "https://restoreai.store/",
}));

export const diagnosisSeed = [
  {
    id: "DIA-20250502-001",
    business: "BIZ-001",
    owner: "김사장",
    purpose: "매출 감소",
    score: 72,
    version: "v1.3",
    createdAt: "2025.05.02 14:32",
  },
  {
    id: "DIA-20250418-002",
    business: "BIZ-003",
    owner: "이사장",
    purpose: "원가 부담",
    score: 62,
    version: "v1.3",
    createdAt: "2025.04.18 10:21",
  },
  {
    id: "DIA-20250405-003",
    business: "BIZ-002",
    owner: "김사장",
    purpose: "메뉴 쏠림 확인",
    score: 75,
    version: "음식/외식 v1.2",
    createdAt: "2025.04.05 09:17",
  },
];

export const menuItems = [
  ["dashboard", "대시보드", "grid_view"],
  ["members", "회원 관리", "groups"],
  ["marketData", "상권분석 관리", "map"],
  ["points", "포인트 관리", "toll"],
  ["notices", "공지사항 & FAQ 관리", "campaign"],
  ["benefits", "정부 지원 혜택", "volunteer_activism"],
  ["inquiries", "고객 문의", "contact_support"],
  ["board", "신고 관리", "report"],
];

export const adminBoardReportItems = [
  {
    id: "POST-101",
    targetType: "게시글",
    title: "광고성 게시글 신고",
    reporter: "리본사장",
    reason: "광고/도배",
    createdAt: "2026.06.11 14:20",
    status: "검토 필요",
    action: "미조치",
    reports: 3,
  },
  {
    id: "COMMENT-77",
    targetType: "댓글",
    title: "욕설 포함 댓글",
    reporter: "꽃길대표",
    reason: "욕설/비방",
    createdAt: "2026.06.11 15:02",
    status: "처리 대기",
    action: "미조치",
    reports: 2,
  },
  {
    id: "POST-98",
    targetType: "게시글",
    title: "중복 게시글",
    reporter: "살롱봄",
    reason: "중복/무관한 게시글",
    createdAt: "2026.06.10 09:35",
    status: "처리 완료",
    action: "숨김 처리",
    reports: 4,
  },
  {
    id: "POST-121",
    targetType: "게시글",
    title: "거래글 허위 이미지 의심",
    reporter: "드듬준",
    reason: "허위 정보 의심",
    createdAt: "2026.06.12 11:08",
    status: "검토 필요",
    action: "미조치",
    reports: 1,
  },
];
