import { useEffect, useMemo, useState } from "react";
import "./RestoreFullPrototype.css";
import { businessPerformancePreview, frontendApiContract, marketAnalysisPreview, marketBenchmarkPreview, publicApiCatalog } from "./publicApiCatalog";

/**
 * re:store - AI 진단 / 실행 계획 / 상권 분석 화면 흐름 확인용 단일 JSX
 *
 * 사용 방법
 * 1) React 프로젝트의 src/App.jsx 내용을 이 파일 내용으로 교체
 * 2) CSS가 없다면 아래 스타일을 src/App.css에 붙여 넣거나, 기존 CSS에 맞춰 조정
 * 3) 실제 API 없이 버튼 클릭에 따라 더미 데이터가 생성/조회된 것처럼 동작
 */

const business = {
  id: "BIZ-001",
  name: "리본카페 성수점",
  owner: "김사장",
  email: "kimsajang@restoreai.store",
  address: "서울특별시 성동구 연무장길 50, 1층",
  category: "커피전문점",
  coordinates: { lat: 37.5446, lng: 127.0557 },
};

const diagnosisSummary = {
  id: "DIA-20250502-001",
  score: 72,
  grade: "보통",
  period: "2025.02.01 ~ 2025.04.30",
  purpose: ["매출 감소", "순이익 저하"],
  oneLine: "매출은 증가했지만 수익성 개선이 필요합니다.",
  mainSummary:
    "최근 3개월 동안 매출은 전 기간 대비 증가했지만, 원가율과 폐기 금액이 함께 증가하면서 순이익은 감소했습니다. 특히 평일 방문 감소와 재고 회전 저하가 수익성 하락에 영향을 주었을 가능성이 있습니다.",
  metrics: [
    { label: "총매출", value: "128,450,000원", change: "+12.1%", tone: "up" },
    { label: "총지출", value: "98,765,000원", change: "+11.7%", tone: "danger" },
    { label: "순이익", value: "29,685,000원", change: "-16.1%", tone: "danger" },
    { label: "원가율", value: "33.8%", change: "+2.1%p", tone: "danger" },
    { label: "폐기 금액", value: "1,245,000원", change: "+12.5%", tone: "danger" },
    { label: "현금흐름", value: "데이터 없음", change: "-", tone: "none" },
  ],
  details: {
    "종합 진단 결과":
      "매출 규모 자체는 성장하고 있으나 비용 구조가 함께 커지면서 실제 남는 이익은 줄어들고 있습니다. 현재는 매출 확대보다 원가율, 폐기 손실, 평일 방문 감소를 먼저 관리해야 하는 상태입니다.",
    "핵심 문제 분석":
      "① 높은 원가율: 원가율 33.8%로 업종 참고값 28.3%보다 높습니다.\n② 증가한 폐기 손실: 폐기 금액 1,245,000원으로 전 기간보다 증가했습니다.\n③ 순이익 감소: 순이익 변화율 -16.1%로 매출 증가와 반대로 움직이고 있습니다.",
    "원인 분석":
      "원재료 단가 상승과 고원가 메뉴 비중 증가로 원가율이 높아졌을 가능성이 있습니다. 또한 재고 회전율이 낮아지면서 유통기한 경과로 인한 폐기 손실이 증가했을 가능성이 있습니다. 판촉은 진행했지만 객단가 개선이 부족해 수익성 하락으로 이어졌을 가능성이 있습니다.",
    "개선 우선순위":
      "1순위: 원가율 관리 강화 - 원재료 단가 재협상 및 레시피 최적화\n2순위: 재고 회전율 개선 - 발주 주기 조정 및 재고 적정화\n3순위: 메뉴 믹스 최적화 - 수익성이 높은 메뉴 비중 확대",
    "사용 데이터 기준":
      "분석 기간은 2025.02.01 ~ 2025.04.30입니다. 사용 데이터는 매출, 지출, 원가, 재고, 폐기, 할인 내역입니다. 거래처 단가와 메뉴별 원가 정보가 일부 부족하여 추정 없이 제공 가능한 데이터만 사용했습니다.",
  },
};

const diagnosisHistory = [
  {
    id: "DIA-20250502-001",
    createdAt: "2025.05.02 14:32",
    period: "2025.02.01 ~ 2025.04.30",
    purpose: "매출 감소",
    score: 72,
    status: "저장 완료",
    summary: "마케팅 효율 저하와 객단가 하락이 매출 감소의 주요 원인입니다.",
  },
  {
    id: "DIA-20250418-002",
    createdAt: "2025.04.18 10:21",
    period: "2025.01.01 ~ 2025.03.31",
    purpose: "원가 부담",
    score: 62,
    status: "저장 완료",
    summary: "원재료 단가 상승과 비효율적 재고 운영이 원가 부담을 키웠습니다.",
  },
  {
    id: "DIA-20250405-003",
    createdAt: "2025.04.05 09:17",
    period: "2024.12.01 ~ 2025.02.28",
    purpose: "종합 진단",
    score: 71,
    status: "저장 완료",
    summary: "매출은 안정적이나 수익성 개선 여지가 있는 진단 결과입니다.",
  },
  {
    id: "DIA-20250321-004",
    createdAt: "2025.03.21 16:45",
    period: "2024.11.01 ~ 2025.01.31",
    purpose: "원가 부담",
    score: 58,
    status: "저장 완료",
    summary: "인건비 비중과 폐기 비용 증가로 수익성이 약화되고 있습니다.",
  },
  {
    id: "DIA-20250303-005",
    createdAt: "2025.03.03 11:08",
    period: "2024.10.01 ~ 2024.12.31",
    purpose: "매출 감소",
    score: 66,
    status: "저장 완료",
    summary: "방문자 수 감소와 메뉴 구성 경쟁력 약화가 영향을 주고 있습니다.",
  },
  {
    id: "DIA-20250212-006",
    createdAt: "2025.02.12 13:52",
    period: "2024.09.01 ~ 2024.11.30",
    purpose: "종합 진단",
    score: 74,
    status: "저장 완료",
    summary: "전반적으로 양호하지만 마케팅 효율 개선으로 성장 가능성이 있습니다.",
  },
];

const recommendedTasksSeed = [
  // 1주차: 방문 유입과 현황 점검
  {
    id: "TASK-001",
    category: "마케팅",
    title: "평일 방문 유도 프로모션",
    description: "평일 한정 음료 할인 또는 세트 구성을 운영합니다.",
    priority: "높음",
    expected: "평일 방문 증가",
  },
  {
    id: "TASK-002",
    category: "메뉴/상품",
    title: "인기 메뉴 리마인드 게시",
    description: "SNS와 매장 POP를 활용해 베스트 메뉴를 다시 홍보합니다.",
    priority: "높음",
    expected: "주문 전환 증가",
  },
  {
    id: "TASK-003",
    category: "분석/성과",
    title: "요일별 매출 기준선 확인",
    description: "최근 4주의 요일별 평균 매출을 정리해 취약 요일을 확인합니다.",
    priority: "높음",
    expected: "취약 요일 파악",
  },
  {
    id: "TASK-004",
    category: "고객관리",
    title: "최근 방문 고객 반응 수집",
    description: "간단한 설문이나 대화를 통해 방문 감소 원인을 확인합니다.",
    priority: "중간",
    expected: "고객 이탈 원인 파악",
  },

  // 2주차: 재방문과 운영 방식 개선
  {
    id: "TASK-005",
    category: "멤버십/CRM",
    title: "단골 고객 대상 쿠폰 발송",
    description: "최근 방문 이력이 있는 고객에게 재방문 쿠폰을 발송합니다.",
    priority: "높음",
    expected: "재방문 증가",
  },
  {
    id: "TASK-006",
    category: "운영",
    title: "평일 오픈 시간 조정 테스트",
    description: "출근 시간대 고객 유입 가능성을 확인하기 위해 오픈 시간을 조정합니다.",
    priority: "중간",
    expected: "오전 매출 보완",
  },
  {
    id: "TASK-007",
    category: "메뉴/상품",
    title: "평일 전용 세트 메뉴 구성",
    description: "인기 메뉴와 음료를 묶은 평일 전용 세트를 구성합니다.",
    priority: "높음",
    expected: "객단가 증가",
  },
  {
    id: "TASK-008",
    category: "직원 교육",
    title: "추천 판매 멘트 교육",
    description: "세트 메뉴와 고수익 메뉴를 자연스럽게 추천하도록 직원 교육을 진행합니다.",
    priority: "중간",
    expected: "추가 주문 증가",
  },

  // 3주차: 원가와 재고 개선
  {
    id: "TASK-009",
    category: "재고/원가",
    title: "재고 회전 메뉴 집중 운영",
    description: "재고 소진이 필요한 원재료를 활용한 메뉴를 집중적으로 운영합니다.",
    priority: "높음",
    expected: "폐기 감소",
  },
  {
    id: "TASK-010",
    category: "재고/원가",
    title: "원재료 발주 주기 조정",
    description: "판매량을 기준으로 과다 발주 품목의 발주량과 주기를 조정합니다.",
    priority: "높음",
    expected: "재고 비용 감소",
  },
  {
    id: "TASK-011",
    category: "메뉴/상품",
    title: "저수익 메뉴 판매 비중 점검",
    description: "판매량 대비 마진이 낮은 메뉴를 확인하고 구성 변경 여부를 검토합니다.",
    priority: "높음",
    expected: "원가율 개선",
  },
  {
    id: "TASK-012",
    category: "거래처",
    title: "주요 원재료 단가 비교",
    description: "사용량이 많은 원재료의 기존 거래처 단가와 대체 공급처 단가를 비교합니다.",
    priority: "중간",
    expected: "구매 비용 절감",
  },

  // 4주차: 성과 점검과 정착
  {
    id: "TASK-013",
    category: "분석/성과",
    title: "프로모션 전후 매출 비교",
    description: "프로모션 시행 전후의 방문 수, 매출, 객단가 변화를 비교합니다.",
    priority: "높음",
    expected: "실행 효과 확인",
  },
  {
    id: "TASK-014",
    category: "고객관리",
    title: "재방문 고객 비율 확인",
    description: "쿠폰 발송 고객 중 실제 재방문한 고객의 비율을 확인합니다.",
    priority: "중간",
    expected: "CRM 효과 확인",
  },
  {
    id: "TASK-015",
    category: "운영",
    title: "효과 낮은 실행 항목 정리",
    description: "성과가 낮거나 운영 부담이 큰 실행 항목을 중단하거나 수정합니다.",
    priority: "중간",
    expected: "운영 효율 개선",
  },
  {
    id: "TASK-016",
    category: "계획 관리",
    title: "다음 달 유지 항목 선정",
    description: "성과가 확인된 활동 중 다음 달에도 유지할 항목을 선정합니다.",
    priority: "높음",
    expected: "개선 활동 정착",
  },
];

const dashboardTodayTasks = [
  { id: "TASK-001", time: "09:30", title: "평일 방문 유도 프로모션 게시", priority: "높음", source: "매출 회복 계획" },
  { id: "TASK-005", time: "14:00", title: "단골 고객 대상 쿠폰 발송", priority: "중간", source: "고객 재방문 계획" },
  { id: "TASK-010", time: "18:00", title: "폐기 품목과 원인 기록", priority: "높음", source: "원가 절감 계획" },
];

const dashboardSummaryOptionLabels = [
  ["todaySales", "오늘 매출"],
  ["monthSales", "이번 달 매출"],
  ["monthExpense", "이번 달 지출"],
  ["monthProfit", "이번 달 순이익"],
  ["averageDailySales", "일 평균 매출"],
  ["remainingTasks", "남은 오늘 할 일"],
  ["wasteAmount", "이번 달 폐기 금액"],
  ["diagnosisScore", "최근 진단 점수"],
];

const dashboardMainOptionLabels = [
  ["diagnosis", "최근 AI 진단"],
  ["todayTasks", "오늘 할 일"],
  ["cashflow", "이번 달 손익"],
  ["waste", "폐기 현황"],
  ["topProducts", "판매 상위 상품"],
  ["integration", "데이터 연동 상태"],
  ["subscription", "구독 현황"],
];

const dashboardQuickLinkOptions = [
  { id: "diagnosis-start", label: "AI 진단 요청", description: "현재 경영 상태 분석" },
  { id: "plan-generate", label: "실행 계획 생성", description: "진단 기반 할 일 만들기" },
  { id: "plan-detail", label: "실행 계획 조회", description: "진행 중인 계획 확인" },
  { id: "market", label: "상권 분석", description: "주변 상권과 비교" },
  { id: "ledger-entry", label: "장부 입력·내역", description: "매출·지출 통합 관리" },
  { id: "product-list", label: "상품 관리", description: "가격·원가·마진 확인" },
  { id: "waste-list", label: "폐기 관리", description: "폐기 등록과 비용 연동" },
  { id: "integration-main", label: "데이터 연동", description: "POS·정산 파일 연결" },
  { id: "subscription-detail", label: "구독 관리", description: "이용 기간과 결제 확인" },
];

const notificationSeed = [
  { id: "ALARM-001", title: "오늘 실행 계획 2건이 남아 있습니다.", description: "오후 일정 전 완료 상태를 확인해 주세요.", time: "10분 전", page: "plan-detail", read: false },
  { id: "ALARM-002", title: "폐기 금액이 지난주보다 증가했습니다.", description: "우유와 디저트 품목의 폐기 원인을 확인해 보세요.", time: "1시간 전", page: "waste-stats", read: false },
  { id: "ALARM-003", title: "POS 판매 내역이 장부에 반영되었습니다.", description: "2026년 6월 12일 판매 데이터 연동이 완료되었습니다.", time: "오늘 09:05", page: "ledger-entry", read: false },
];

const marketData = marketAnalysisPreview;

function formatKoreanCurrency(value) {
  const amount = Math.round(Number(value) || 0);
  if (amount >= 100000000) {
    const billions = Math.floor(amount / 100000000);
    const remainder = Math.round((amount % 100000000) / 10000);
    return remainder ? `${billions}억 ${remainder.toLocaleString()}만원` : `${billions}억원`;
  }
  if (amount >= 10000) return `${Math.round(amount / 10000).toLocaleString()}만원`;
  return `${amount.toLocaleString()}원`;
}

function signedPercent(value) {
  const rounded = Math.round(value * 10) / 10;
  return `${rounded > 0 ? "+" : ""}${rounded}%`;
}

function signedPoint(value) {
  const rounded = Math.round(value * 10) / 10;
  return `${rounded > 0 ? "+" : ""}${rounded}%p`;
}

function comparisonStatus(value, neutralThreshold = 2) {
  if (Math.abs(value) < neutralThreshold) return "neutral";
  return value > 0 ? "good" : "warning";
}

const planHistory = [
  {
    id: "PLAN-001",
    title: "매출 회복 집중 실행 계획",
    createdAt: "2026.06.02",
    period: "2026.06.03 ~ 2026.06.30",
    direction: "매출 회복 중심",
    format: "1주차 단위",
    status: "진행 중",
    progress: 58,
  },
  {
    id: "PLAN-002",
    title: "원가율 관리 실행 계획",
    createdAt: "2026.05.04",
    period: "2026.05.05 ~ 2026.06.01",
    direction: "원가 절감 중심",
    format: "2주차 단위",
    status: "완료",
    progress: 100,
  },
  {
    id: "PLAN-003",
    title: "평일 방문 고객 확대 계획",
    createdAt: "2026.04.06",
    period: "2026.04.07 ~ 2026.05.04",
    direction: "방문 고객 증가 중심",
    format: "1주차 단위",
    status: "완료",
    progress: 100,
  },
  {
    id: "PLAN-004",
    title: "폐기 비용 절감 실행 계획",
    createdAt: "2026.03.09",
    period: "2026.03.10 ~ 2026.04.06",
    direction: "재고 낭비 개선 중심",
    format: "2주차 단위",
    status: "종료",
    progress: 82,
  },
];


function getTaskGroupForDate(format, date, tasks) {
  const planGroups = getPlanGroups(format);
  const taskGroups = getRecommendedTaskGroups(format, tasks);

  const planGroupIndex = planGroups.findIndex((group) => group.days.includes(date));
  if (planGroupIndex < 0) {
    return {
      title: "선택한 기간",
      period: date,
      tasks: [],
    };
  }

  return taskGroups[planGroupIndex] || {
    title: planGroups[planGroupIndex].title,
    period: planGroups[planGroupIndex].period,
    tasks: [],
  };
}



const productsSeed = [
  { id:"PROD-001", name:"아메리카노", category:"커피", salePrice:4500, costPrice:1350, status:"판매중", marginRate:70 },
  { id:"PROD-002", name:"카페라떼", category:"커피", salePrice:5200, costPrice:1850, status:"판매중", marginRate:64.4 },
  { id:"PROD-003", name:"바닐라 크림 라떼", category:"시즌 메뉴", salePrice:6200, costPrice:2750, status:"판매중", marginRate:55.6 },
  { id:"PROD-004", name:"딸기 생크림 케이크", category:"디저트", salePrice:7800, costPrice:3900, status:"판매중지", marginRate:50 },
];

const wasteHistorySeed = [
  { id:"WASTE-001", date:"2025.05.09", item:"우유", quantity:4, unit:"L", cost:11600, reason:"유통기한 만료", status:"수정 가능" },
  { id:"WASTE-002", date:"2025.05.08", item:"딸기", quantity:3, unit:"팩", cost:22500, reason:"품질 저하", status:"수정 가능" },
  { id:"WASTE-003", date:"2025.05.06", item:"생크림 케이크", quantity:2, unit:"개", cost:7800, reason:"판매 부진", status:"승인 완료" },
];

const tradePostsSeed = [
  { id:"TRADE-001", type:"제공", title:"바닐라 시럽 3병 제공", item:"바닐라 시럽", quantity:"3병", distance:"350m", status:"모집중", owner:"리본카페 성수점", bookmarked:true },
  { id:"TRADE-002", type:"요청", title:"12온스 종이컵 요청", item:"종이컵", quantity:"200개", distance:"620m", status:"모집중", owner:"모어댄커피", bookmarked:false },
  { id:"TRADE-003", type:"제공", title:"냉동 크루아상 생지 나눔", item:"크루아상 생지", quantity:"30개", distance:"1.2km", status:"예약중", owner:"디어모먼트", bookmarked:false },
];

const accountProfile = {
  name: "김사장",
  nickname: "리본사장",
  email: "kimsajang@restoreai.store",
  phone: "010-1234-5678",
  marketingConsent: true,
  socialConnections: ["Kakao"],
};

const businessListSeed = [
  {
    id: "BIZ-001",
    name: "리본카페 성수점",
    registrationNumber: "123-45-67890",
    category: "커피전문점",
    address: "서울특별시 성동구 연무장길 50, 1층",
    status: "운영 중",
    representative: true,
    snsUrl: "https://www.instagram.com/restore.cafe",
  },
  {
    id: "BIZ-002",
    name: "리본카페 건대점",
    registrationNumber: "234-56-78901",
    category: "커피전문점",
    address: "서울특별시 광진구 아차산로 200",
    status: "운영 중",
    representative: false,
    snsUrl: "https://www.instagram.com/restore.kondae",
  },
];

const adminMembersSeed = [
  { id: "MEM-001", name: "김사장", email: "kimsajang@restoreai.store", businesses: 2, status: "정상", joinedAt: "2025.01.12" },
  { id: "MEM-002", name: "이사장", email: "lee@restoreai.store", businesses: 1, status: "정상", joinedAt: "2025.02.03" },
  { id: "MEM-003", name: "박대표", email: "park@restoreai.store", businesses: 3, status: "휴면", joinedAt: "2025.03.10" },
];

const adminBusinessesSeed = [
  { id: "BIZ-001", name: "리본카페 성수점", owner: "김사장", category: "커피전문점", status: "운영 중" },
  { id: "BIZ-002", name: "리본카페 건대점", owner: "김사장", category: "커피전문점", status: "운영 중" },
  { id: "BIZ-003", name: "서울꽃집", owner: "이사장", category: "화훼업", status: "운영 중" },
];

const noticesSeed = [
  { id: "NOT-001", title: "서비스 점검 안내", scope: "전체", pinned: true, createdAt: "2025.05.01" },
  { id: "NOT-002", title: "AI 진단 기능 업데이트", scope: "사장님", pinned: false, createdAt: "2025.04.25" },
];

const benefitsSeed = [
  { id: "BEN-001", title: "소상공인 디지털 전환 지원", category: "전 업종", region: "서울", period: "2025.05.01 ~ 2025.06.30", status: "접수 중" },
  { id: "BEN-002", title: "전통시장 경영개선 지원", category: "소매업", region: "전국", period: "2025.04.01 ~ 2025.05.31", status: "마감 임박" },
];


function consumeRequestedPage() {
  const requested = localStorage.getItem("restore-open-page");
  if (requested) localStorage.removeItem("restore-open-page");
  return requested || "dashboard";
}

function App() {
  const [page, setPage] = useState(() => consumeRequestedPage());
  const [diagnosisReady, setDiagnosisReady] = useState(false);
  const [diagnosisRequested, setDiagnosisRequested] = useState(false);
  const [selectedDiagnosisDetail, setSelectedDiagnosisDetail] = useState(null);
  const [selectedHistoryDiagnosis, setSelectedHistoryDiagnosis] = useState(null);
  const [openMenu, setOpenMenu] = useState({
    account: false,
    business: false,
    ledger: false,
    inventory: false,
    integration: false,
    subscription: false,
    diagnosis: false,
    plan: false,
  });
  const [openAccordion, setOpenAccordion] = useState({
    diagnosisHistory: false,
    planHistory: false,
    marketError: false,
    week1: false,
    week2: false,
    week3: false,
    week4: false,
  });

  const [planConfig, setPlanConfig] = useState({
    format: "1주차 단위",
    periodStart: "2025-05-05",
    periodEnd: "2025-06-01",
    direction: "매출 회복 중심",
  });
  const [tasksGenerated, setTasksGenerated] = useState(false);
  const [generatedPlanConfig, setGeneratedPlanConfig] = useState(null);
  const [selectedTaskIds, setSelectedTaskIds] = useState([]);
  const [assignments, setAssignments] = useState({});
  const [assignmentModal, setAssignmentModal] = useState({
    open: false,
    date: "",
    selectedTaskId: "",
  });
  const [savedPlan, setSavedPlan] = useState(false);
  const [completedTaskIds, setCompletedTaskIds] = useState(["TASK-001"]);
  const [account, setAccount] = useState(() => ({
    ...accountProfile,
    nickname: localStorage.getItem("restore-nickname") || accountProfile.nickname,
  }));
  const [businesses, setBusinesses] = useState(businessListSeed);
  const [selectedBusinessId, setSelectedBusinessId] = useState("BIZ-001");
  const [businessSwitcherOpen, setBusinessSwitcherOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [notifications, setNotifications] = useState(notificationSeed);
  const [dashboardCustomizeOpen, setDashboardCustomizeOpen] = useState(false);
  const [dashboardSummaryCards, setDashboardSummaryCards] = useState(["todaySales", "monthSales", "monthExpense", "remainingTasks"]);
  const [dashboardWidgets, setDashboardWidgets] = useState(["diagnosis", "todayTasks", "waste"]);
  const [dashboardQuickLinks, setDashboardQuickLinks] = useState(["diagnosis-start", "plan-detail", "market", "ledger-entry"]);
  const [diagnosisPeriod, setDiagnosisPeriod] = useState("최근 3개월");
  const [diagnosisCustomPeriod, setDiagnosisCustomPeriod] = useState({ start: "2026-03-01", end: "2026-05-31" });
  const [includeMarketData, setIncludeMarketData] = useState(true);
  const [marketTab, setMarketTab] = useState("overview");
  const [marketRadius, setMarketRadius] = useState("1km");
  const [marketPeriod, setMarketPeriod] = useState("최근 3개월");
  const [marketFavorite, setMarketFavorite] = useState(false);
  const [marketLoading, setMarketLoading] = useState(false);
  const [marketLastQuery, setMarketLastQuery] = useState({ radius: "1km", period: "최근 3개월" });
  const [businessVerification, setBusinessVerification] = useState({ status: "idle", result: null });
  const [newBusinessForm, setNewBusinessForm] = useState({
    name: "새 사업장",
    registrationNumber: "345-67-89012",
    representativeName: "김사장",
    openingDate: "2025-01-01",
    category: "커피전문점",
    address: "서울특별시 성동구",
    snsUrl: "",
  });
  const [adminLoggedIn, setAdminLoggedIn] = useState(false);
  const [selectedAdminMember, setSelectedAdminMember] = useState(adminMembersSeed[0]);
  const [selectedAdminBusiness, setSelectedAdminBusiness] = useState(adminBusinessesSeed[0]);
  const [notices, setNotices] = useState(noticesSeed);
  const [benefits, setBenefits] = useState(benefitsSeed);
  const [products, setProducts] = useState(productsSeed);
  const [selectedProductId, setSelectedProductId] = useState("PROD-001");
  const [wasteHistory, setWasteHistory] = useState(wasteHistorySeed);
  const [tradePosts, setTradePosts] = useState(tradePostsSeed);
  const [selectedTradePostId, setSelectedTradePostId] = useState("TRADE-001");
  const [targetMarginRate, setTargetMarginRate] = useState(65);
  const [productCategories, setProductCategories] = useState(["커피", "논커피", "디저트", "시즌 메뉴"]);
  const [productModal, setProductModal] = useState({ open: false, mode: "create", productId: null });
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [productKeyword, setProductKeyword] = useState("");
  const [productCategoryFilter, setProductCategoryFilter] = useState("전체");
  const [productStatusFilter, setProductStatusFilter] = useState("전체");
  const [productPage, setProductPage] = useState(1);
  const [wasteReasons, setWasteReasons] = useState(["유통기한 만료", "파손", "품질 저하", "판매 부진", "보관 오류"]);
  const [wasteModal, setWasteModal] = useState({ open: false, mode: "create", wasteId: null });
  const [wasteReasonModalOpen, setWasteReasonModalOpen] = useState(false);
  const [wasteKeyword, setWasteKeyword] = useState("");
  const [wasteReasonFilter, setWasteReasonFilter] = useState("전체");
  const [wasteStartDate, setWasteStartDate] = useState("2025-05-01");
  const [wasteEndDate, setWasteEndDate] = useState("2025-05-31");
  const [wastePage, setWastePage] = useState(1);
  const [termsTab, setTermsTab] = useState("terms");
  const [tradeApplications, setTradeApplications] = useState([
    { id: "APP-001", title: "바닐라 시럽 제공", applicant: "모어댄커피", status: "대기" },
    { id: "APP-002", title: "크루아상 생지 나눔", applicant: "카페 온더웨이", status: "승인" },
  ]);
  const [savedDiagnosisIds, setSavedDiagnosisIds] = useState([]);
  const [ledgerEntries, setLedgerEntries] = useState(() => {
    const entries = [
      { id: "LED-001", date: "2026-06-12", sales: 1845000, expense: 786000, memo: "금요일 프로모션 운영", source: "POS 자동 연동" },
      { id: "LED-002", date: "2026-06-11", sales: 1620000, expense: 690000, memo: "평일 프로모션", source: "직접 입력" },
      { id: "LED-003", date: "2026-06-10", sales: 1380000, expense: 744000, memo: "원재료 입고", source: "배달앱 파일" },
    ];
    const raw = localStorage.getItem("restore-pos-ledger-entry");
    if (!raw) return entries;

    try {
      const entry = JSON.parse(raw);
      return entries.some((item) => item.id === entry.id) ? entries : [entry, ...entries];
    } catch {
      return entries;
    }
  });
  const [selectedLedgerId, setSelectedLedgerId] = useState("LED-001");
  const [ledgerTab, setLedgerTab] = useState("통합");
  const [ledgerViewMode, setLedgerViewMode] = useState("월");
  const [ledgerPeriod, setLedgerPeriod] = useState({ start: "2026-06-01", end: "2026-06-30" });
  const [selectedPlanHistoryId, setSelectedPlanHistoryId] = useState("PLAN-001");
  const [integrationHistory, setIntegrationHistory] = useState([
    { id: "SYNC-001", type: "POS 연동", source: "re:POS 1번기기", period: "2025.05.01 ~ 2025.05.10", status: "연동 완료", createdAt: "2025.05.10 21:40" },
    { id: "SYNC-002", type: "배달앱 파일", source: "배달 정산 이미지", period: "2025.05.01 ~ 2025.05.07", status: "검증 완료", createdAt: "2025.05.08 10:20" },
  ]);
  const [subscription, setSubscription] = useState({
    plan: "3개월 구독",
    amount: 79000,
    status: "구독중",
    startDate: "2025.05.01",
    endDate: "2025.07.31",
    paymentMethod: "신한카드 1234",
  });

  useEffect(() => {
    localStorage.removeItem("restore-pos-ledger-entry");
  }, []);

  const diagnosisPeriodPreview = {
    "최근 3개월": { period: "2026.03.01 ~ 2026.05.31", sales: "38,450,000원", expense: "27,890,000원", transactions: "684건" },
    "최근 6개월": { period: "2025.12.01 ~ 2026.05.31", sales: "76,820,000원", expense: "54,310,000원", transactions: "1,327건" },
    "최근 12개월": { period: "2025.06.01 ~ 2026.05.31", sales: "149,680,000원", expense: "106,420,000원", transactions: "2,584건" },
    "직접 설정": { period: `${diagnosisCustomPeriod.start} ~ ${diagnosisCustomPeriod.end}`, sales: "조회 조건에 따라 계산", expense: "조회 조건에 따라 계산", transactions: "조회 조건에 따라 계산" },
  }[diagnosisPeriod];

  const activeDiagnosis = useMemo(() => {
    if (!selectedHistoryDiagnosis) return diagnosisSummary;

    return {
      ...diagnosisSummary,
      id: selectedHistoryDiagnosis.id,
      score: selectedHistoryDiagnosis.score,
      grade:
        selectedHistoryDiagnosis.score >= 75
          ? "양호"
          : selectedHistoryDiagnosis.score >= 65
            ? "보통"
            : "주의",
      period: selectedHistoryDiagnosis.period,
      purpose: [selectedHistoryDiagnosis.purpose],
      oneLine: selectedHistoryDiagnosis.summary,
      mainSummary: `${selectedHistoryDiagnosis.period} 데이터를 기준으로 ${selectedHistoryDiagnosis.purpose} 목적의 진단을 진행했습니다. ${selectedHistoryDiagnosis.summary}`,
      details: {
        ...diagnosisSummary.details,
        "종합 진단 결과": `${selectedHistoryDiagnosis.summary}\n\n분석 기간: ${selectedHistoryDiagnosis.period}\n진단 목적: ${selectedHistoryDiagnosis.purpose}\n종합 점수: ${selectedHistoryDiagnosis.score}점`,
      },
    };
  }, [selectedHistoryDiagnosis]);

  const unreadNotificationCount = notifications.filter((item) => !item.read).length;
  const selectedPlanHistory = planHistory.find((item) => item.id === selectedPlanHistoryId) || planHistory[0];
  const dashboardSummaryData = {
    todaySales: { label: "오늘 매출", value: "1,845,000원", change: "+6.8%", tone: "up" },
    monthSales: { label: "이번 달 매출", value: "38,450,000원", change: "+8.4%", tone: "up" },
    monthExpense: { label: "이번 달 지출", value: "27,890,000원", change: "+3.1%", tone: "danger" },
    monthProfit: { label: "이번 달 순이익", value: "10,560,000원", change: "+2.7%", tone: "up" },
    averageDailySales: { label: "일 평균 매출", value: "1,484,500원", change: "+5.2%", tone: "up" },
    remainingTasks: { label: "남은 오늘 할 일", value: `${dashboardTodayTasks.filter((task) => !completedTaskIds.includes(task.id)).length}개`, change: `전체 ${dashboardTodayTasks.length}개`, tone: "none" },
    wasteAmount: { label: "이번 달 폐기 금액", value: "41,900원", change: "-8.4%", tone: "up" },
    diagnosisScore: { label: "최근 진단 점수", value: "72점", change: "보통", tone: "none" },
  };

  const activeBusinessPerformance = businessPerformancePreview[marketLastQuery.period] || businessPerformancePreview["최근 3개월"];
  const activeMarketGroup = marketBenchmarkPreview[marketLastQuery.radius] || marketBenchmarkPreview["1km"];
  const activeMarketBenchmark = activeMarketGroup.periods[marketLastQuery.period] || activeMarketGroup.periods["최근 3개월"];
  const marketPeriodMonths = marketLastQuery.period === "최근 1개월" ? 1 : marketLastQuery.period === "최근 6개월" ? 6 : 3;

  const marketComparisonRows = useMemo(() => {
    const salesDiff = (activeBusinessPerformance.monthlySales - activeMarketBenchmark.monthlySalesPerStore) / activeMarketBenchmark.monthlySalesPerStore * 100;
    const ticketDiff = (activeBusinessPerformance.averageTicket - activeMarketBenchmark.averageTicket) / activeMarketBenchmark.averageTicket * 100;
    const weekdayDiff = activeBusinessPerformance.weekdaySalesShare - activeMarketBenchmark.weekdaySalesShare;
    const weekendDiff = activeBusinessPerformance.weekendSalesShare - activeMarketBenchmark.weekendSalesShare;
    const lunchDiff = activeBusinessPerformance.lunchSalesShare - activeMarketBenchmark.lunchSalesShare;
    const eveningDiff = activeBusinessPerformance.eveningSalesShare - activeMarketBenchmark.eveningSalesShare;

    return [
      { label: "점포당 월매출", mine: formatKoreanCurrency(activeBusinessPerformance.monthlySales), area: formatKoreanCurrency(activeMarketBenchmark.monthlySalesPerStore), diff: signedPercent(salesDiff), status: comparisonStatus(salesDiff, 3), basis: "추정매출 ÷ 영업점포 ÷ 개월" },
      { label: "객단가", mine: `${activeBusinessPerformance.averageTicket.toLocaleString()}원`, area: `${activeMarketBenchmark.averageTicket.toLocaleString()}원`, diff: signedPercent(ticketDiff), status: comparisonStatus(ticketDiff, 2), basis: "매출 ÷ 거래건수" },
      { label: "평일 매출 비중", mine: `${activeBusinessPerformance.weekdaySalesShare}%`, area: `${activeMarketBenchmark.weekdaySalesShare}%`, diff: signedPoint(weekdayDiff), status: comparisonStatus(weekdayDiff, 2), basis: "월~금 매출 비중" },
      { label: "주말 매출 비중", mine: `${activeBusinessPerformance.weekendSalesShare}%`, area: `${activeMarketBenchmark.weekendSalesShare}%`, diff: signedPoint(weekendDiff), status: "different", basis: "토·일 매출 비중" },
      { label: "점심 매출 비중", mine: `${activeBusinessPerformance.lunchSalesShare}%`, area: `${activeMarketBenchmark.lunchSalesShare}%`, diff: signedPoint(lunchDiff), status: comparisonStatus(lunchDiff, 2), basis: "11~14시 매출 비중" },
      { label: "저녁 매출 비중", mine: `${activeBusinessPerformance.eveningSalesShare}%`, area: `${activeMarketBenchmark.eveningSalesShare}%`, diff: signedPoint(eveningDiff), status: comparisonStatus(eveningDiff, 2), basis: "17~21시 매출 비중" },
    ];
  }, [activeBusinessPerformance, activeMarketBenchmark]);

  const marketComparisonSummary = useMemo(() => {
    const good = marketComparisonRows.filter((item) => item.status === "good").length;
    const warning = marketComparisonRows.filter((item) => item.status === "warning").length;
    const different = marketComparisonRows.filter((item) => item.status === "different").length;
    return { good, warning, different };
  }, [marketComparisonRows]);

  const marketInternalMetrics = useMemo(() => {
    const wasteRate = activeBusinessPerformance.wasteAmount / (activeBusinessPerformance.monthlySales * marketPeriodMonths) * 100;
    const rentRatio = activeBusinessPerformance.rentExpense / activeBusinessPerformance.monthlySales * 100;
    return [
      { label: "원가율", value: `${activeBusinessPerformance.costRate}%`, note: "상품 원가·매출 기준", source: "내 상품·장부" },
      { label: "폐기율", value: `${wasteRate.toFixed(2)}%`, note: "폐기 금액 ÷ 매출", source: "내 폐기·장부" },
      { label: "임차료 부담률", value: `${rentRatio.toFixed(1)}%`, note: "월 임차료 ÷ 월매출", source: "내 지출·장부" },
    ];
  }, [activeBusinessPerformance, marketPeriodMonths]);

  const marketComparisonInsights = useMemo(() => {
    const sales = marketComparisonRows.find((item) => item.label === "점포당 월매출");
    const weekday = marketComparisonRows.find((item) => item.label === "평일 매출 비중");
    const lunch = marketComparisonRows.find((item) => item.label === "점심 매출 비중");
    return [
      { level: sales?.status === "good" ? "positive" : "attention", title: sales?.status === "good" ? "매출 규모는 업종 점포당 추정치보다 높습니다." : "매출 규모가 업종 점포당 추정치보다 낮습니다.", body: `내 가게 월평균 매출은 ${sales?.mine}, 동일 업종 점포당 추정치는 ${sales?.area}입니다. 계산식과 데이터 기준일을 함께 확인하세요.` },
      { level: weekday?.status === "warning" ? "attention" : "positive", title: weekday?.status === "warning" ? "평일 수요 활용이 상대적으로 약합니다." : "평일 매출 구성이 상권 흐름과 비슷합니다.", body: `평일 매출 비중 차이는 ${weekday?.diff}입니다. 직장인구가 많은 지역이므로 평일 점심·퇴근 시간대 상품 구성을 우선 확인할 수 있습니다.` },
      { level: lunch?.status === "warning" ? "attention" : "info", title: lunch?.status === "warning" ? "점심 생활인구 대비 매출 전환 여지가 있습니다." : "점심 시간대 매출 비중이 상권 기준과 유사합니다.", body: `11~14시 내 가게 매출 비중은 ${lunch?.mine}, 상권 업종 기준은 ${lunch?.area}입니다.` },
      { level: "info", title: `${marketLastQuery.radius} 안에 동일·유사 업종 ${activeMarketGroup.sameCategoryStores}개가 확인됩니다.`, body: `최근 기준 개업 ${activeMarketGroup.openingStores}개, 폐업 ${activeMarketGroup.closingStores}개이며 가장 가까운 비교 점포는 약 ${activeMarketGroup.nearestCompetitorDistance}m입니다.` },
    ];
  }, [marketComparisonRows, marketLastQuery.radius, activeMarketGroup]);

  const marketSummaryCards = useMemo(() => [
    { label: "점포당 월 추정매출", value: formatKoreanCurrency(activeMarketBenchmark.monthlySalesPerStore), change: activeMarketBenchmark.benchmarkLabel, tone: "up", source: "서울 추정매출·점포" },
    { label: "동일·유사 업종", value: `${activeMarketGroup.sameCategoryStores}개`, change: `개업 ${activeMarketGroup.openingStores} · 폐업 ${activeMarketGroup.closingStores}`, tone: "none", source: "서울 점포·소진공" },
    ...marketData.summary.slice(2),
  ], [activeMarketBenchmark, activeMarketGroup]);

  const marketStoreStats = useMemo(() => {
    const generalStores = Math.max(activeMarketGroup.sameCategoryStores - activeMarketGroup.franchiseStores, 0);
    const netChange = activeMarketGroup.openingStores - activeMarketGroup.closingStores;
    return [
      ["전체 점포", `${activeMarketGroup.sameCategoryStores}개`, `${netChange >= 0 ? "+" : ""}${netChange}개`],
      ["일반 점포", `${generalStores}개`, `${Math.round(generalStores / activeMarketGroup.sameCategoryStores * 100)}%`],
      ["프랜차이즈", `${activeMarketGroup.franchiseStores}개`, `${Math.round(activeMarketGroup.franchiseStores / activeMarketGroup.sameCategoryStores * 100)}%`],
      ["개업 점포", `${activeMarketGroup.openingStores}개`, `개업률 ${(activeMarketGroup.openingStores / activeMarketGroup.sameCategoryStores * 100).toFixed(1)}%`],
      ["폐업 점포", `${activeMarketGroup.closingStores}개`, `폐업률 ${(activeMarketGroup.closingStores / activeMarketGroup.sameCategoryStores * 100).toFixed(1)}%`],
    ];
  }, [activeMarketGroup]);

  const marketDayComparison = useMemo(() => activeBusinessPerformance.salesByDay.map(([label, mine]) => {
    const area = marketData.salesByDay.find(([day]) => day === label)?.[1] || 0;
    return { label, mine, area };
  }), [activeBusinessPerformance]);

  const marketTimeOpportunity = useMemo(() => activeBusinessPerformance.salesByTime.map(([label, mine]) => {
    const population = marketData.populationByTime.find(([time]) => time === label)?.[1] || 0;
    return { label, mine, population };
  }), [activeBusinessPerformance]);

  const ledgerTransactions = useMemo(() => ledgerEntries.flatMap((entry) => {
    const rows = [];
    if (entry.sales > 0) rows.push({ id: `${entry.id}-S`, entryId: entry.id, date: entry.date, type: "매출", category: "일일 매출", amount: entry.sales, memo: entry.memo, source: entry.source });
    if (entry.expense > 0) rows.push({ id: `${entry.id}-E`, entryId: entry.id, date: entry.date, type: "지출", category: entry.memo.includes("폐기") ? "폐기 비용" : "운영 지출", amount: entry.expense, memo: entry.memo, source: entry.source });
    return rows;
  }), [ledgerEntries]);

  const filteredLedgerTransactions = ledgerTransactions.filter((item) => {
    const tabMatch = ledgerTab === "통합" || item.type === ledgerTab;
    const periodMatch = (!ledgerPeriod.start || item.date >= ledgerPeriod.start) && (!ledgerPeriod.end || item.date <= ledgerPeriod.end);
    return tabMatch && periodMatch;
  });

  const selectedTasks = useMemo(
    () => recommendedTasksSeed.filter((task) => selectedTaskIds.includes(task.id)),
    [selectedTaskIds]
  );

  const unassignedTasks = selectedTasks.filter((task) => !assignments[task.id]);
  const assignedTasks = selectedTasks.filter((task) => assignments[task.id]);

  const assignmentTaskGroup = useMemo(
    () =>
      getTaskGroupForDate(
        planConfig.format,
        assignmentModal.date,
        recommendedTasksSeed
      ),
    [planConfig.format, assignmentModal.date]
  );

  const availableTasksForSelectedWeek = useMemo(() => {
    const allowedIds = new Set(assignmentTaskGroup.tasks.map((task) => task.id));

    return selectedTasks.filter(
      (task) => allowedIds.has(task.id) && !assignments[task.id]
    );
  }, [assignmentTaskGroup, selectedTasks, assignments]);

  const filteredProducts = products.filter((product) => {
    const keywordMatch = !productKeyword || product.name.toLowerCase().includes(productKeyword.toLowerCase());
    const categoryMatch = productCategoryFilter === "전체" || product.category === productCategoryFilter;
    const statusMatch = productStatusFilter === "전체" || product.status === productStatusFilter;
    return keywordMatch && categoryMatch && statusMatch;
  });

  const filteredWasteHistory = wasteHistory.filter((waste) => {
    const keywordMatch = !wasteKeyword || waste.item.toLowerCase().includes(wasteKeyword.toLowerCase());
    const reasonMatch = wasteReasonFilter === "전체" || waste.reason === wasteReasonFilter;
    const dateMatch = (!wasteStartDate || waste.date >= wasteStartDate) && (!wasteEndDate || waste.date <= wasteEndDate);
    return keywordMatch && reasonMatch && dateMatch;
  });

  const navItems = [
    ["dashboard", "대시보드", "▦"],
    ["ledger", "장부", "▣"],
    ["market", "상권 분석", "▥"],
  ];

  const go = (next) => setPage(next);

  const showMessage = (message) => window.alert(message);

  const verifyBusinessRegistration = () => {
    const normalized = newBusinessForm.registrationNumber.replace(/\D/g, "");
    if (normalized.length !== 10) {
      setBusinessVerification({ status: "error", result: null });
      showMessage("사업자등록번호 10자리를 확인하세요.");
      return;
    }
    if (!newBusinessForm.representativeName.trim() || !newBusinessForm.openingDate) {
      setBusinessVerification({ status: "error", result: null });
      showMessage("대표자명과 개업일을 입력해야 국세청 진위 확인을 진행할 수 있습니다.");
      return;
    }
    setBusinessVerification({
      status: "verified",
      result: {
        matched: true,
        businessStatus: "계속사업자",
        taxType: "부가가치세 일반과세자",
        closingDate: "-",
        checkedAt: "2026.06.12 13:38",
      },
    });
  };

  const refreshMarketAnalysis = () => {
    setMarketLoading(true);
    window.setTimeout(() => {
      setMarketLastQuery({ radius: marketRadius, period: marketPeriod });
      setMarketLoading(false);
      showMessage(`${marketRadius} · ${marketPeriod} 조건으로 상권 데이터를 다시 불러왔습니다.`);
    }, 450);
  };

  const logout = () => {
    localStorage.removeItem("restore-demo-login");
    localStorage.removeItem("restore-demo-role");
    localStorage.removeItem("restore-demo-provider");
    window.location.href = "/";
  };

  const toggleLimitedDashboardSelection = (setter, key, maxCount, sectionLabel) => {
    setter((prev) => {
      if (prev.includes(key)) return prev.filter((item) => item !== key);
      if (prev.length >= maxCount) {
        showMessage(`${sectionLabel}은 최대 ${maxCount}개까지 설정할 수 있습니다.`);
        return prev;
      }
      return [...prev, key];
    });
  };

  const openNotification = (notification) => {
    setNotifications((prev) => prev.map((item) => item.id === notification.id ? { ...item, read: true } : item));
    setNotificationOpen(false);
    go(notification.page);
  };

  const setLedgerMode = (mode) => {
    setLedgerViewMode(mode);
    const ranges = {
      "월": { start: "2026-06-01", end: "2026-06-30" },
      "주": { start: "2026-06-08", end: "2026-06-14" },
      "일": { start: "2026-06-12", end: "2026-06-12" },
    };
    setLedgerPeriod(ranges[mode]);
  };

  const selectBusiness = (businessId) => {
    const next = businesses.find((item) => item.id === businessId);
    if (!next) return;
    setSelectedBusinessId(next.id);
    setBusinessSwitcherOpen(false);
    showMessage(`현재 사업장이 ${next.name}(으)로 변경되었습니다.`);
  };

  const saveDiagnosisResult = () => {
    if (savedDiagnosisIds.includes(activeDiagnosis.id)) {
      showMessage("이미 저장된 진단 결과입니다.");
      return;
    }
    setSavedDiagnosisIds((prev) => [...prev, activeDiagnosis.id]);
    showMessage("진단 결과가 저장되었습니다. 진단 이력 조회에서 확인할 수 있습니다.");
  };

  const updateTradeApplication = (id, status) => {
    setTradeApplications((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status } : item))
    );
    showMessage(`거래 신청을 ${status === "승인" ? "승인" : "거절"}했습니다.`);
  };


  const toggleTask = (taskId) => {
    setSelectedTaskIds((prev) =>
      prev.includes(taskId) ? prev.filter((id) => id !== taskId) : [...prev, taskId]
    );
  };

  const generatePlanTasks = () => {
    setGeneratedPlanConfig({ ...planConfig });
    setTasksGenerated(true);
    setAssignments({});
    setSelectedTaskIds(
      planConfig.format === "1주차 단위"
        ? ["TASK-001", "TASK-002", "TASK-003", "TASK-005", "TASK-007", "TASK-009", "TASK-010", "TASK-011", "TASK-013", "TASK-016"]
        : ["TASK-001", "TASK-003", "TASK-005", "TASK-007", "TASK-010", "TASK-013", "TASK-016"]
    );
    showMessage(`${planConfig.format} 조건으로 AI 실행 계획을 생성했습니다. 생성 후 형식과 기간은 변경할 수 없습니다.`);
  };

  const resetPlanGeneration = () => {
    setTasksGenerated(false);
    setGeneratedPlanConfig(null);
    setSelectedTaskIds([]);
    setAssignments({});
  };

  const openAssignmentModal = (date) => {
    const group = getTaskGroupForDate(
      planConfig.format,
      date,
      recommendedTasksSeed
    );
    const allowedIds = new Set(group.tasks.map((task) => task.id));
    const firstAvailable = selectedTasks.find(
      (task) => allowedIds.has(task.id) && !assignments[task.id]
    );

    setAssignmentModal({
      open: true,
      date,
      selectedTaskId: firstAvailable?.id || "",
    });
  };

  const closeAssignmentModal = () => {
    setAssignmentModal({
      open: false,
      date: "",
      selectedTaskId: "",
    });
  };

  const confirmAssignment = () => {
    if (!assignmentModal.date || !assignmentModal.selectedTaskId) return;

    setAssignments((prev) => ({
      ...prev,
      [assignmentModal.selectedTaskId]: assignmentModal.date,
    }));

    closeAssignmentModal();
  };

  const removeAssignment = (taskId) => {
    setAssignments((prev) => {
      const next = { ...prev };
      delete next[taskId];
      return next;
    });
  };

  const toggleComplete = (taskId) => {
    setCompletedTaskIds((prev) =>
      prev.includes(taskId) ? prev.filter((id) => id !== taskId) : [...prev, taskId]
    );
  };

  const isActiveNav = (key) => {
    if (key === "diagnosis-start") return page.startsWith("diagnosis");
    if (key === "plan-generate") return page.startsWith("plan");
    if (key === "market") return page.startsWith("market");
    if (key === "product-list") {
      return page.startsWith("product") || page.startsWith("waste");
    }
    return page === key;
  };

  return (
    <div className="restore-app">
      <aside className="sidebar">
        <div className="brand-row">
          <div className="brand">re:store</div>
          <button className="brand-notification" onClick={() => setNotificationOpen((prev) => !prev)} aria-label={`읽지 않은 알림 ${unreadNotificationCount}건`} aria-expanded={notificationOpen}>🔔{unreadNotificationCount > 0 && <b>{unreadNotificationCount}</b>}</button>
          {notificationOpen && (
            <section className="notification-popover">
              <div className="notification-popover-head">
                <div><b>알림</b><small>최근 운영 알림을 확인하세요.</small></div>
                <button onClick={() => setNotifications((prev) => prev.map((item) => ({ ...item, read: true })))}>모두 읽음</button>
              </div>
              <div className="notification-list">
                {notifications.map((item) => (
                  <button key={item.id} className={item.read ? "read" : "unread"} onClick={() => openNotification(item)}>
                    <span className="notification-dot" />
                    <span><b>{item.title}</b><small>{item.description}</small><time>{item.time}</time></span>
                  </button>
                ))}
              </div>
            </section>
          )}
        </div>
        <nav className="sidebar-nav">
          <button className={`nav-item ${page === "dashboard" ? "active" : ""}`} onClick={() => go("dashboard")}><span className="nav-icon">▦</span><span>대시보드</span></button>

          <SidebarGroup icon="▣" label="사업장" open={openMenu.business} active={page.startsWith("business")} onToggle={() => setOpenMenu((prev) => ({ ...prev, business: !prev.business }))}>
            <SidebarSubItem active={page === "business-list"} onClick={() => go("business-list")}>사업장 목록</SidebarSubItem>
            <SidebarSubItem active={page === "business-register"} onClick={() => go("business-register")}>사업장 등록</SidebarSubItem>
            <SidebarSubItem active={page === "business-detail"} onClick={() => go("business-detail")}>사업장 정보 수정</SidebarSubItem>
          </SidebarGroup>

          <SidebarGroup icon="▣" label="장부 관리" open={openMenu.ledger} active={page.startsWith("ledger") || page.startsWith("sales-") || page.startsWith("expense-")} onToggle={() => setOpenMenu((prev) => ({ ...prev, ledger: !prev.ledger }))}>
            <SidebarSubItem active={page === "ledger-main"} onClick={() => go("ledger-main")}>장부 메인</SidebarSubItem>
            <SidebarSubItem active={["ledger-entry", "sales-input", "expense-input", "ledger-detail"].includes(page)} onClick={() => go("ledger-entry")}>장부 입력·내역</SidebarSubItem>
          </SidebarGroup>

          <button type="button" className="nav-item" onClick={() => { window.location.href = "/pos"; }}><span className="nav-icon">▤</span><span>POS</span></button>

          <SidebarGroup icon="◫" label="상품·재고" open={openMenu.inventory} active={page.startsWith("product") || page.startsWith("waste")} onToggle={() => setOpenMenu((prev) => ({ ...prev, inventory: !prev.inventory }))}>
            <SidebarSectionLabel>상품·메뉴 관리</SidebarSectionLabel>
            <SidebarSubItem active={page === "product-list"} onClick={() => go("product-list")}>상품 관리</SidebarSubItem>
            <SidebarSubItem active={page === "product-margin"} onClick={() => go("product-margin")}>목표 마진 관리</SidebarSubItem>
            <SidebarSectionLabel>폐기 재고</SidebarSectionLabel>
            <SidebarSubItem active={page === "waste-list"} onClick={() => go("waste-list")}>폐기 관리</SidebarSubItem>
            <SidebarSubItem active={page === "waste-stats"} onClick={() => go("waste-stats")}>폐기 통계·분석</SidebarSubItem>
          </SidebarGroup>

          <SidebarGroup icon="⇄" label="데이터 연동" open={openMenu.integration} active={page.startsWith("integration") || page.startsWith("delivery-")} onToggle={() => setOpenMenu((prev) => ({ ...prev, integration: !prev.integration }))}>
            <SidebarSubItem active={page === "integration-main"} onClick={() => go("integration-main")}>연동 방식 안내</SidebarSubItem>
            <SidebarSubItem active={page === "delivery-link"} onClick={() => go("delivery-link")}>배달앱 자동 연동</SidebarSubItem>
            <SidebarSubItem active={page === "delivery-upload"} onClick={() => go("delivery-upload")}>정산 파일 업로드</SidebarSubItem>
            <SidebarSubItem active={page === "integration-history"} onClick={() => go("integration-history")}>연동 이력</SidebarSubItem>
          </SidebarGroup>

          <SidebarGroup icon="✦" label="AI 진단" open={openMenu.diagnosis} active={page.startsWith("diagnosis")} onToggle={() => setOpenMenu((prev) => ({ ...prev, diagnosis: !prev.diagnosis }))}>
            <SidebarSubItem active={page === "diagnosis-start" || page === "diagnosis-result"} onClick={() => go("diagnosis-start")}>진단 요청</SidebarSubItem>
            <SidebarSubItem active={page === "diagnosis-history"} onClick={() => go("diagnosis-history")}>진단 이력 조회</SidebarSubItem>
          </SidebarGroup>

          <SidebarGroup icon="☑" label="실행 계획" open={openMenu.plan} active={page.startsWith("plan")} onToggle={() => setOpenMenu((prev) => ({ ...prev, plan: !prev.plan }))}>
            <SidebarSubItem active={page === "plan-generate" || page === "plan-assign" || page === "plan-preview"} onClick={() => go("plan-generate")}>실행 계획 생성</SidebarSubItem>
            <SidebarSubItem active={page === "plan-detail"} onClick={() => go("plan-detail")}>실행 계획 조회</SidebarSubItem>
            <SidebarSubItem active={page === "plan-history" || page === "plan-history-detail"} onClick={() => go("plan-history")}>계획 이력 조회</SidebarSubItem>
          </SidebarGroup>

          <button className={`nav-item ${page.startsWith("market") ? "active" : ""}`} onClick={() => go("market")}><span className="nav-icon">▥</span><span>상권 분석</span></button>

          <SidebarGroup icon="◆" label="구독" open={openMenu.subscription} active={page.startsWith("subscription")} onToggle={() => setOpenMenu((prev) => ({ ...prev, subscription: !prev.subscription }))}>
            <SidebarSubItem active={page === "subscription-main"} onClick={() => go("subscription-main")}>구독 상품</SidebarSubItem>
            <SidebarSubItem active={page === "subscription-detail"} onClick={() => go("subscription-detail")}>내 구독</SidebarSubItem>
          </SidebarGroup>

          <button className="nav-item" onClick={() => { window.location.href = "/community"; }}><span className="nav-icon">♧</span><span>커뮤니티</span></button>

          <SidebarGroup icon="◉" label="계정" open={openMenu.account} active={page.startsWith("account")} onToggle={() => setOpenMenu((prev) => ({ ...prev, account: !prev.account }))}>
            <SidebarSubItem active={page === "account-profile"} onClick={() => go("account-profile")}>개인정보 조회/수정</SidebarSubItem>
            <SidebarSubItem active={page === "account-password"} onClick={() => go("account-password")}>비밀번호 변경</SidebarSubItem>
            <SidebarSubItem active={page === "account-social"} onClick={() => go("account-social")}>소셜 계정 연동</SidebarSubItem>
            <SidebarSubItem active={page === "account-terms"} onClick={() => go("account-terms")}>약관/개인정보처리방침</SidebarSubItem>
          </SidebarGroup>
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-support-links">
            <button onClick={() => { window.location.href = "/guide"; }}>이용 방법</button>
            <button onClick={() => { window.location.href = "/support"; }}>고객센터·문의</button>
          </div>
          <div className="sidebar-user-row">
            <button className="user-card user-card-button" onClick={() => go("account-profile")}>
              <span className="avatar">RS</span>
              <div>
                <b>{account.nickname}</b>
                <small>{account.email}</small>
              </div>
            </button>
            <button className="sidebar-logout-button" onClick={logout} title="로그아웃" aria-label="로그아웃">↪<span>로그아웃</span></button>
          </div>
          <div className="business-switcher">
            {businessSwitcherOpen && (
              <div className="business-switcher-menu">
                <small>관리할 사업장 선택</small>
                {businesses.map((item) => (
                  <button key={item.id} className={selectedBusinessId === item.id ? "selected" : ""} onClick={() => selectBusiness(item.id)}>
                    <span><b>{item.name}</b><small>{item.category}</small></span>
                    {selectedBusinessId === item.id && <strong>✓</strong>}
                  </button>
                ))}
                <button className="add-business-option" onClick={() => { setBusinessSwitcherOpen(false); go("business-register"); }}>＋ 사업장 추가</button>
              </div>
            )}
            <button className="mini-card sidebar-business-card" onClick={() => setBusinessSwitcherOpen((prev) => !prev)} aria-expanded={businessSwitcherOpen}>
              <span><small>현재 사업장 변경</small><b>{businesses.find((item) => item.id === selectedBusinessId)?.name || business.name}</b></span>
              <strong>{businessSwitcherOpen ? "⌃" : "⌄"}</strong>
            </button>
          </div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar topbar-clean">
          <div className="topbar-spacer" />
        </header>

        {page === "diagnosis-start" && (
          <Screen
            className="diagnosis-request-screen compact-one-page"
            title="AI 진단 요청"
            subtitle="분석 기간과 고민 내용을 바탕으로 현재 경영 상태를 진단합니다."
            actions={(
              <div className="diagnosis-top-actions">
                <button className="ghost" onClick={() => go("dashboard")}>취소</button>
                <button className="primary" disabled={!diagnosisReady} onClick={() => { setDiagnosisRequested(true); setSelectedHistoryDiagnosis(null); go("diagnosis-result"); }}>AI 진단 요청</button>
              </div>
            )}
          >
            <div className="diagnosis-progress-strip">
              <span className={diagnosisReady ? "done" : "active"}><b>1</b>데이터 확인</span>
              <span><b>2</b>기간 선택</span>
              <span><b>3</b>진단 목적</span>
              <span><b>4</b>요청</span>
            </div>

            <div className="diagnosis-request-layout">
              <section className="card diagnosis-readiness-card">
                <div className="section-heading-row">
                  <div><small>STEP 1</small><h3>진단 가능 여부</h3></div>
                  <span className={`readiness-badge ${diagnosisReady ? "ready" : "pending"}`}>{diagnosisReady ? "진단 가능" : "확인 전"}</span>
                </div>
                <p>선택한 기간의 장부와 필수 데이터가 충분한지 확인합니다.</p>
                <InfoTable
                  rows={[
                    ["사업장", businesses.find((item) => item.id === selectedBusinessId)?.name || business.name],
                    ["분석 기간", diagnosisPeriodPreview.period],
                    ["필수 데이터", diagnosisReady ? "충족" : "확인 전"],
                    ["부족 항목", diagnosisReady ? "없음" : "확인 필요"],
                  ]}
                />
                {!diagnosisReady && (
                  <div className="missing-data-actions compact">
                    <b>데이터가 부족할 때 바로가기</b>
                    <button onClick={() => go("sales-input")}>매출 입력</button>
                    <button onClick={() => go("expense-input")}>지출 입력</button>
                    <button onClick={() => go("product-list")}>상품 원가</button>
                  </div>
                )}
                <button className="primary full-width-button" onClick={() => setDiagnosisReady(true)}>진단 가능 여부 확인</button>
              </section>

              <section className="card diagnosis-condition-card">
                <div className="section-heading-row"><div><small>STEP 2~3</small><h3>진단 요청 조건</h3></div><span className="tag green">{diagnosisPeriod}</span></div>
                <div className="chip-row diagnosis-period-chips">
                  {["최근 3개월", "최근 6개월", "최근 12개월", "직접 설정"].map((period) => (
                    <button key={period} className={`chip ${diagnosisPeriod === period ? "active" : ""}`} onClick={() => { setDiagnosisPeriod(period); setDiagnosisReady(false); }}>{period}</button>
                  ))}
                </div>
                {diagnosisPeriod === "직접 설정" && (
                  <div className="form-grid compact-date-range">
                    <label>시작일<input type="date" value={diagnosisCustomPeriod.start} onChange={(event) => setDiagnosisCustomPeriod((prev) => ({ ...prev, start: event.target.value }))} /></label>
                    <label>종료일<input type="date" value={diagnosisCustomPeriod.end} min={diagnosisCustomPeriod.start} onChange={(event) => setDiagnosisCustomPeriod((prev) => ({ ...prev, end: event.target.value }))} /></label>
                  </div>
                )}
                <div className="diagnosis-period-preview compact">
                  <span><small>분석 기간</small><b>{diagnosisPeriodPreview.period}</b></span>
                  <span><small>매출</small><b>{diagnosisPeriodPreview.sales}</b></span>
                  <span><small>지출</small><b>{diagnosisPeriodPreview.expense}</b></span>
                  <span><small>거래</small><b>{diagnosisPeriodPreview.transactions}</b></span>
                </div>
                <label className="label">진단 목적</label>
                <div className="chip-row purpose-chip-row"><Chip active>매출 감소</Chip><Chip active>순이익 저하</Chip><Chip>원가 부담</Chip><Chip>재고 낭비</Chip></div>
                <label className="label">추가 고민</label>
                <textarea readOnly value={"최근 3개월 동안 평일 매출이 줄고 원재료 단가가 올라 실제 수익성이 걱정됩니다."} />
                <label className={`market-diagnosis-toggle ${includeMarketData ? "selected" : ""}`}>
                  <input type="checkbox" checked={includeMarketData} onChange={(event) => setIncludeMarketData(event.target.checked)} />
                  <span><b>상권 데이터를 진단에 반영</b><small>추정매출, 점포 수, 생활인구와 상권 변화지표를 참고 데이터로 함께 전달합니다.</small></span>
                  <em>{includeMarketData ? "포함" : "제외"}</em>
                </label>
              </section>
            </div>

            <section className="card diagnosis-data-strip">
              <div><small>AI 전달 데이터</small><b>{includeMarketData ? "장부 거래 · 상품 원가 · 폐기 내역 · 상권 정보" : "장부 거래 · 상품 원가 · 폐기 내역"}</b></div>
              <div className="diagnosis-key-metrics">
                {diagnosisSummary.metrics.slice(0, 4).map((metric) => <span key={metric.label}><small>{metric.label}</small><b>{metric.value}</b></span>)}
              </div>
            </section>

          </Screen>
        )}

        {page === "diagnosis-history" && (
          <Screen title="진단 이력 조회" subtitle="과거에 실행한 AI 진단 결과를 최신순으로 확인하고 상세 결과로 이동합니다.">
            <section className="card history-toolbar">
              <div className="history-filter-row">
                <input placeholder="진단 제목 또는 한줄평 검색" />
                <select>
                  <option>전체 진단 목적</option>
                  <option>매출 감소</option>
                  <option>원가 부담</option>
                  <option>종합 진단</option>
                </select>
                <select>
                  <option>전체 기간</option>
                  <option>최근 3개월</option>
                  <option>최근 6개월</option>
                </select>
                <select>
                  <option>최신순</option>
                  <option>점수 높은 순</option>
                  <option>점수 낮은 순</option>
                </select>
              </div>
            </section>

            <section className="history-intro">
              <div>
                <span className="tag green">저장된 진단</span>
                <h2>이전에 진행한 AI 진단을 확인하세요.</h2>
                <p>진단 조건, 점수, 한줄평을 비교하고 필요한 결과의 상세 화면으로 이동할 수 있습니다.</p>
              </div>
              <button className="primary" onClick={() => go("diagnosis-start")}>새 AI 진단 요청</button>
            </section>

            <section className="card history-main-card">
              <div className="history-list-header">
                <b>전체 {diagnosisHistory.length}건</b>
                <span>최신순</span>
              </div>
              <DiagnosisHistoryCards
                items={diagnosisHistory}
                onOpen={(item) => {
                  setSelectedHistoryDiagnosis(item);
                  go("diagnosis-result");
                }}
              />
            </section>
          </Screen>
        )}

        {page === "diagnosis-result" && (
          <Screen
            className="diagnosis-result-screen compact-one-page"
            title="AI 진단 결과"
            subtitle={`${activeDiagnosis.period} 데이터를 바탕으로 현재 경영 상태를 분석했습니다.`}
            actions={(
              <div className="diagnosis-top-actions">
                <button className="ghost" onClick={() => go("diagnosis-start")}>다시 진단</button>
                <button className="ghost" onClick={saveDiagnosisResult}>{savedDiagnosisIds.includes(activeDiagnosis.id) ? "저장됨" : "결과 저장"}</button>
                <button className="primary" disabled={Boolean(selectedHistoryDiagnosis)} onClick={() => go("plan-generate")} title={selectedHistoryDiagnosis ? "과거 진단 결과에서는 새 실행 계획을 생성할 수 없습니다." : "실행 계획 생성"}>
                  {selectedHistoryDiagnosis ? "과거 진단 · 계획 생성 불가" : "실행 계획 만들기"}
                </button>
              </div>
            )}
          >
            <section className="result-hero">
              <div className="score-card">
                <small>종합 점수</small>
                <strong>{activeDiagnosis.score}점</strong>
                <span>{activeDiagnosis.grade}</span>
              </div>
              <div className="card grow">
                <h3>한줄평</h3>
                <h2>{activeDiagnosis.oneLine}</h2>
                <p>{activeDiagnosis.mainSummary}</p>
              </div>
            </section>

            <MetricGrid metrics={activeDiagnosis.metrics.slice(0, 5)} />

            <section className="card">
              <h3>요약 카드</h3>
              <p className="muted">카드를 누르면 AI가 진단한 해당 영역의 전체 내용을 볼 수 있습니다.</p>
              <div className="summary-card-grid">
                {Object.keys(activeDiagnosis.details).map((key) => (
                  <button key={key} className="summary-card" onClick={() => setSelectedDiagnosisDetail(key)}>
                    <b>{key}</b>
                    <small>{activeDiagnosis.details[key].slice(0, 48)}...</small>
                    <span className="card-open-label">전체 내용 보기 →</span>
                  </button>
                ))}
              </div>
            </section>

            {selectedDiagnosisDetail && (
              <div className="modal-backdrop" onClick={() => setSelectedDiagnosisDetail(null)}>
                <section className="diagnosis-modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
                  <div className="modal-header">
                    <div>
                      <span className="tag green">AI 진단 상세</span>
                      <h2>{selectedDiagnosisDetail}</h2>
                    </div>
                    <button className="modal-close" onClick={() => setSelectedDiagnosisDetail(null)} aria-label="닫기">×</button>
                  </div>
                  <div className="modal-body diagnosis-modal-sections">
                    <div className="diagnosis-detail-meta">
                      <span><b>분석 기간</b>{activeDiagnosis.period}</span>
                      <span><b>진단 목적</b>{activeDiagnosis.purpose.join(", ")}</span>
                      <span><b>종합 점수</b>{activeDiagnosis.score}점</span>
                    </div>
                    <section>
                      <h3>AI 분석 내용</h3>
                      <p>{activeDiagnosis.details[selectedDiagnosisDetail]}</p>
                    </section>
                    <section className="data-caution">
                      <h3>데이터 사용 기준</h3>
                      <p>제공된 장부·상품·재고 데이터 범위에서만 분석하며, 없는 수치는 임의로 추정하지 않습니다.</p>
                    </section>
                  </div>
                  <div className="modal-footer">
                    <button className="primary" onClick={() => setSelectedDiagnosisDetail(null)}>확인</button>
                  </div>
                </section>
              </div>
            )}

          </Screen>
        )}

        {page === "plan-generate" && (
          <Screen title="실행 계획 생성" subtitle="AI 진단 결과를 바탕으로 실행 계획 생성 조건을 선택합니다.">
            <PlanStepper active={tasksGenerated ? 2 : 1} />

            <div className="grid two">
              <section className="card">
                <h3>계획 생성 조건</h3>
                <label className="label">계획 형식</label>
                <div className="chip-row">
                  {["1주차 단위", "2주차 단위"].map((format) => (
                    <button
                      key={format}
                      className={`chip ${planConfig.format === format ? "active" : ""}`}
                      disabled={tasksGenerated}
                      onClick={() => { if (!tasksGenerated) { setPlanConfig((prev) => ({ ...prev, format })); setAssignments({}); } }}
                    >
                      {format}
                    </button>
                  ))}
                </div>
                <div className="form-grid">
                  <label>
                    시작일
                    <input
                      type="date"
                      value={planConfig.periodStart}
                      disabled={tasksGenerated}
                      onChange={(e) => setPlanConfig((prev) => ({ ...prev, periodStart: e.target.value }))}
                    />
                  </label>
                  <label>
                    종료일
                    <input
                      type="date"
                      value={planConfig.periodEnd}
                      disabled={tasksGenerated}
                      onChange={(e) => setPlanConfig((prev) => ({ ...prev, periodEnd: e.target.value }))}
                    />
                  </label>
                </div>
                <label className="label">실행 방향</label>
                <select
                  value={planConfig.direction}
                  disabled={tasksGenerated}
                  onChange={(e) => setPlanConfig((prev) => ({ ...prev, direction: e.target.value }))}
                >
                  <option>매출 회복 중심</option>
                  <option>원가 절감 중심</option>
                  <option>재고 낭비 개선 중심</option>
                  <option>방문 고객 증가 중심</option>
                </select>
                {tasksGenerated && (
                  <div className="plan-config-lock">
                    <b>생성 조건이 고정되었습니다.</b>
                    <p>{generatedPlanConfig?.format} · {generatedPlanConfig?.periodStart} ~ {generatedPlanConfig?.periodEnd} · {generatedPlanConfig?.direction}</p>
                    <button className="ghost" onClick={resetPlanGeneration}>조건 다시 설정</button>
                  </div>
                )}
              </section>

              <section className="card">
                <h3>연결된 AI 진단 요약</h3>
                <InfoTable
                  rows={[
                    ["진단 목적", "매출 감소"],
                    ["핵심 문제", "평일 방문 감소, 원가율 상승"],
                    ["개선 우선순위", "원가 관리, 재고 회전, 메뉴 믹스 최적화"],
                    ["기준 진단", diagnosisSummary.id],
                  ]}
                />
              </section>
            </div>

            {!tasksGenerated ? (
              <section className="empty-state">
                <h3>아직 추천 할 일이 생성되지 않았습니다.</h3>
                <p>계획 생성 조건을 확인한 뒤 버튼을 누르면 AI 추천 할 일 목록이 생성됩니다.</p>
                <button className="primary" onClick={generatePlanTasks}>실행 계획 생성</button>
              </section>
            ) : (
              <>
                <section className="card">
                  <div className="section-heading-row">
                    <div>
                      <h3>AI 추천 할 일 목록</h3>
                      <p className="muted">
                        추천 할 일을 계획 주차별로 확인하고 실제로 진행할 항목만 선택하세요.
                      </p>
                    </div>
                    <span className="plan-format-badge">{planConfig.format}</span>
                  </div>
                  <WeekTaskAccordions
                    format={planConfig.format}
                    tasks={recommendedTasksSeed}
                    selectedTaskIds={selectedTaskIds}
                    onToggle={toggleTask}
                  />
                </section>

                <WeekSelectionWarnings
                  format={planConfig.format}
                  tasks={recommendedTasksSeed}
                  selectedTaskIds={selectedTaskIds}
                />

                <section className="card">
                  <h3>선택한 할 일 요약</h3>
                  <div className="status-grid">
                    <MiniStat label="추천 전체" value={`${recommendedTasksSeed.length}개`} />
                    <MiniStat label="선택 완료" value={`${selectedTaskIds.length}개`} />
                    <MiniStat label="실행 방향" value={planConfig.direction} />
                  </div>
                </section>
              </>
            )}

            <FooterActions>
              <button className="ghost" onClick={() => go("diagnosis-result")}>이전</button>
              <button className="primary" disabled={!tasksGenerated || selectedTaskIds.length === 0} onClick={() => go("plan-assign")}>
                다음: 할 일 배치
              </button>
            </FooterActions>

          </Screen>
        )}

        {page === "plan-assign" && (
          <Screen title="할 일 배치" subtitle="선택한 할 일을 주차별로 확인하며 원하는 날짜에 배치합니다.">
            <PlanStepper active={4} />

            <section className="card">
              <div className="section-heading-row">
                <div>
                  <h3>주차별 실행 일정</h3>
                  <p className="muted">{planConfig.format === "1주차 단위" ? "4개의 주차" : "2개의 2주 구간"}로 나누어 표시합니다. 날짜 칸을 누르면 배치할 할 일을 직접 선택할 수 있습니다.</p>
                </div>
                <span className="plan-format-badge">{planConfig.format}</span>
              </div>
              <WeekAssignmentAccordions
                format={planConfig.format}
                assignments={assignments}
                tasks={selectedTasks}
                onOpenAssignment={openAssignmentModal}
                onRemoveAssignment={removeAssignment}
              />
            </section>

            <section className="card">
              <h3>선택된 할 일 목록</h3>
              <div className="selected-task-grid">
                {selectedTasks.map((task) => (
                  <div key={task.id} className="task-row compact">
                    <span className="tag">{task.category}</span>
                    <div className="task-main">
                      <b>{task.title}</b>
                      <small>{assignments[task.id] ? assignments[task.id] : "미배치"}</small>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="card">
              <h3>배치 현황 요약</h3>
              <div className="status-grid">
                <MiniStat label="선택된 할 일" value={`${selectedTasks.length}개`} />
                <MiniStat label="배치 완료" value={`${assignedTasks.length}개`} />
                <MiniStat label="미배치" value={`${unassignedTasks.length}개`} />
                <MiniStat label="계획 기간" value={`${planConfig.periodStart} ~ ${planConfig.periodEnd}`} />
              </div>
            </section>

            <FooterActions>
              <button className="ghost" onClick={() => go("plan-generate")}>이전</button>
              <button
                className="primary"
                onClick={() => {
                  if (
                    unassignedTasks.length > 0 &&
                    !window.confirm(
                      `미배치 항목이 ${unassignedTasks.length}개 있습니다. 미배치 상태로 미리보기를 진행하시겠습니까?`
                    )
                  ) return;
                  go("plan-preview");
                }}
              >
                다음: 미리보기
              </button>
            </FooterActions>
          </Screen>
        )}

        {page === "plan-preview" && (
          <Screen title="실행 계획 미리보기" subtitle="저장 전에 계획 형식, 할 일, 배치 일정을 최종 확인합니다.">
            <PlanStepper active={3} />

            <section className="card">
              <h3>최종 실행 계획 요약</h3>
              <InfoTable
                rows={[
                  ["계획 제목", "매출 회복 집중 실행 계획"],
                  ["계획 형식", planConfig.format],
                  ["계획 기간", `${planConfig.periodStart} ~ ${planConfig.periodEnd}`],
                  ["전체 목표", "평일 방문을 유도하고 고객 재방문을 늘려 매출 회복의 기반을 마련합니다."],
                ]}
              />
            </section>

            <section className={`card placement-summary ${unassignedTasks.length > 0 ? "has-warning" : ""}`}>
              <div>
                <h3>배치 상태</h3>
                <p>
                  배치 완료 <b>{assignedTasks.length}개</b> · 미배치 <b>{unassignedTasks.length}개</b>
                </p>
              </div>
              {unassignedTasks.length > 0 && (
                <span className="warning-badge">미배치 항목 확인 필요</span>
              )}
            </section>

            <section className="card">
              <h3>주차별 선택 및 배치된 할 일</h3>
              <p className="muted">각 주차를 펼쳐 해당 기간에 배치된 할 일을 확인합니다.</p>
              <PlanWeekAccordions format={planConfig.format} tasks={selectedTasks} assignments={assignments} mode="preview" />
            </section>

            <FooterActions>
              <button className="ghost" onClick={() => go("plan-assign")}>이전</button>
              <button
                className="primary"
                onClick={() => {
                  if (
                    unassignedTasks.length > 0 &&
                    !window.confirm(
                      `미배치 항목 ${unassignedTasks.length}개를 포함한 상태로 저장하시겠습니까?`
                    )
                  ) return;
                  setSavedPlan(true);
                  go("plan-detail");
                }}
              >
                실행 계획 저장
              </button>
            </FooterActions>
          </Screen>
        )}

        {page === "plan-detail" && (
          <Screen title="실행 계획 조회" subtitle="현재 실행 중인 계획의 일정과 완료 상태를 관리합니다.">
            {savedPlan && <div className="success-banner">실행 계획이 저장되었습니다.</div>}

            <section className="result-hero">
              <div className="card grow">
                <span className="tag green">AI 진단 기반</span>
                <h2>매출 회복 집중 실행 계획</h2>
                <p>최근 매출 하락 원인 개선을 위한 실행 계획</p>
                <InfoTable
                  rows={[
                    ["생성일", "2025.05.02"],
                    ["계획 형식", planConfig.format],
                    ["전체 목표", "매출 10% 회복"],
                    ["상태", "진행 중"],
                  ]}
                />
              </div>
              <div className="score-card">
                <small>전체 진행률</small>
                <strong>{Math.round((completedTaskIds.length / Math.max(selectedTasks.length, 1)) * 100)}%</strong>
                <span>{completedTaskIds.length} / {selectedTasks.length} 완료</span>
              </div>
            </section>

            <div className="grid three">
              <section className="card">
                <h3>오늘 할 일</h3>
                {selectedTasks.slice(0, 3).map((task) => (
                  <label key={task.id} className="check-row">
                    <input type="checkbox" checked={completedTaskIds.includes(task.id)} onChange={() => toggleComplete(task.id)} />
                    <span>{task.title}</span>
                  </label>
                ))}
              </section>
              <section className="card warning">
                <h3>미완료 항목 안내</h3>
                <p>배치 날짜가 지났지만 완료되지 않은 할 일을 확인하세요.</p>
                <b>단골 고객 대상 쿠폰 발송</b>
                <small>2일 지연</small>
              </section>
              <section className="card">
                <h3>실행 메모</h3>
                <textarea
                  readOnly
                  value={"오늘 SNS 콘텐츠 이미지 촬영 완료. 오후 2시 업로드 예약 설정 완료. 해시태그와 메뉴 설명 문구는 내일 성과 확인 후 수정 예정."}
                />
              </section>
            </div>

            <section className="card">
              <h3>주차별 실행 항목</h3>
              <p className="muted">주차별 아코디언을 펼쳐 일정, 상태, 완료 여부를 관리합니다.</p>
              <PlanWeekAccordions
                format={planConfig.format}
                tasks={selectedTasks}
                assignments={assignments}
                completedTaskIds={completedTaskIds}
                onToggleComplete={toggleComplete}
                mode="detail"
              />
            </section>

            <FooterActions>
              <button className="ghost" onClick={() => go("plan-generate")}>새 계획 만들기</button>
              <button className="primary" onClick={() => go("market")}>상권 분석 보기</button>
            </FooterActions>

          </Screen>
        )}

        {page === "plan-history" && (
          <Screen title="계획 이력 조회" subtitle="현재 진행 중인 계획을 포함해 이전에 저장한 실행 계획을 모두 확인합니다.">
            <section className="dashboard-kpis">
              <MiniStat label="전체 저장 계획" value={`${planHistory.length}개`} />
              <MiniStat label="현재 실행 중" value={`${planHistory.filter((item) => item.status === "진행 중").length}개`} />
              <MiniStat label="완료 계획" value={`${planHistory.filter((item) => item.status === "완료").length}개`} />
              <MiniStat label="평균 완료율" value={`${Math.round(planHistory.reduce((sum, item) => sum + item.progress, 0) / planHistory.length)}%`} />
            </section>
            <section className="card history-toolbar plan-history-toolbar">
              <input placeholder="계획명 또는 실행 방향 검색" />
              <select><option>전체 상태</option><option>진행 중</option><option>완료</option><option>종료</option></select>
              <select><option>최신순</option><option>완료율 높은 순</option><option>완료율 낮은 순</option></select>
              <button className="primary" onClick={() => showMessage("선택한 조건으로 계획 이력을 조회했습니다.")}>조회</button>
            </section>
            <section className="card">
              <div className="section-heading-row"><div><h3>저장된 실행 계획</h3><p className="muted">진행 중인 계획은 실행 계획 조회에서도 관리할 수 있습니다.</p></div><button className="ghost" onClick={() => go("plan-detail")}>현재 계획 바로가기</button></div>
              <PlanHistoryList items={planHistory} onOpen={(item) => { setSelectedPlanHistoryId(item.id); go("plan-history-detail"); }} />
            </section>
          </Screen>
        )}

        {page === "plan-history-detail" && (
          <Screen title="계획 이력 상세" subtitle="저장 당시의 계획 조건과 실행 결과를 읽기 전용으로 확인합니다.">
            <section className="result-hero plan-history-hero">
              <div className="card grow">
                <div className="section-heading-row"><div><span className="tag green">{selectedPlanHistory.status}</span><h2>{selectedPlanHistory.title}</h2></div><span className="plan-format-badge">{selectedPlanHistory.format}</span></div>
                <InfoTable rows={[["생성일", selectedPlanHistory.createdAt], ["실행 기간", selectedPlanHistory.period], ["실행 방향", selectedPlanHistory.direction], ["계획 상태", selectedPlanHistory.status]]} />
              </div>
              <div className="score-card"><small>최종 완료율</small><strong>{selectedPlanHistory.progress}%</strong><span>{selectedPlanHistory.status === "진행 중" ? "현재 실행 중" : "저장된 결과"}</span></div>
            </section>

            <div className="grid three plan-history-summary-grid">
              <section className="card"><small>완료한 할 일</small><h3>{Math.round(16 * selectedPlanHistory.progress / 100)}개</h3><p>전체 추천 할 일 16개 기준</p></section>
              <section className="card"><small>핵심 실행 영역</small><h3>{selectedPlanHistory.direction.replace(" 중심", "")}</h3><p>진단 결과에서 우선순위가 높았던 영역</p></section>
              <section className="card"><small>기록 상태</small><h3>{selectedPlanHistory.status === "진행 중" ? "계속 업데이트 중" : "수정 불가"}</h3><p>과거 계획은 조회용으로 보관됩니다.</p></section>
            </div>

            <section className="card">
              <h3>계획에 포함된 주요 할 일</h3>
              <div className="history-task-list">
                {recommendedTasksSeed.slice(0, 8).map((task, index) => (
                  <div key={task.id}><span className={index < Math.round(8 * selectedPlanHistory.progress / 100) ? "history-task-status done" : "history-task-status"}>{index < Math.round(8 * selectedPlanHistory.progress / 100) ? "완료" : selectedPlanHistory.status === "진행 중" ? "진행 예정" : "미완료"}</span><span><b>{task.title}</b><small>{task.description}</small></span><em>{task.category}</em></div>
                ))}
              </div>
            </section>
            <FooterActions>
              <button className="ghost" onClick={() => go("plan-history")}>목록으로</button>
              {selectedPlanHistory.status === "진행 중" && <button className="primary" onClick={() => go("plan-detail")}>현재 계획 관리</button>}
            </FooterActions>
          </Screen>
        )}

        {page === "market" && (
          <Screen
            title="상권 분석"
            subtitle="현재 사업장의 주소와 업종을 기준으로 발급받은 공공데이터를 통합해 보여주는 화면입니다."
            actions={(
              <div className="market-title-actions">
                <button className="ghost" onClick={() => setMarketFavorite((prev) => !prev)}>{marketFavorite ? "★ 즐겨찾기 저장됨" : "☆ 즐겨찾기"}</button>
                <button className="primary" disabled={marketLoading} onClick={refreshMarketAnalysis}>{marketLoading ? "데이터 불러오는 중..." : "상권 데이터 새로고침"}</button>
              </div>
            )}
          >
            <section className="card market-query-card">
              <div className="market-business-context">
                <div>
                  <span className="tag green">현재 사업장 자동 적용</span>
                  <h2>{businesses.find((item) => item.id === selectedBusinessId)?.name || business.name}</h2>
                  <p>{businesses.find((item) => item.id === selectedBusinessId)?.address || business.address}</p>
                </div>
                <div className="market-location-code-grid">
                  <span><small>분석 업종</small><b>{marketData.location.category}</b><em>{marketData.location.categoryCode}</em></span>
                  <span><small>행정동</small><b>{marketData.location.adminDong}</b><em>{marketData.location.adminDongCode}</em></span>
                  <span><small>법정동</small><b>{marketData.location.legalDong.split(" ").slice(-1)[0]}</b><em>{marketData.location.legalDongCode}</em></span>
                  <span><small>매칭 상권</small><b>{marketData.location.commercialArea}</b><em>{marketData.location.commercialAreaCode}</em></span>
                </div>
              </div>
              <div className="market-query-controls">
                <div>
                  <label className="label">경쟁 점포 반경</label>
                  <div className="chip-row">
                    {["500m", "1km", "2km"].map((radius) => <button key={radius} className={`chip ${marketRadius === radius ? "active" : ""}`} onClick={() => setMarketRadius(radius)}>{radius}</button>)}
                  </div>
                </div>
                <div>
                  <label className="label">비교 기간</label>
                  <div className="chip-row">
                    {["최근 1개월", "최근 3개월", "최근 6개월"].map((period) => <button key={period} className={`chip ${marketPeriod === period ? "active" : ""}`} onClick={() => setMarketPeriod(period)}>{period}</button>)}
                  </div>
                </div>
                <div className="market-query-result">
                  <small>현재 적용 조건</small>
                  <b>{marketLastQuery.radius} · {marketLastQuery.period}</b>
                  <span>매출·인구는 매칭 상권 기준</span>
                </div>
              </div>
            </section>

            <div className="market-tab-row" role="tablist" aria-label="상권 분석 항목">
              {[
                ["overview", "종합 요약"],
                ["compare", "내 가게 비교"],
                ["sales", "매출·점포"],
                ["population", "인구·고객"],
                ["property", "부동산 참고"],
                ["sources", "데이터 출처"],
              ].map(([key, label]) => <button key={key} className={marketTab === key ? "active" : ""} onClick={() => setMarketTab(key)}>{label}</button>)}
            </div>

            {marketTab === "overview" && (
              <>
                <section className="market-summary-grid">
                  {marketSummaryCards.map((item) => (
                    <article className={`market-summary-card ${item.tone || ""}`} key={item.label}>
                      <div><small>{item.label}</small><span>{item.source}</span></div>
                      <strong>{item.value}</strong>
                      <p>{item.change}</p>
                    </article>
                  ))}
                </section>

                <div className="grid market-overview-grid">
                  <section className="card map-card market-live-map">
                    <div className="section-heading-row"><div><h3>반경 내 동일·유사 업종</h3><p className="muted">소상공인시장진흥공단 상가정보의 좌표·주소 기준</p></div><span className="data-source-badge external">{marketLastQuery.radius}</span></div>
                    <div className="fake-map">
                      <span className="pin mine">내 가게</span>
                      {marketData.stores.slice(0, 4).map((store, index) => <span key={store.name} className={`pin p${index + 1}`}>{store.name.replace(" 성수점", "")}</span>)}
                      <div className="radius-circle" />
                    </div>
                    <div className="map-legend"><span><i className="mine-dot" />현재 사업장</span><span><i />동일·유사 업종</span><b>검색 결과 {activeMarketGroup.sameCategoryStores}개 · {marketData.stores.length}개 미리보기</b></div>
                  </section>

                  <section className="card market-insight-card">
                    <div className="section-heading-row"><div><h3>상권 해석</h3><p className="muted">공공데이터 수치를 기반으로 정리한 참고 문장</p></div><span className="data-source-badge ai">AI 참고 해석</span></div>
                    <div className="market-insight-list">
                      {marketComparisonInsights.slice(0, 3).map((item) => <article className={item.level} key={item.title}><span>{item.level === "positive" ? "강점" : item.level === "attention" ? "확인" : "참고"}</span><div><b>{item.title}</b><p>{item.body}</p></div></article>)}
                    </div>
                  </section>
                </div>

                <section className="card market-compare-preview-card">
                  <div className="section-heading-row"><div><h3>내 가게 비교 미리보기</h3><p className="muted">내 장부·POS와 공공데이터의 동일 기준 지표만 비교합니다.</p></div><div className="source-badge-row"><span className="data-source-badge internal">내 가게</span><span className="data-source-badge external">상권 기준</span></div></div>
                  <div className="market-compare-preview-grid">
                    {marketComparisonRows.slice(0, 4).map((row) => <article key={row.label}><small>{row.label}</small><div><b>{row.mine}</b><span>상권 {row.area}</span></div><strong className={row.status}>{row.diff}</strong></article>)}
                  </div>
                  <div className="market-compare-preview-footer"><span>강점 {marketComparisonSummary.good}개 · 확인 필요 {marketComparisonSummary.warning}개 · 구성 차이 {marketComparisonSummary.different}개</span><button className="ghost" onClick={() => setMarketTab("compare")}>전체 비교 보기</button></div>
                </section>
              </>
            )}

            {marketTab === "compare" && (
              <>
                <section className="card market-comparison-hero">
                  <div>
                    <span className="tag green">내 가게 + 공공데이터 결합</span>
                    <h3>{businesses.find((item) => item.id === selectedBusinessId)?.name || business.name} 비교 결과</h3>
                    <p>내 장부·POS의 {activeBusinessPerformance.periodLabel} 데이터와 {activeMarketBenchmark.benchmarkLabel} 상권 지표를 같은 단위로 환산해 비교합니다.</p>
                  </div>
                  <div className="market-comparison-counts">
                    <span className="good"><small>상권보다 높음</small><b>{marketComparisonSummary.good}개</b></span>
                    <span className="warning"><small>확인 필요</small><b>{marketComparisonSummary.warning}개</b></span>
                    <span className="different"><small>구성 차이</small><b>{marketComparisonSummary.different}개</b></span>
                  </div>
                </section>

                <section className="market-comparison-kpi-grid">
                  {marketComparisonRows.map((row) => (
                    <article className={`market-comparison-kpi ${row.status}`} key={row.label}>
                      <div><small>{row.label}</small><span>{row.basis}</span></div>
                      <strong>{row.mine}</strong>
                      <p>상권 기준 <b>{row.area}</b></p>
                      <em>{row.diff}</em>
                    </article>
                  ))}
                </section>

                <section className="card">
                  <div className="section-heading-row">
                    <div><h3>비교 지표 상세</h3><p className="muted">상권 값은 공개 추정매출과 점포 수를 이용한 점포당 환산값입니다.</p></div>
                    <div className="source-badge-row"><span className="data-source-badge internal">장부·POS</span><span className="data-source-badge external">서울시·소진공</span></div>
                  </div>
                  <div className="market-compare-table detailed">
                    <div className="market-compare-row head"><span>지표</span><span>내 가게</span><span>상권 기준</span><span>차이</span><span>계산 기준</span></div>
                    {marketComparisonRows.map((row) => <div className="market-compare-row" key={row.label}><span><b>{row.label}</b></span><span>{row.mine}</span><span>{row.area}</span><span className={row.status}>{row.diff}</span><span className="basis">{row.basis}</span></div>)}
                  </div>
                </section>

                <div className="grid two market-comparison-charts">
                  <section className="card">
                    <div className="section-heading-row"><div><h3>요일별 매출 구성 비교</h3><p className="muted">내 가게와 동일 업종 상권의 요일별 매출 비중</p></div><span className="data-source-badge external">서울 추정매출</span></div>
                    <div className="market-dual-bar-chart">
                      {marketDayComparison.map((item) => <div key={item.label}><small>{item.label}</small><span className="dual-bars"><i className="mine" style={{ width: `${Math.min(item.mine * 4, 100)}%` }} /><i className="area" style={{ width: `${Math.min(item.area * 4, 100)}%` }} /></span><b>{item.mine}% / {item.area}%</b></div>)}
                    </div>
                    <div className="market-chart-legend"><span><i className="mine" />내 가게</span><span><i className="area" />상권 업종</span></div>
                  </section>
                  <section className="card">
                    <div className="section-heading-row"><div><h3>시간대 수요 활용</h3><p className="muted">내 매출 비중과 상권 생활인구 비중을 함께 확인합니다.</p></div><span className="data-source-badge external">길단위인구</span></div>
                    <div className="market-dual-bar-chart opportunity">
                      {marketTimeOpportunity.map((item) => <div key={item.label}><small>{item.label}</small><span className="dual-bars"><i className="mine" style={{ width: `${Math.min(item.mine * 3.5, 100)}%` }} /><i className="population" style={{ width: `${Math.min(item.population * 3.5, 100)}%` }} /></span><b>{item.mine}% / {item.population}%</b></div>)}
                    </div>
                    <div className="market-chart-legend"><span><i className="mine" />내 매출</span><span><i className="population" />생활인구</span></div>
                  </section>
                </div>

                <div className="grid two market-comparison-context-grid">
                  <section className="card">
                    <div className="section-heading-row"><div><h3>경쟁 환경</h3><p className="muted">선택 반경 안 동일·유사 업종 현황</p></div><span className="data-source-badge external">{marketLastQuery.radius}</span></div>
                    <div className="market-competition-grid">
                      <article><small>동일·유사 업종</small><strong>{activeMarketGroup.sameCategoryStores}개</strong><span>반경 내 조회</span></article>
                      <article><small>프랜차이즈</small><strong>{activeMarketGroup.franchiseStores}개</strong><span>{Math.round(activeMarketGroup.franchiseStores / activeMarketGroup.sameCategoryStores * 100)}%</span></article>
                      <article><small>최근 개업·폐업</small><strong>{activeMarketGroup.openingStores} / {activeMarketGroup.closingStores}</strong><span>공개 기준 기간</span></article>
                      <article><small>가장 가까운 점포</small><strong>{activeMarketGroup.nearestCompetitorDistance}m</strong><span>{marketData.stores[0]?.name}</span></article>
                    </div>
                  </section>
                  <section className="card">
                    <div className="section-heading-row"><div><h3>내부 운영 지표</h3><p className="muted">공공 API에 같은 기준값이 없어 내 가게 추이만 관리합니다.</p></div><span className="data-source-badge internal">상권 직접 비교 제외</span></div>
                    <div className="market-internal-metric-list">
                      {marketInternalMetrics.map((item) => <article key={item.label}><span><small>{item.label}</small><b>{item.value}</b></span><span><em>{item.source}</em><p>{item.note}</p></span></article>)}
                    </div>
                  </section>
                </div>

                <section className="card">
                  <div className="section-heading-row"><div><h3>비교 결과 해석</h3><p className="muted">화면 규칙 기반 설명이며 AI 진단 요청 시 원본 수치와 함께 전달됩니다.</p></div><span className="data-source-badge ai">진단 참고 데이터</span></div>
                  <div className="market-insight-list market-comparison-insights">
                    {marketComparisonInsights.map((item) => <article className={item.level} key={item.title}><span>{item.level === "positive" ? "강점" : item.level === "attention" ? "확인" : "참고"}</span><div><b>{item.title}</b><p>{item.body}</p></div></article>)}
                  </div>
                </section>

                <section className="card subtle market-comparison-rule-note">
                  <b>비교 기준 주의</b>
                  <p>{marketLastQuery.period === "최근 1개월" ? "내 가게는 최근 1개월 데이터이지만 서울 추정매출은 최신 공개 분기를 월 단위로 환산해 비교합니다." : "상권 추정매출은 공개 주기에 맞춰 점포당 월평균으로 환산하며 실제 개별 경쟁 점포의 매출을 의미하지 않습니다."} 원가율·폐기율·임차료 부담률은 동일 기준의 외부 값이 없어 상권 우열 판단에 사용하지 않습니다.</p>
                </section>
              </>
            )}

            {marketTab === "sales" && (
              <>
                <div className="grid two market-detail-grid">
                  <section className="card">
                    <div className="section-heading-row"><div><h3>분기 추정매출 추이</h3><p className="muted">서울시 추정매출-상권 · 단위 억 원</p></div><span className="data-source-badge external">분기 갱신</span></div>
                    <div className="market-column-chart">
                      {marketData.salesTrend.map((item) => <div key={item.period}><span style={{ height: `${Math.round(item.value / 42 * 100)}%` }}><b>{item.value}</b></span><small>{item.period}</small></div>)}
                    </div>
                  </section>
                  <section className="card">
                    <div className="section-heading-row"><div><h3>요일별 매출 비중</h3><p className="muted">선택 상권의 업종 매출 구성</p></div><span className="data-source-badge external">서울 추정매출</span></div>
                    <div className="market-horizontal-chart">
                      {marketData.salesByDay.map(([label, value]) => <div key={label}><small>{label}</small><span><i style={{ width: `${value * 5}%` }} /></span><b>{value}%</b></div>)}
                    </div>
                  </section>
                </div>

                <div className="grid two">
                  <section className="card">
                    <div className="section-heading-row"><div><h3>점포 구조</h3><p className="muted">일반·프랜차이즈·개폐업 현황</p></div><span className="data-source-badge external">서울 점포</span></div>
                    <div className="market-store-stat-list">{marketStoreStats.map(([label, value, note]) => <div key={label}><span>{label}</span><b>{value}</b><em>{note}</em></div>)}</div>
                  </section>
                  <section className="card">
                    <div className="section-heading-row"><div><h3>주변 점포 목록</h3><p className="muted">거리순 · 최대 5개 미리보기</p></div><span className="data-source-badge external">소진공 상가정보</span></div>
                    <div className="market-store-list">{marketData.stores.map((store) => <div key={store.name}><span><b>{store.name}</b><small>{store.address}</small></span><span>{store.type}</span><strong>{store.distance}</strong></div>)}</div>
                  </section>
                </div>
              </>
            )}

            {marketTab === "population" && (
              <>
                <section className="market-population-kpis">
                  <article><small>주민등록 인구</small><strong>15,730명</strong><span>행안부 행정동 기준</span></article>
                  <article><small>일평균 생활인구</small><strong>19,845명</strong><span>서울 길단위인구</span></article>
                  <article><small>직장인구</small><strong>8,420명</strong><span>상권 내 직장 위치 기준</span></article>
                  <article><small>핵심 고객층</small><strong>20~30대</strong><span>전체 유동의 53%</span></article>
                </section>
                <div className="grid two market-detail-grid">
                  <section className="card">
                    <div className="section-heading-row"><div><h3>연령대 구성</h3><p className="muted">주민등록 인구와 생활인구를 구분해 해석합니다.</p></div><span className="data-source-badge external">행안부·서울시</span></div>
                    <div className="market-horizontal-chart population">{marketData.populationByAge.map(([label, value]) => <div key={label}><small>{label}</small><span><i style={{ width: `${value * 3.2}%` }} /></span><b>{value}%</b></div>)}</div>
                  </section>
                  <section className="card">
                    <div className="section-heading-row"><div><h3>시간대별 생활인구</h3><p className="muted">상권 내 활동 인구 비중</p></div><span className="data-source-badge external">길단위인구</span></div>
                    <div className="market-horizontal-chart purple">{marketData.populationByTime.map(([label, value]) => <div key={label}><small>{label}</small><span><i style={{ width: `${value * 3.4}%` }} /></span><b>{value}%</b></div>)}</div>
                  </section>
                </div>
                <section className="card market-data-note"><b>인구 데이터 해석 기준</b><p>주민등록 인구는 실제 거주 기반 수요를, 길단위인구는 해당 지역을 지나거나 머무는 활동 인구를, 직장인구는 상권 내 근무 기반 수요를 보여줍니다. 세 값을 합산하지 않고 각각 비교 지표로 표시합니다.</p></section>
              </>
            )}

            {marketTab === "property" && (
              <>
                <section className="market-property-grid">
                  {marketData.property.map((item) => <article className="card" key={item.label}><small>{item.label}</small><strong>{item.value}</strong><span>{item.change}</span><p>{item.note}</p></article>)}
                </section>
                <section className="card property-context-card">
                  <div><span className="data-source-badge external">한국부동산원</span><h3>임대시장 흐름 참고</h3><p>부동산 통계는 개별 점포의 실제 월세나 보증금을 확정하는 값이 아니라, 지역 단위 시장의 방향을 보여주는 보조 자료로 사용합니다.</p></div>
                  <InfoTable rows={[["적용 지역", "서울 성동구"], ["통계 단위", "시군구 또는 공표 가능 지역"], ["화면 활용", "임대가격·공실·수익률 흐름"], ["제외 항목", "특정 점포의 예상 임대료"]]} />
                </section>
              </>
            )}

            {marketTab === "sources" && (
              <>
                <section className="card">
                  <div className="section-heading-row"><div><h3>공공데이터 연동 구성</h3><p className="muted">키는 React에 저장하지 않고 Spring Boot 서버에서 관리합니다.</p></div><span className="tag green">발급 대상 기준</span></div>
                  <div className="api-source-grid">
                    {publicApiCatalog.map((source) => <article key={source.id}><div><span className={`api-status ${source.status}`}>{source.status === "ready" ? "연동 예정" : source.status === "file" ? "CSV" : "선택"}</span><small>{source.group}</small></div><h4>{source.name}</h4><p>{source.role}</p><footer><span>{source.coverage}</span><b>{source.refresh}</b></footer></article>)}
                  </div>
                </section>
                <div className="grid two">
                  <section className="card"><h3>React가 받을 사업자 확인 응답</h3><InfoTable rows={[["요청", `${frontendApiContract.businessVerification.method} ${frontendApiContract.businessVerification.path}`], ["입력", frontendApiContract.businessVerification.request.join(", ")], ["출력", frontendApiContract.businessVerification.response.join(", ")]]} /></section>
                  <section className="card"><h3>React가 받을 상권 분석 응답</h3><InfoTable rows={[["요청", `${frontendApiContract.marketAnalysis.method} ${frontendApiContract.marketAnalysis.path}`], ["입력", frontendApiContract.marketAnalysis.request.join(", ")], ["출력", frontendApiContract.marketAnalysis.response.join(", ")]]} /></section>
                </div>
              </>
            )}

            <section className="card subtle market-source-footer">
              <div><b>데이터 기준일 {marketData.updatedAt}</b><span>조회일 {marketData.searchedAt}</span></div>
              <p>서울 사업장은 서울시 상권분석서비스의 상세 지표를 우선 사용하고, 전국 공통 점포·인구·법정동·부동산 통계로 부족한 항목을 보완합니다.</p>
            </section>

            <Accordion title="상권 API 오류·데이터 없음 화면 예시" open={openAccordion.marketError} onToggle={() => setOpenAccordion((prev) => ({ ...prev, marketError: !prev.marketError }))}>
              <div className="market-error-state-grid">
                <div className="empty-state small"><h3>일부 데이터만 조회되었습니다.</h3><p>추정매출 응답이 없으면 점포·인구 데이터는 유지하고 매출 카드만 데이터 없음으로 표시합니다.</p><button className="ghost" onClick={refreshMarketAnalysis}>다시 조회</button></div>
                <div className="empty-state small"><h3>주소 코드 매칭이 필요합니다.</h3><p>법정동과 행정동 코드가 연결되지 않으면 사업장 주소 수정 화면으로 이동합니다.</p><button className="ghost" onClick={() => go("business-detail")}>사업장 주소 확인</button></div>
              </div>
            </Accordion>
          </Screen>
        )}

        {page === "dashboard" && (
          <Screen
            title="메인 대시보드"
            subtitle={`${account.nickname}님의 현재 선택 사업장 현황입니다.`}
            actions={<button className="ghost dashboard-customize-button" onClick={() => setDashboardCustomizeOpen((prev) => !prev)}>{dashboardCustomizeOpen ? "편집 닫기" : "대시보드 편집"}</button>}
          >
            {dashboardCustomizeOpen && (
              <section className="card dashboard-customize-panel">
                <div className="dashboard-customize-heading">
                  <div><small>화면 구성 설정</small><h3>사장님이 필요한 정보만 골라 보세요.</h3></div>
                  <p>요약 카드 4개 · 메인 카드 4개 · 바로가기 6개까지 설정할 수 있습니다.</p>
                </div>
                <div className="dashboard-customize-groups">
                  <DashboardOptionGroup
                    title="요약 카드"
                    description="매출·지출·수익처럼 매일 빠르게 확인할 수치"
                    maxCount={4}
                    selected={dashboardSummaryCards}
                    options={dashboardSummaryOptionLabels}
                    onToggle={(key) => toggleLimitedDashboardSelection(setDashboardSummaryCards, key, 4, "요약 카드")}
                  />
                  <DashboardOptionGroup
                    title="메인 카드"
                    description="진단, 실행 계획, 폐기 등 상세 운영 정보"
                    maxCount={4}
                    selected={dashboardWidgets}
                    options={dashboardMainOptionLabels}
                    onToggle={(key) => toggleLimitedDashboardSelection(setDashboardWidgets, key, 4, "메인 카드")}
                  />
                  <DashboardOptionGroup
                    title="주요 화면 바로가기"
                    description="자주 이동하는 관리 화면"
                    maxCount={6}
                    selected={dashboardQuickLinks}
                    options={dashboardQuickLinkOptions.map((item) => [item.id, item.label])}
                    onToggle={(key) => toggleLimitedDashboardSelection(setDashboardQuickLinks, key, 6, "주요 화면 바로가기")}
                  />
                </div>
              </section>
            )}

            <div className="dashboard-kpis dashboard-summary-grid" style={{ "--summary-count": Math.max(1, dashboardSummaryCards.length) }}>
              {dashboardSummaryCards.map((key) => {
                const item = dashboardSummaryData[key];
                if (!item) return null;
                return (
                  <div className={`mini-stat dashboard-summary-stat ${item.tone}`} key={key}>
                    <small>{item.label}</small><b>{item.value}</b><span>{item.change}</span>
                  </div>
                );
              })}
            </div>

            <div className={`dashboard-widget-grid ${dashboardWidgets.length === 1 ? "single-widget" : ""} ${dashboardWidgets.length > 1 && dashboardWidgets.length % 2 === 1 ? "odd-widgets" : ""}`}>
              {dashboardWidgets.includes("diagnosis") && (
                <section className="card dashboard-widget-card">
                  <div className="section-heading-row"><div><small>최근 AI 진단</small><h3>수익성 개선이 필요합니다.</h3></div><span className="score-pill">72점</span></div>
                  <InfoTable rows={[["진단일", "2026.06.08"], ["진단 목적", "매출 감소"], ["우선 확인", "원가율·폐기 금액"]]} />
                  <button className="ghost" onClick={() => { setSelectedHistoryDiagnosis(null); go("diagnosis-result"); }}>진단 결과 보기</button>
                </section>
              )}

              {dashboardWidgets.includes("todayTasks") && (
                <section className="card dashboard-widget-card dashboard-today-card">
                  <div className="section-heading-row"><div><small>진행 중인 실행 계획</small><h3>오늘 할 일</h3></div><span className="today-progress">{completedTaskIds.filter((id) => dashboardTodayTasks.some((task) => task.id === id)).length}/{dashboardTodayTasks.length} 완료</span></div>
                  <div className="dashboard-task-list">
                    {dashboardTodayTasks.map((task) => {
                      const completed = completedTaskIds.includes(task.id);
                      return (
                        <article className={completed ? "completed" : ""} key={task.id}>
                          <button className="task-check-button" onClick={() => toggleComplete(task.id)} aria-label={`${task.title} 완료 상태 변경`}>{completed ? "✓" : ""}</button>
                          <time>{task.time}</time>
                          <div><b>{task.title}</b><small>{task.source}</small></div>
                          <span className={`priority-badge ${task.priority === "높음" ? "high" : "medium"}`}>{task.priority}</span>
                        </article>
                      );
                    })}
                  </div>
                  <button className="ghost" onClick={() => go("plan-detail")}>실행 계획 전체 보기</button>
                </section>
              )}

              {dashboardWidgets.includes("cashflow") && (
                <section className="card dashboard-widget-card">
                  <div className="section-heading-row"><div><small>이번 달 손익</small><h3>순이익 10,560,000원</h3></div><span className="positive-text">+2.7%</span></div>
                  <div className="compact-comparison-list"><span><small>매출</small><b>38,450,000원</b></span><span><small>지출</small><b>27,890,000원</b></span><span><small>원가율</small><b>33.8%</b></span></div>
                  <button className="ghost" onClick={() => go("ledger-main")}>장부 요약 보기</button>
                </section>
              )}

              {dashboardWidgets.includes("waste") && (
                <section className="card dashboard-widget-card compact-dashboard-widget">
                  <div><small>이번 달 폐기 현황</small><h3>3건 · 41,900원</h3><p>지난달보다 폐기 금액이 8.4% 감소했습니다.</p></div>
                  <button className="ghost" onClick={() => go("waste-stats")}>폐기 분석 보기</button>
                </section>
              )}

              {dashboardWidgets.includes("topProducts") && (
                <section className="card dashboard-widget-card">
                  <div className="section-heading-row"><div><small>판매 상위 상품</small><h3>이번 달 TOP 3</h3></div><span className="tag green">POS 기준</span></div>
                  <div className="ranked-product-list"><span><b>1</b>아메리카노<strong>8,640,000원</strong></span><span><b>2</b>카페라떼<strong>6,320,000원</strong></span><span><b>3</b>바닐라 크림 라떼<strong>4,180,000원</strong></span></div>
                  <button className="ghost" onClick={() => go("product-list")}>상품 관리 보기</button>
                </section>
              )}

              {dashboardWidgets.includes("integration") && (
                <section className="card dashboard-widget-card">
                  <div className="section-heading-row"><div><small>데이터 연동 상태</small><h3>최근 연동 정상</h3></div><span className="tag green">완료</span></div>
                  <InfoTable rows={[["POS", "오늘 09:05 반영"], ["배달앱 파일", "6월 10일 검증 완료"], ["미처리 데이터", "0건"]]} />
                  <button className="ghost" onClick={() => go("integration-history")}>연동 이력 보기</button>
                </section>
              )}

              {dashboardWidgets.includes("subscription") && (
                <section className="card dashboard-widget-card compact-dashboard-widget">
                  <div><small>구독 현황</small><h3>{subscription.plan}</h3><p>{subscription.endDate}까지 이용할 수 있습니다.</p></div>
                  <button className="ghost" onClick={() => go("subscription-detail")}>구독 관리</button>
                </section>
              )}
            </div>

            <section className="card dashboard-quick-links-card">
              <div className="section-heading-row"><h3>주요 화면 바로가기</h3><small>최대 6개</small></div>
              <div className="quick-link-grid dashboard-quick-link-grid">
                {dashboardQuickLinks.map((id) => {
                  const item = dashboardQuickLinkOptions.find((option) => option.id === id);
                  if (!item) return null;
                  return <button key={id} onClick={() => go(id)}><b>{item.label}</b><small>{item.description}</small></button>;
                })}
              </div>
            </section>
          </Screen>
        )}

        {page === "account-profile" && (
          <Screen title="마이페이지" subtitle="본인 계정 정보와 수신 동의 상태를 확인하고 수정합니다.">
            <div className="grid two">
              <section className="card">
                <h3>개인정보 조회</h3>
                <InfoTable rows={[
                  ["이름", account.name],
                  ["닉네임", account.nickname],
                  ["이메일", account.email],
                  ["연락처", account.phone],
                  ["마케팅 수신", account.marketingConsent ? "동의" : "미동의"],
                ]} />
              </section>
              <section className="card">
                <h3>개인정보 수정</h3>
                <label className="label">이름</label>
                <input value={account.name} onChange={(e) => setAccount((prev) => ({ ...prev, name: e.target.value }))} />
                <label className="label">닉네임</label>
                <input value={account.nickname} maxLength={12} onChange={(e) => setAccount((prev) => ({ ...prev, nickname: e.target.value }))} />
                <small className="field-help">대시보드와 커뮤니티에서 실명 대신 표시됩니다.</small>
                <label className="label">연락처</label>
                <input value={account.phone} onChange={(e) => setAccount((prev) => ({ ...prev, phone: e.target.value }))} />
                <label className="check-row">
                  <input type="checkbox" checked={account.marketingConsent} onChange={(e) => setAccount((prev) => ({ ...prev, marketingConsent: e.target.checked }))} />
                  <span>마케팅 정보 수신 동의</span>
                </label>
                <button className="primary" onClick={() => { localStorage.setItem("restore-nickname", account.nickname.trim() || "리본사장"); alert("개인정보가 수정되었습니다."); }}>저장</button>
              </section>
            </div>
          </Screen>
        )}

        {page === "account-password" && (
          <Screen title="비밀번호 변경" subtitle="현재 비밀번호 확인 후 새 비밀번호로 변경합니다.">
            <section className="card narrow-form">
              <label className="label">현재 비밀번호</label><input type="password" defaultValue="password" />
              <label className="label">새 비밀번호</label><input type="password" defaultValue="newpassword1!" />
              <label className="label">새 비밀번호 확인</label><input type="password" defaultValue="newpassword1!" />
              <button className="primary" onClick={() => alert("비밀번호가 변경되었습니다.")}>비밀번호 변경</button>
            </section>
          </Screen>
        )}

        {page === "account-social" && (
          <Screen title="소셜 계정 연동" subtitle="간편 로그인 계정을 연결하거나 해제합니다.">
            <section className="card social-list">
              {["Kakao", "Naver"].map((provider) => {
                const connected = account.socialConnections.includes(provider);
                return (
                  <div className="social-row" key={provider}>
                    <div><b>{provider}</b><small>{connected ? "연동됨" : "연동되지 않음"}</small></div>
                    <button
                      className={connected ? "ghost" : "primary"}
                      onClick={() =>
                        setAccount((prev) => ({
                          ...prev,
                          socialConnections: connected
                            ? prev.socialConnections.filter((item) => item !== provider)
                            : [...prev.socialConnections, provider],
                        }))
                      }
                    >
                      {connected ? "연동 해제" : "연동"}
                    </button>
                  </div>
                );
              })}
            </section>
          </Screen>
        )}

        {page === "account-terms" && (
          <Screen title="약관 및 개인정보 처리방침" subtitle="서비스 이용 약관과 개인정보 처리방침을 확인합니다.">
            <section className="card">
              <div className="tab-row">
                <button className={termsTab === "terms" ? "active" : ""} onClick={() => setTermsTab("terms")}>서비스 이용약관</button>
                <button className={termsTab === "privacy" ? "active" : ""} onClick={() => setTermsTab("privacy")}>개인정보 처리방침</button>
              </div>
              <div className="terms-box">
                {termsTab === "terms" ? (
                  <>
                    <h3>제1조 목적</h3>
                    <p>본 약관은 re:store 서비스 이용과 관련하여 회사와 회원의 권리, 의무 및 책임 사항을 규정합니다.</p>
                    <h3>제2조 서비스 이용</h3>
                    <p>회원은 등록한 사업장과 장부 데이터를 서비스 목적에 맞게 관리할 수 있습니다.</p>
                  </>
                ) : (
                  <>
                    <h3>개인정보 수집 및 이용</h3>
                    <p>서비스 제공에 필요한 최소한의 개인정보를 수집하며 관련 법령과 처리방침에 따라 보호합니다.</p>
                    <h3>보유 및 파기</h3>
                    <p>수집 목적 달성 후 관련 법령에서 정한 기간에 따라 안전하게 파기합니다.</p>
                  </>
                )}
              </div>
            </section>
          </Screen>
        )}

        {page === "account-withdraw" && (
          <Screen title="회원 탈퇴" subtitle="탈퇴 전 데이터 보관 및 제한 조건을 확인하세요.">
            <section className="card danger-zone">
              <h3>회원 탈퇴 안내</h3>
              <p>탈퇴하면 등록한 사업장, 진단 이력, 실행 계획을 더 이상 조회할 수 없습니다.</p>
              <label className="label">탈퇴 사유</label><select><option>서비스를 사용하지 않음</option><option>기능이 부족함</option><option>기타</option></select>
              <label className="label">비밀번호 확인</label><input type="password" />
              <button className="danger-button" onClick={() => alert("테스트 화면에서는 실제 탈퇴되지 않습니다.")}>회원 탈퇴</button>
            </section>
          </Screen>
        )}

        {page === "business-list" && (
          <Screen title="사업장 관리" subtitle="등록된 사업장 목록을 조회하고 현재 관리할 사업장을 선택합니다.">
            <section className="card">
              <div className="section-heading-row"><h3>내 사업장 목록</h3><button className="primary" onClick={() => go("business-register")}>사업장 추가</button></div>
              <div className="business-card-grid">
                {businesses.map((item) => (
                  <article className={`business-card ${selectedBusinessId === item.id ? "selected" : ""}`} key={item.id}>
                    <div className="business-card-top"><span className="tag green">{item.status}</span>{item.representative && <span className="representative-badge">대표 사업장</span>}</div>
                    <h3>{item.name}</h3><p>{item.category}</p><p>{item.address}</p><small>{item.registrationNumber}</small>
                    {item.snsUrl ? <a className="business-sns-link" href={item.snsUrl} target="_blank" rel="noreferrer">홍보 SNS 열기 ↗</a> : <span className="business-sns-empty">등록된 홍보 SNS가 없습니다.</span>}
                    <div className="button-row">
                      <button className="ghost" onClick={() => { setSelectedBusinessId(item.id); go("business-detail"); }}>정보 수정</button>
                      <button className="primary" disabled={selectedBusinessId === item.id} onClick={() => selectBusiness(item.id)}>{selectedBusinessId === item.id ? "현재 사업장" : "현재 사업장으로 선택"}</button>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          </Screen>
        )}

        {page === "business-register" && (
          <Screen title="사업장 등록" subtitle="국세청 사업자 확인 후 기본 정보와 운영 정보를 등록합니다.">
            <div className="grid two business-register-grid">
              <section className="card">
                <div className="section-heading-row"><div><small>STEP 1</small><h3>사업자 확인</h3></div><span className={`verification-state ${businessVerification.status}`}>{businessVerification.status === "verified" ? "확인 완료" : businessVerification.status === "error" ? "확인 필요" : "확인 전"}</span></div>
                <label className="label">사업자등록번호</label>
                <div className="inline-form business-number-row">
                  <input value={newBusinessForm.registrationNumber} onChange={(event) => { setNewBusinessForm((prev) => ({ ...prev, registrationNumber: event.target.value })); setBusinessVerification({ status: "idle", result: null }); }} placeholder="000-00-00000" />
                  <button className="ghost" onClick={() => alert("re:store에 중복 등록된 사업자번호가 없습니다.")}>내부 중복 확인</button>
                </div>
                <div className="form-grid">
                  <label>대표자명<input value={newBusinessForm.representativeName} onChange={(event) => { setNewBusinessForm((prev) => ({ ...prev, representativeName: event.target.value })); setBusinessVerification({ status: "idle", result: null }); }} /></label>
                  <label>개업일<input type="date" value={newBusinessForm.openingDate} onChange={(event) => { setNewBusinessForm((prev) => ({ ...prev, openingDate: event.target.value })); setBusinessVerification({ status: "idle", result: null }); }} /></label>
                </div>
                <button className="primary full-width-button" onClick={verifyBusinessRegistration}>국세청 진위·상태 확인</button>
                {businessVerification.result ? (
                  <div className="business-verification-result success">
                    <div><span>✓</span><b>국세청 등록정보와 일치합니다.</b></div>
                    <InfoTable rows={[["사업자 상태", businessVerification.result.businessStatus], ["과세 유형", businessVerification.result.taxType], ["폐업일", businessVerification.result.closingDate], ["확인 시각", businessVerification.result.checkedAt]]} />
                  </div>
                ) : (
                  <div className="business-verification-guide"><b>왜 먼저 확인하나요?</b><p>휴·폐업 사업자의 등록을 제한하고 사업자번호, 대표자명, 개업일이 국세청 정보와 일치하는지 확인합니다.</p></div>
                )}
              </section>

              <section className="card">
                <div className="section-heading-row"><div><small>STEP 2</small><h3>사업장 정보</h3></div><span className="tag">주소 코드 자동 매칭</span></div>
                <label className="label">사업장명</label><input value={newBusinessForm.name} onChange={(event) => setNewBusinessForm((prev) => ({ ...prev, name: event.target.value }))} />
                <label className="label">업종</label><select value={newBusinessForm.category} onChange={(event) => setNewBusinessForm((prev) => ({ ...prev, category: event.target.value }))}><option>커피전문점</option><option>음식점</option><option>소매업</option><option>미용업</option></select>
                <label className="label">주소</label><div className="inline-form"><input value={newBusinessForm.address} onChange={(event) => setNewBusinessForm((prev) => ({ ...prev, address: event.target.value }))} /><button className="ghost" onClick={() => showMessage("법정동·행정동 코드가 자동으로 매칭되었습니다.")}>주소 찾기</button></div>
                <div className="address-code-preview"><span><small>법정동 코드</small><b>1120011500</b></span><span><small>행정동 코드</small><b>1120069000</b></span></div>
                <label className="label">운영 방식</label><select><option>오프라인 매장</option><option>온라인 병행</option></select>
                <div className="form-grid"><label>영업 요일<input defaultValue="월~일" /></label><label>영업 시간<input defaultValue="09:00 ~ 22:00" /></label></div>
                <label className="label">홍보용 SNS 링크 <span className="optional-label">선택</span></label><input type="url" value={newBusinessForm.snsUrl} onChange={(event) => setNewBusinessForm((prev) => ({ ...prev, snsUrl: event.target.value }))} placeholder="https://www.instagram.com/store" />
                <small className="field-help">인스타그램, 블로그, 스마트플레이스 등 고객에게 공개할 링크를 입력합니다.</small>
              </section>
            </div>
            <section className="card business-api-flow-note">
              <div><b>등록 후 자동 처리</b><span>사업자 확인 → 주소 코드 매칭 → 업종 코드 연결 → 상권 분석 기준 생성</span></div>
              <p>상권 분석에서는 등록된 주소와 업종을 기본값으로 사용하므로 사용자가 다시 지역이나 업종을 고르지 않아도 됩니다.</p>
            </section>
            <FooterActions><button className="ghost" onClick={() => go("business-list")}>취소</button><button className="primary" disabled={businessVerification.status !== "verified"} onClick={() => {
              if (!newBusinessForm.name.trim() || !newBusinessForm.registrationNumber.trim()) return showMessage("사업장명과 사업자등록번호를 입력하세요.");
              if (businessVerification.status !== "verified") return showMessage("국세청 사업자 확인을 먼저 완료하세요.");
              const newBusiness = { id: `BIZ-${String(businesses.length + 1).padStart(3, "0")}`, ...newBusinessForm, status: "운영 중", representative: false };
              setBusinesses((prev) => [...prev, newBusiness]); setSelectedBusinessId(newBusiness.id); setNewBusinessForm({ name: "새 사업장", registrationNumber: "", representativeName: "", openingDate: "", category: "커피전문점", address: "", snsUrl: "" }); setBusinessVerification({ status: "idle", result: null }); showMessage("사업장이 등록되었습니다."); go("business-list");
            }}>사업장 등록</button></FooterActions>
          </Screen>
        )}

        {page === "business-detail" && (
          <Screen title="사업장 정보 수정" subtitle="선택한 사업장의 기본 정보와 홍보용 SNS를 수정합니다.">
            <section className="card">
              {(() => {
                const selected = businesses.find((item) => item.id === selectedBusinessId);
                if (!selected) return <p>사업장을 선택하세요.</p>;
                return <>
                  <InfoTable rows={[["사업장명", selected.name], ["사업자등록번호", selected.registrationNumber], ["업종", selected.category], ["상태", selected.status]]} />
                  <label className="label">주소</label><input value={selected.address} onChange={(event) => setBusinesses((prev) => prev.map((item) => item.id === selected.id ? { ...item, address: event.target.value } : item))} />
                  <label className="label">홍보용 SNS 링크 <span className="optional-label">선택</span></label><input type="url" value={selected.snsUrl || ""} onChange={(event) => setBusinesses((prev) => prev.map((item) => item.id === selected.id ? { ...item, snsUrl: event.target.value } : item))} placeholder="https://" />
                  {selected.snsUrl && <a className="business-sns-link preview" href={selected.snsUrl} target="_blank" rel="noreferrer">등록 링크 미리보기 ↗</a>}
                  <label className="label">영업 시간</label><input defaultValue="09:00 ~ 22:00" />
                  <div className="button-row"><button className="ghost" onClick={() => { setBusinesses((prev) => prev.map((item) => ({ ...item, representative: item.id === selectedBusinessId }))); showMessage("대표 사업장으로 지정되었습니다."); }}>대표 사업장 지정</button><button className="primary" onClick={() => { showMessage("사업장 정보가 수정되었습니다."); go("business-list"); }}>저장</button></div>
                </>;
              })()}
            </section>
          </Screen>
        )}

        {page === "ledger-main" && (
          <Screen title="장부 메인" subtitle="기간별 매출과 지출을 통합 조회하고 이전 기간과 비교합니다.">
            <section className="card ledger-filter-bar">
              <input type="date" defaultValue="2026-06-01" />
              <input type="date" defaultValue="2026-06-30" />
              <select><option>전체 거래</option><option>매출</option><option>지출</option></select>
              <select><option>전체 채널</option><option>오프라인</option><option>배달앱</option><option>스마트스토어</option><option>예약 플랫폼</option></select>
              <button className="primary" onClick={() => showMessage("선택한 조건으로 장부를 조회했습니다.")}>조회</button>
            </section>

            <section className="dashboard-kpis">
              <MiniStat label="기간 총매출" value="14,845,000원" />
              <MiniStat label="일 평균 매출" value="1,484,500원" />
              <MiniStat label="기간 총지출" value="6,920,000원" />
              <MiniStat label="전 기간 대비" value="+8.4%" />
            </section>

            <div className="grid two">
              <section className="card">
                <div className="section-heading-row"><h3>매출 요약</h3><button className="primary" onClick={() => go("ledger-entry")}>장부 입력·내역</button></div>
                <div className="ledger-chart">
                  {[62,74,58,82,69,91,76].map((height,index)=><div key={index}><span style={{height:`${height}%`}}/><small>06.{String(index+6).padStart(2,"0")}</small></div>)}
                </div>
                <p className="ledger-summary-line positive-text">이전 기간보다 평균 매출이 8.4% 증가했습니다.</p>
              </section>
              <section className="card">
                <h3>지출 요약</h3>
                <div className="expense-breakdown">
                  {[ ["재료비","2,680,000원",38], ["인건비","1,950,000원",28], ["임대료","1,500,000원",22], ["광고·수수료","790,000원",12] ].map(([name,value,width])=><div key={name}><span>{name}</span><div><i style={{width:`${width}%`}}/></div><b>{value}</b></div>)}
                </div>
                <p className="ledger-summary-line negative-text">광고·수수료 지출이 이전 기간보다 11.7% 증가했습니다.</p>
              </section>
            </div>

            <section className="card">
              <div className="section-heading-row"><h3>최근 장부</h3><button className="ghost" onClick={() => go("ledger-entry")}>전체 입력·내역 보기</button></div>
              <div className="responsive-data-table">
                <div className="data-row ledger-row data-head"><span>날짜</span><span>총매출</span><span>총지출</span><span>순이익</span><span>메모</span><span>입력 방식</span><span></span></div>
                {ledgerEntries.map((item)=><div className="data-row ledger-row" key={item.id}><span>{item.date}</span><span>{item.sales.toLocaleString()}원</span><span>{item.expense.toLocaleString()}원</span><span className="positive-text">{(item.sales-item.expense).toLocaleString()}원</span><span>{item.memo}</span><span className={`source-tag ${item.source?.includes("POS") ? "pos" : "manual"}`}>{item.source || "직접 입력"}</span><button className="ghost small" onClick={()=>{setSelectedLedgerId(item.id);go("ledger-detail")}}>상세</button></div>)}
              </div>
            </section>
          </Screen>
        )}

        {page === "ledger-entry" && (
          <Screen title="장부 입력·내역" subtitle="매출과 지출을 한곳에서 입력하고 월·주·일 기준으로 나누어 확인합니다.">
            <section className="card ledger-entry-toolbar">
              <div className="ledger-view-modes">
                {["월", "주", "일"].map((mode) => <button key={mode} className={ledgerViewMode === mode ? "active" : ""} onClick={() => setLedgerMode(mode)}>{mode}별</button>)}
              </div>
              <div className="ledger-date-range">
                <input type="date" value={ledgerPeriod.start} onChange={(event) => setLedgerPeriod((prev) => ({ ...prev, start: event.target.value }))} />
                <span>~</span>
                <input type="date" value={ledgerPeriod.end} min={ledgerPeriod.start} onChange={(event) => setLedgerPeriod((prev) => ({ ...prev, end: event.target.value }))} />
                <button className="ghost" onClick={() => showMessage(`${ledgerPeriod.start}부터 ${ledgerPeriod.end}까지 조회했습니다.`)}>조회</button>
              </div>
              <div className="button-row ledger-input-actions">
                <button className="ghost" onClick={() => go("expense-input")}>지출 입력</button>
                <button className="primary" onClick={() => go("sales-input")}>매출 입력</button>
              </div>
            </section>

            <section className="dashboard-kpis">
              <MiniStat label="조회 매출" value={`${filteredLedgerTransactions.filter((item) => item.type === "매출").reduce((sum, item) => sum + item.amount, 0).toLocaleString()}원`} />
              <MiniStat label="조회 지출" value={`${filteredLedgerTransactions.filter((item) => item.type === "지출").reduce((sum, item) => sum + item.amount, 0).toLocaleString()}원`} />
              <MiniStat label="순이익" value={`${(filteredLedgerTransactions.filter((item) => item.type === "매출").reduce((sum, item) => sum + item.amount, 0) - filteredLedgerTransactions.filter((item) => item.type === "지출").reduce((sum, item) => sum + item.amount, 0)).toLocaleString()}원`} />
              <MiniStat label="내역 건수" value={`${filteredLedgerTransactions.length}건`} />
            </section>

            <section className="card ledger-entry-card">
              <div className="ledger-tabs">
                {["통합", "매출", "지출"].map((tab) => <button key={tab} className={ledgerTab === tab ? "active" : ""} onClick={() => setLedgerTab(tab)}>{tab} 내역</button>)}
              </div>
              <div className="responsive-data-table">
                <div className="data-row ledger-transaction-row data-head"><span>날짜</span><span>구분</span><span>항목</span><span>금액</span><span>메모</span><span>입력 방식</span><span></span></div>
                {filteredLedgerTransactions.length === 0 ? <div className="empty-management-state">선택한 기간에 조회되는 장부 내역이 없습니다.</div> : filteredLedgerTransactions.map((item) => (
                  <div className="data-row ledger-transaction-row" key={item.id}>
                    <span>{item.date}</span><span><b className={`ledger-type ${item.type === "매출" ? "sales" : "expense"}`}>{item.type}</b></span><span>{item.category}</span><span className={item.type === "매출" ? "positive-text" : "negative-text"}>{item.type === "매출" ? "+" : "-"}{item.amount.toLocaleString()}원</span><span>{item.memo}</span><span className={`source-tag ${item.source?.includes("POS") ? "pos" : "manual"}`}>{item.source}</span><button className="ghost small" onClick={() => { setSelectedLedgerId(item.entryId); go("ledger-detail"); }}>상세</button>
                  </div>
                ))}
              </div>
            </section>
          </Screen>
        )}

        {page === "sales-input" && (
          <Screen title="매출 입력" subtitle="판매채널과 결제수단을 선택하고 일일 매출을 입력합니다.">
            <SalesInputForm
              onCancel={() => go("ledger-entry")}
              onNext={(data) => {
                const id = `LED-${Date.now()}`;
                setLedgerEntries((prev)=>[{id,date:data.date,sales:Number(data.totalSales),expense:0,memo:data.memo,source:"직접 입력"},...prev]);
                setSelectedLedgerId(id);
                go("expense-input");
              }}
              onSaveOnly={(data) => {
                const id = `LED-${Date.now()}`;
                setLedgerEntries((prev)=>[{id,date:data.date,sales:Number(data.totalSales),expense:0,memo:data.memo,source:"직접 입력"},...prev]);
                setSelectedLedgerId(id);
                go("ledger-entry");
              }}
            />
          </Screen>
        )}

        {page === "expense-input" && (
          <Screen title="지출 입력" subtitle="지출 카테고리와 고정·변동 유형을 선택하고 반복 지출을 설정합니다.">
            <ExpenseInputForm
              onCancel={() => go("ledger-entry")}
              onNoExpense={() => go("ledger-entry")}
              onSave={(data)=>{
                setLedgerEntries((prev)=>prev.map((item)=>item.id===selectedLedgerId?{...item,expense:Number(data.amount)}:item));
                go("ledger-entry");
              }}
            />
          </Screen>
        )}

        {page === "ledger-detail" && (() => {
          const entry = ledgerEntries.find((item)=>item.id===selectedLedgerId) || ledgerEntries[0];
          return (
            <Screen title="장부 상세" subtitle="입력한 매출과 지출 데이터를 상세 조회하고 수정·삭제합니다.">
              <section className="card ledger-detail-summary">
                <div><small>장부 날짜</small><b>{entry?.date || "-"}</b></div>
                <div><small>총매출</small><b>{(entry?.sales || 0).toLocaleString()}원</b></div>
                <div><small>총지출</small><b>{(entry?.expense || 0).toLocaleString()}원</b></div>
                <div><small>순이익</small><b>{((entry?.sales || 0)-(entry?.expense || 0)).toLocaleString()}원</b></div>
              </section>

              <section className="card">
                <div className="section-heading-row"><h3>매출 상세</h3><div className="button-row"><button className="ghost" onClick={()=>go("sales-input")}>수정</button><button className="danger-outline" onClick={()=>showMessage("삭제 사유를 입력한 뒤 선택 매출을 삭제하는 테스트입니다.")}>선택 삭제</button></div></div>
                <div className="ledger-detail-filters"><select><option>전체 판매채널</option><option>오프라인</option><option>배달앱</option></select><select><option>전체 결제수단</option><option>카드</option><option>현금</option></select><input placeholder="상품 또는 카테고리 검색"/></div>
                <AdminSimpleTable rows={[["오프라인","아메리카노","커피","카드","765,000원"],["배달앱","카페라떼","커피","플랫폼 정산","580,000원"],["스마트스토어","원두 500g","상품","카드","500,000원"]]}/>
              </section>

              <section className="card">
                <div className="section-heading-row"><h3>지출 상세</h3><div className="button-row"><button className="ghost" onClick={()=>go("expense-input")}>수정</button><button className="danger-outline" onClick={()=>showMessage("삭제 사유를 입력한 뒤 선택 지출을 삭제하는 테스트입니다.")}>선택 삭제</button></div></div>
                <div className="ledger-detail-filters"><select><option>전체 카테고리</option><option>재료비</option><option>광고비</option></select><select><option>전체 유형</option><option>고정비</option><option>변동비</option></select></div>
                <AdminSimpleTable rows={[["재료비","변동비","원두 및 우유 입고","486,000원"],["광고비","변동비","배달앱 프로모션","150,000원"],["인건비","고정비","일일 인건비","150,000원"]]}/>
              </section>
              <FooterActions><button className="ghost" onClick={()=>go("ledger-entry")}>장부 입력·내역으로</button><button className="danger-button" onClick={()=>{if(window.confirm("장부 전체를 삭제하면 AI 진단에 혼선이 생길 수 있습니다. 삭제하시겠습니까?")){showMessage("삭제 사유 입력 후 삭제되는 테스트입니다.")}}}>장부 전체 삭제</button></FooterActions>
            </Screen>
          );
        })()}

        {page === "integration-main" && (
          <Screen title="데이터 연동" subtitle="POS, 배달앱, 정산 파일 데이터를 장부와 연결합니다.">
            <div className="integration-card-grid">
              <article className="integration-card featured"><span>자동 연동</span><h3>배달앱 계정 연결</h3><p>한 번 연결하면 주문·취소·광고비·정산 데이터를 정기적으로 가져옵니다.</p><ul><li>반복 업로드 불필요</li><li>계정 동의와 로그인 필요</li></ul><button className="primary" onClick={()=>go("delivery-link")}>자동 연동 시작</button></article>
              <article className="integration-card"><span>직접 업로드</span><h3>정산 파일 업로드</h3><p>배달앱에서 내려받은 정산 이미지나 파일을 직접 등록합니다.</p><ul><li>필요할 때만 업로드</li><li>업로드 전 데이터 검증</li></ul><button className="primary" onClick={()=>go("delivery-upload")}>파일 업로드</button></article>
              <article className="integration-card"><span>이력</span><h3>연동 이력</h3><p>연동 방식, 반영 기간, 처리 상태를 확인합니다.</p><button className="ghost" onClick={()=>go("integration-history")}>이력 확인</button></article>
            </div>
          </Screen>
        )}

        {page === "delivery-link" && (
          <Screen title="배달앱 연동" subtitle="외부 데이터 수집 동의 후 배달앱 로그인 과정을 시연합니다.">
            <section className="card delivery-link-flow"><div className="flow-step done"><b>1</b><span>데이터 제공 동의</span></div><div className="flow-step active"><b>2</b><span>배달앱 로그인</span></div><div className="flow-step"><b>3</b><span>매장 선택</span></div><div className="flow-step"><b>4</b><span>연동 완료</span></div></section>
            <section className="card narrow-form"><label className="label">배달앱</label><select><option>배달의민족 테스트</option><option>요기요 테스트</option><option>쿠팡이츠 테스트</option></select><label className="label">배달앱 관리자 ID</label><input defaultValue="ribbon_cafe"/><label className="label">비밀번호</label><input type="password" defaultValue="1234"/><button className="primary" onClick={()=>{setIntegrationHistory(prev=>[{id:`SYNC-${prev.length+1}`,type:"배달앱 연동",source:"배달의민족 테스트",period:"최근 30일",status:"연동 완료",createdAt:"방금 전"},...prev]);showMessage("주문건수, 취소건수, 메뉴 판매량, 광고비, 배달비, 정산 데이터가 연동되었습니다.");go("integration-history")}}>배달앱 로그인 및 연동</button></section>
          </Screen>
        )}

        {page === "delivery-upload" && (
          <Screen title="배달앱 정산 파일 업로드" subtitle="정산 이미지를 읽어 표준 컬럼으로 변환하고 검증 후 장부에 반영합니다.">
            <section className="card upload-dropzone"><div className="upload-icon">⇧</div><h3>정산 이미지 파일을 올려주세요.</h3><p>테스트에서는 이미지 파일을 선택한 것으로 처리합니다.</p><button className="ghost" onClick={()=>showMessage("정산 이미지 파일이 선택되었습니다.")}>파일 선택</button></section>
            <section className="card"><div className="section-heading-row"><h3>추출 데이터 검증</h3><span className="tag green">OCR 완료</span></div><AdminSimpleTable rows={[["정산 기간","2025.05.01 ~ 2025.05.07"],["매출액","4,850,000원"],["수수료","582,000원"],["광고비","310,000원"],["정산 예정액","3,958,000원"]]}/><div className="policy-notice"><b>중복 업로드 방지</b><p>동일 정산 기간의 파일은 다시 업로드할 수 없습니다. 일부 값만 수정할 수 있습니다.</p></div><button className="primary" onClick={()=>{setIntegrationHistory(prev=>[{id:`SYNC-${prev.length+1}`,type:"배달앱 파일",source:"정산 이미지",period:"2025.05.01 ~ 2025.05.07",status:"장부 반영 완료",createdAt:"방금 전"},...prev]);showMessage("검증된 데이터가 장부에 반영되었습니다.");go("integration-history")}}>검증 완료 및 장부 반영</button></section>
          </Screen>
        )}

        {page === "integration-history" && (
          <Screen title="연동 이력" subtitle="POS·배달앱·파일 업로드 이력과 반영 상태를 확인합니다.">
            <section className="card responsive-data-table"><div className="data-row integration-row data-head"><span>연동 유형</span><span>데이터 출처</span><span>반영 기간</span><span>상태</span><span>처리 시각</span></div>{integrationHistory.map(item=><div className="data-row integration-row" key={item.id}><span>{item.type}</span><span>{item.source}</span><span>{item.period}</span><span className="positive-text">{item.status}</span><span>{item.createdAt}</span></div>)}</section>
          </Screen>
        )}

        {page === "subscription-main" && (
          <Screen title="구독 상품" subtitle="구독 기간과 사업장 수에 따른 할인 옵션을 선택합니다.">
            <div className="subscription-grid">
              {[ ["1개월 구독",33000,"할인 없음"], ["3개월 구독",79000,"약 20% 할인"], ["6개월 구독",149000,"약 25% 할인"], ["12개월 구독",269000,"약 32% 할인"] ].map(([name,amount,discount])=><article className={`subscription-card ${name===subscription.plan?"recommended":""}`} key={name}><span>{discount}</span><h3>{name}</h3><strong>{amount.toLocaleString()}원</strong><p>사업장 1개 기준 · 추가 사업장 할인 적용 가능</p><button className="primary" onClick={()=>{setSubscription(prev=>({...prev,plan:name,amount}));go("subscription-checkout")}}>선택</button></article>)}
            </div>
          </Screen>
        )}

        {page === "subscription-checkout" && (
          <Screen title="구독 결제" subtitle="선택한 구독 상품과 결제 정보를 확인합니다.">
            <div className="grid two"><section className="card"><h3>주문 상품</h3><InfoTable rows={[["상품명",subscription.plan],["사업장 수","2개"],["사업장 추가 할인","-10,000원"],["최종 결제 금액",`${subscription.amount.toLocaleString()}원`]]}/></section><section className="card"><h3>결제 수단</h3><label className="check-row"><input type="radio" defaultChecked name="pay"/>신용·체크카드</label><label className="check-row"><input type="radio" name="pay"/>간편결제</label><label className="check-row"><input type="radio" name="pay"/>계좌이체</label><div className="policy-notice"><b>PortOne 결제 API 시연</b><p>테스트에서는 결제 성공 응답을 받은 것으로 처리합니다.</p></div><button className="primary" onClick={()=>{setSubscription(prev=>({...prev,status:"구독중",startDate:"2025.05.11",endDate:"2025.08.10"}));go("subscription-complete")}}>결제하기</button></section></div>
          </Screen>
        )}

        {page === "subscription-complete" && (
          <Screen title="구독 결제 완료" subtitle="결제가 완료되어 프리미엄 기능을 사용할 수 있습니다.">
            <section className="card payment-complete"><div className="complete-icon">✓</div><h2>결제가 완료되었습니다.</h2><p>{subscription.plan} · {subscription.amount.toLocaleString()}원</p><InfoTable rows={[["결제 상태","결제 완료"],["결제 수단",subscription.paymentMethod],["구독 시작일",subscription.startDate],["구독 종료일",subscription.endDate],["영수증","receipt-demo-20250511"]]}/><div className="quick-link-grid"><button onClick={()=>go("dashboard")}>메인 대시보드</button><button onClick={()=>go("diagnosis-start")}>AI 진단</button><button onClick={()=>go("ledger-main")}>장부</button><button onClick={()=>go("subscription-detail")}>구독 상세</button></div></section>
          </Screen>
        )}

        {page === "subscription-detail" && (
          <Screen title="내 구독" subtitle="현재 구독 상태와 결제 내역을 확인하고 연장 또는 취소합니다.">
            <section className="card subscription-current"><div><span className="tag green">{subscription.status}</span><h2>{subscription.plan}</h2><p>{subscription.startDate} ~ {subscription.endDate}</p></div><strong>{subscription.amount.toLocaleString()}원</strong></section>
            <section className="card"><h3>결제 정보</h3><InfoTable rows={[["결제수단",subscription.paymentMethod],["카드사","신한카드"],["승인번호","RESTORE-123456"],["결제일",subscription.startDate],["영수증 URL","receipt-demo-20250511"]]}/><div className="button-row"><button className="primary" onClick={()=>go("subscription-main")}>구독 연장</button><button className="danger-outline" onClick={()=>go("subscription-cancel")}>구독 취소</button></div></section>
          </Screen>
        )}

        {page === "subscription-cancel" && (
          <Screen title="구독 취소" subtitle="환불 가능 기간과 예상 환불 금액을 확인합니다.">
            <section className="card narrow-form"><div className="analysis-alert"><b>예상 환불 금액</b><p>결제 후 5일 이내 서비스 이용이 없는 테스트 조건으로 전액 환불 대상입니다.</p><strong>{subscription.amount.toLocaleString()}원</strong></div><label className="label">취소 사유</label><select><option>서비스를 사용하지 않음</option><option>기능이 부족함</option><option>다른 서비스를 사용함</option><option>기타</option></select><label className="label">상세 사유</label><textarea placeholder="취소 사유를 입력하세요."/><div className="button-row"><button className="ghost" onClick={()=>go("subscription-detail")}>돌아가기</button><button className="danger-button" onClick={()=>{if(window.confirm("구독을 취소하시겠습니까?")){setSubscription(prev=>({...prev,status:"구독취소"}));showMessage("구독이 취소되고 환불 요청이 접수되었습니다.");go("subscription-detail")}}}>구독 취소 및 환불 요청</button></div></section>
          </Screen>
        )}

        {page === "product-list" && (
          <Screen title="상품 관리" subtitle="상품 가격, 원가, 마진과 판매 상태를 한 화면에서 관리합니다.">
            <div className="page-action-header">
              <div />
              <div className="button-row">
                <button className="ghost" onClick={() => setCategoryModalOpen(true)}>카테고리 관리</button>
                <button className="primary" onClick={() => setProductModal({ open: true, mode: "create", productId: null })}>상품 등록</button>
              </div>
            </div>

            <section className="summary-card-grid five-cards">
              <MiniStat label="전체 상품" value={`${products.length}개`} />
              <MiniStat label="판매중인 상품" value={`${products.filter((p) => p.status === "판매중").length}개`} />
              <MiniStat label="중단 상품" value={`${products.filter((p) => p.status === "판매중지").length}개`} />
              <MiniStat label="평균 마진율" value={`${products.length ? (products.reduce((sum, p) => sum + p.marginRate, 0) / products.length).toFixed(1) : 0}%`} />
              <MiniStat label="목표 마진율" value={`${targetMarginRate}%`} />
            </section>

            <section className="card management-filter-row">
              <input value={productKeyword} onChange={(e) => { setProductKeyword(e.target.value); setProductPage(1); }} placeholder="상품명 검색" />
              <select value={productCategoryFilter} onChange={(e) => { setProductCategoryFilter(e.target.value); setProductPage(1); }}>
                <option>전체</option>
                {productCategories.map((category) => <option key={category}>{category}</option>)}
              </select>
              <select value={productStatusFilter} onChange={(e) => { setProductStatusFilter(e.target.value); setProductPage(1); }}>
                <option>전체</option><option>판매중</option><option>판매중지</option>
              </select>
            </section>

            <section className="card responsive-data-table">
              <div className="management-table product-management-table table-head">
                <span>상품명</span><span>카테고리</span><span>판매가</span><span>원가</span><span>마진율</span><span>마진액</span><span>상태</span><span>관리</span>
              </div>
              {filteredProducts.length === 0 ? (
                <div className="empty-management-state">조회된 상품이 없습니다.</div>
              ) : filteredProducts.map((product) => (
                <div className="management-table product-management-table" key={product.id}>
                  <span><b>{product.name}</b><small>{product.id}</small></span>
                  <span>{product.category}</span>
                  <span>{product.salePrice.toLocaleString()}원</span>
                  <span>{product.costPrice.toLocaleString()}원</span>
                  <span className={product.marginRate < targetMarginRate ? "negative-text" : "positive-text"}>{product.marginRate}%</span>
                  <span>{(product.salePrice - product.costPrice).toLocaleString()}원</span>
                  <span><button className={`status-toggle ${product.status === "판매중" ? "on" : ""}`} onClick={() => setProducts((prev) => prev.map((item) => item.id === product.id ? { ...item, status: item.status === "판매중" ? "판매중지" : "판매중" } : item))}>{product.status}</button></span>
                  <span className="table-actions"><button className="ghost small" onClick={() => setProductModal({ open: true, mode: "edit", productId: product.id })}>수정</button><button className="danger-text-button" onClick={() => { if (window.confirm(`${product.name} 상품을 삭제하시겠습니까?`)) setProducts((prev) => prev.filter((item) => item.id !== product.id)); }}>삭제</button></span>
                </div>
              ))}
              <Pagination page={productPage} onChange={setProductPage} />
            </section>
          </Screen>
        )}

        {page === "product-register" && (
          <Screen title="상품·메뉴 등록" subtitle="판매가와 원가를 기준으로 마진과 권장 판매가를 계산합니다.">
            <ProductEditor
              targetMarginRate={targetMarginRate}
              onCancel={() => go("product-list")}
              onSave={(item) => {
                setProducts(prev => [...prev, {...item, id:`PROD-${String(prev.length+1).padStart(3,"0")}`}]);
                go("product-list");
              }}
            />
          </Screen>
        )}

        {page === "product-detail" && (
          <Screen title="상품 상세 및 수정" subtitle="상품 정보를 수정하고 마진을 재계산합니다.">
            <ProductEditor
              initialProduct={products.find(p => p.id === selectedProductId)}
              targetMarginRate={targetMarginRate}
              onCancel={() => go("product-list")}
              onSave={(item) => {
                setProducts(prev => prev.map(p => p.id === selectedProductId ? {...p, ...item} : p));
                go("product-list");
              }}
            />
          </Screen>
        )}

        {page === "product-category" && (
          <Screen title="카테고리·옵션 관리" subtitle="업종별 상품 카테고리와 추가 옵션을 관리합니다.">
            <div className="grid two">
              <section className="card">
                <h3>카테고리</h3>
                {["커피","논커피","디저트","시즌 메뉴"].map(c => <div className="management-row" key={c}><b>{c}</b><button className="ghost small" onClick={() => alert("사용 중인 카테고리는 삭제할 수 없습니다.")}>삭제</button></div>)}
              </section>
              <section className="card">
                <h3>상품 옵션</h3>
                {[["샷 추가","500원"],["디카페인 변경","700원"],["두유 변경","800원"]].map(([n,p]) => <div className="management-row" key={n}><div><b>{n}</b><small>추가 금액 {p}</small></div><button className="ghost small" onClick={() => showMessage("옵션 수정 입력창 테스트입니다.")}>수정</button></div>)}
              </section>
            </div>
          </Screen>
        )}

        {page === "product-margin" && (
          <Screen title="목표 마진 관리" subtitle="목표 마진율과 상품별 권장 판매가를 확인합니다.">
            <section className="card margin-setting-card">
              <div><h3>사업장 목표 마진율</h3><p>AI 진단과 적정 판매가 계산 기준입니다.</p></div>
              <div className="margin-input-row"><input type="number" min="0" max="90" value={targetMarginRate} onChange={e=>setTargetMarginRate(Math.min(90, Math.max(0, Number(e.target.value) || 0)))}/><span>%</span><button className="primary" onClick={() => {
                if (targetMarginRate < 0 || targetMarginRate > 90) {
                  showMessage("목표 마진율은 0% 이상 90% 이하로 입력하세요.");
                  return;
                }
                showMessage("목표 마진율이 저장되었습니다.");
              }}>저장</button></div>
              <small className="field-help">현실적인 판매가 계산을 위해 목표 마진율은 최대 90%까지만 설정할 수 있습니다.</small>
            </section>
            <section className="card responsive-data-table">
              <div className="data-row data-head five"><span>상품</span><span>원가</span><span>현재 판매가</span><span>현재 마진율</span><span>권장 판매가</span></div>
              {products.map(p => {
                const recommend = Math.ceil(p.costPrice/(1-targetMarginRate/100)/100)*100;
                return <div className="data-row five" key={p.id}><span>{p.name}</span><span>{p.costPrice.toLocaleString()}원</span><span>{p.salePrice.toLocaleString()}원</span><span>{p.marginRate}%</span><span><b>{recommend.toLocaleString()}원</b></span></div>
              })}
            </section>
          </Screen>
        )}

        {page === "waste-list" && (
          <Screen title="폐기 관리" subtitle="폐기 내역, 비용과 사유를 한 화면에서 관리합니다.">
            <div className="page-action-header">
              <div />
              <div className="button-row">
                <button className="ghost" onClick={() => setWasteReasonModalOpen(true)}>폐기 사유 관리</button>
                <button className="primary" onClick={() => setWasteModal({ open: true, mode: "create", wasteId: null })}>폐기 등록</button>
              </div>
            </div>

            <section className="summary-card-grid three-cards">
              <MiniStat label="총 폐기 건수" value={`${wasteHistory.length}건`} />
              <MiniStat label="총 폐기 수량" value={`${wasteHistory.reduce((sum, waste) => sum + Number(waste.quantity || 0), 0).toLocaleString()}`} />
              <MiniStat label="총 폐기 금액" value={`${wasteHistory.reduce((sum, waste) => sum + Number(waste.cost || 0), 0).toLocaleString()}원`} />
            </section>

            <section className="card management-filter-row waste-filter-row">
              <input type="date" value={wasteStartDate} onChange={(e) => { setWasteStartDate(e.target.value); setWastePage(1); }} />
              <input type="date" value={wasteEndDate} onChange={(e) => { setWasteEndDate(e.target.value); setWastePage(1); }} />
              <select value={wasteReasonFilter} onChange={(e) => { setWasteReasonFilter(e.target.value); setWastePage(1); }}>
                <option>전체</option>{wasteReasons.map((reason) => <option key={reason}>{reason}</option>)}
              </select>
              <input value={wasteKeyword} onChange={(e) => { setWasteKeyword(e.target.value); setWastePage(1); }} placeholder="품목명 검색" />
            </section>

            <section className="card responsive-data-table">
              <div className="management-table waste-management-table table-head">
                <span>일자</span><span>품목명</span><span>수량</span><span>단위 원가</span><span>폐기 금액</span><span>사유</span><span>관리</span>
              </div>
              {filteredWasteHistory.length === 0 ? (
                <div className="empty-management-state">조회된 폐기 내역이 없습니다.</div>
              ) : filteredWasteHistory.map((waste) => (
                <div className="management-table waste-management-table" key={waste.id}>
                  <span>{waste.date}</span><span><b>{waste.item}</b></span><span>{waste.quantity}{waste.unit}</span><span>{Math.round(waste.cost / Math.max(1, waste.quantity)).toLocaleString()}원</span><span>{waste.cost.toLocaleString()}원</span><span>{waste.reason}</span>
                  <span className="table-actions"><button className="ghost small" onClick={() => waste.status === "승인 완료" ? showMessage("승인된 폐기 내역은 수정할 수 없습니다.") : setWasteModal({ open: true, mode: "edit", wasteId: waste.id })}>수정</button><button className="danger-text-button" onClick={() => { if (window.confirm(`${waste.item} 폐기 내역을 삭제하시겠습니까?`)) setWasteHistory((prev) => prev.filter((item) => item.id !== waste.id)); }}>삭제</button></span>
                </div>
              ))}
              <Pagination page={wastePage} onChange={setWastePage} />
            </section>
          </Screen>
        )}

        {page === "waste-register" && (
          <Screen title="폐기 등록" subtitle="폐기 수량과 원가를 입력하면 폐기 비용을 계산합니다.">
            <WasteEditor onCancel={() => go("waste-list")} onSave={(item) => { setWasteHistory(prev => [{...item, id:`WASTE-${prev.length+1}`}, ...prev]); go("waste-list"); }} />
          </Screen>
        )}

        {page === "waste-stats" && (
          <Screen title="폐기 통계 및 분석" subtitle="반복 폐기 품목과 기간별 추이를 확인합니다.">
            <div className="grid two">
              <section className="card">
                <h3>품목별 폐기 현황</h3>
                {[["우유","52,200원","72%"],["딸기","60,000원","85%"],["케이크","23,400원","45%"]].map(([n,c,w]) => <div className="stat-bar-row" key={n}><span>{n}</span><div><i style={{width:w}}/></div><b>{c}</b></div>)}
              </section>
              <section className="card">
                <h3>AI 폐기 분석</h3>
                <div className="analysis-alert high"><b>고위험 품목: 딸기</b><p>최근 4주 연속 폐기되었으며 판매량 대비 발주량이 높습니다.</p></div>
                <div className="analysis-alert"><b>재고 거래 추천</b><p>폐기 가능성이 높은 바닐라 시럽을 거래 게시글로 등록해 보세요.</p><button className="ghost" onClick={() => { window.location.href = "/community"; }}>재고 거래 커뮤니티로 이동</button></div>
              </section>
            </div>
          </Screen>
        )}

        {page === "trade-list" && (
          <Screen title="재고 거래 게시글" subtitle="요청·제공 글을 검색하고 가까운 사업장 순으로 확인합니다.">
            <section className="card trade-toolbar"><input placeholder="품목명 검색"/><select><option>전체 유형</option><option>요청</option><option>제공</option></select><select><option>전체 상태</option><option>모집중</option><option>예약중</option></select><button className="primary" onClick={() => go("trade-register")}>게시글 등록</button></section>
            <div className="trade-card-grid">
              {tradePosts.map(post => <article className="trade-card" key={post.id}><div className="trade-card-top"><span className={`trade-type ${post.type}`}>{post.type}</span><span>{post.distance}</span></div><h3>{post.title}</h3><p>{post.item} · {post.quantity} · {post.status}</p><div className="button-row"><button className="bookmark-button" onClick={() => setTradePosts(prev => prev.map(p => p.id===post.id?{...p,bookmarked:!p.bookmarked}:p))}>{post.bookmarked?"★ 관심":"☆ 관심"}</button><button className="primary" onClick={() => {setSelectedTradePostId(post.id);go("trade-detail")}}>상세 보기</button></div></article>)}
            </div>
          </Screen>
        )}

        {page === "trade-register" && (
          <Screen title="재고 거래 게시글 등록" subtitle="요청 또는 제공 게시글을 작성합니다.">
            <section className="card trade-form">
              <label className="label">거래 유형</label><select><option>제공</option><option>요청</option></select>
              <label className="label">품목</label><input defaultValue="바닐라 시럽"/>
              <label className="label">수량</label><input defaultValue="3병"/>
              <label className="label">설명</label><textarea defaultValue="미개봉 상품이며 유통기한이 남아 있습니다."/>
              <div className="policy-notice"><b>거래 제한 품목</b><p>개봉 식품, 의약품, 주류, 위험물 등은 등록할 수 없습니다.</p></div>
              <FooterActions><button className="ghost" onClick={() => go("trade-list")}>취소</button><button className="primary" onClick={() => {alert("등록되었습니다.");go("trade-list")}}>등록</button></FooterActions>
            </section>
          </Screen>
        )}

        {page === "trade-detail" && (() => {
          const post = tradePosts.find(p => p.id === selectedTradePostId) || tradePosts[0];
          return <Screen title="재고 거래 상세" subtitle="게시글 정보와 거래 신청을 확인합니다."><div className="grid two"><section className="card"><h2>{post.title}</h2><InfoTable rows={[["유형",post.type],["품목",post.item],["수량",post.quantity],["거리",post.distance],["상태",post.status]]}/><button className="ghost" onClick={()=>alert("신고가 접수되었습니다.")}>신고</button></section><section className="card"><h3>거래 신청</h3><label className="label">신청 수량</label><input defaultValue="1개"/><label className="label">메시지</label><textarea defaultValue="오늘 방문 가능합니다."/><button className="primary" onClick={()=>alert("거래 신청이 완료되었습니다.")}>신청</button></section></div></Screen>
        })()}

        {page === "trade-applications" && (
          <Screen title="거래 신청 관리" subtitle="신청 내역을 승인 또는 거절합니다.">
            <section className="card">
              {tradeApplications.map((application) => (
                <div className="application-row" key={application.id}>
                  <div><b>{application.title}</b><small>{application.applicant}</small></div>
                  <span>{application.status}</span>
                  <div className="button-row">
                    <button className="ghost small" disabled={application.status !== "대기"} onClick={() => updateTradeApplication(application.id, "거절")}>거절</button>
                    <button className="primary small" disabled={application.status !== "대기"} onClick={() => updateTradeApplication(application.id, "승인")}>승인</button>
                  </div>
                </div>
              ))}
            </section>
          </Screen>
        )}

        {page === "trade-history" && (
          <Screen title="완료 거래 이력" subtitle="완료되거나 취소된 거래를 조회합니다.">
            <section className="card">
              <AdminSimpleTable rows={[["우유 10L 제공","완료","2025.04.22"],["12온스 종이컵 요청","완료","2025.04.12"],["딸기 퓨레 제공","취소","2025.03.28"]]} />
            </section>
          </Screen>
        )}

        {page === "admin-login" && (
          <Screen title="관리자 로그인" subtitle="관리자 권한을 확인한 뒤 운영 페이지에 접속합니다.">
            <section className="card narrow-form">
              <label className="label">관리자 ID</label><input defaultValue="admin" />
              <label className="label">비밀번호</label><input type="password" defaultValue="admin1234!" />
              <button className="primary" onClick={() => { setAdminLoggedIn(true); go("admin-dashboard"); }}>관리자 로그인</button>
            </section>
          </Screen>
        )}

        {page === "admin-dashboard" && (
          <Screen title="관리자 대시보드" subtitle="서비스 운영 현황을 요약 지표로 확인합니다.">
            <div className="dashboard-kpis">
              <MiniStat label="전체 회원" value="1,248명" />
              <MiniStat label="등록 사업장" value="1,536개" />
              <MiniStat label="AI 진단 생성" value="3,842건" />
              <MiniStat label="오늘 가입" value="18명" />
            </div>
            <div className="grid two">
              <section className="card"><h3>최근 가입 회원</h3><AdminSimpleTable rows={adminMembersSeed.map((m) => [m.name, m.email, m.status])} /></section>
              <section className="card"><h3>최근 AI 진단 현황</h3><AdminSimpleTable rows={diagnosisHistory.slice(0, 3).map((d) => [d.createdAt, d.purpose, `${d.score}점`])} /></section>
            </div>
          </Screen>
        )}

        {page === "admin-members" && (
          <Screen title="회원 관리" subtitle="조건별 회원 목록을 조회하고 상세 정보를 확인합니다.">
            <AdminToolbar placeholder="이름 또는 이메일 검색" />
            <section className="card admin-list">
              {adminMembersSeed.map((member) => (
                <div className="admin-list-row" key={member.id}>
                  <div><b>{member.name}</b><small>{member.email}</small></div>
                  <span>사업장 {member.businesses}개</span><span>{member.status}</span><span>{member.joinedAt}</span>
                  <button className="ghost small" onClick={() => { setSelectedAdminMember(member); go("admin-member-detail"); }}>상세 조회</button>
                </div>
              ))}
            </section>
          </Screen>
        )}

        {page === "admin-member-detail" && (
          <Screen title="회원 상세 조회" subtitle="회원 기본 정보와 등록 사업장을 확인합니다.">
            <div className="grid two">
              <section className="card"><h3>회원 기본 정보</h3><InfoTable rows={[
                ["회원 ID", selectedAdminMember.id],
                ["이름", selectedAdminMember.name],
                ["이메일", selectedAdminMember.email],
                ["상태", selectedAdminMember.status],
                ["가입일", selectedAdminMember.joinedAt],
              ]} /></section>
              <section className="card"><h3>등록 사업장</h3><AdminSimpleTable rows={adminBusinessesSeed.filter((b) => b.owner === selectedAdminMember.name).map((b) => [b.name, b.category, b.status])} /></section>
            </div>
          </Screen>
        )}

        {page === "admin-businesses" && (
          <Screen title="사업장 관리" subtitle="등록된 사업장을 조건별로 조회합니다.">
            <AdminToolbar placeholder="사업장명 또는 대표자 검색" />
            <section className="card admin-list">
              {adminBusinessesSeed.map((item) => (
                <div className="admin-list-row" key={item.id}>
                  <div><b>{item.name}</b><small>{item.id}</small></div><span>{item.owner}</span><span>{item.category}</span><span>{item.status}</span>
                  <button className="ghost small" onClick={() => { setSelectedAdminBusiness(item); go("admin-business-detail"); }}>상세 조회</button>
                </div>
              ))}
            </section>
          </Screen>
        )}

        {page === "admin-business-detail" && (
          <Screen title="사업장 상세 조회" subtitle="사업장 기본 정보, 운영 정보, 등록 회원을 확인합니다.">
            <section className="card"><InfoTable rows={[
              ["사업장 ID", selectedAdminBusiness.id],
              ["사업장명", selectedAdminBusiness.name],
              ["대표자", selectedAdminBusiness.owner],
              ["업종", selectedAdminBusiness.category],
              ["상태", selectedAdminBusiness.status],
            ]} /></section>
          </Screen>
        )}

        {page === "admin-diagnoses" && (
          <Screen title="AI 진단 관리" subtitle="사업장, 회원, 기간별 AI 진단 이력을 조회합니다.">
            <AdminToolbar placeholder="사업장 번호 또는 회원 ID 검색" />
            <section className="card">
              <div className="table">
                <div className="tr th"><span>진단 ID</span><span>생성일</span><span>목적</span><span>점수</span><span>프롬프트 버전</span><span>사업장</span></div>
                {diagnosisHistory.map((item) => <div className="tr" key={item.id}><span>{item.id}</span><span>{item.createdAt}</span><span>{item.purpose}</span><span>{item.score}</span><span>v1.3</span><span>BIZ-001</span></div>)}
              </div>
            </section>
          </Screen>
        )}

        {page === "admin-notices" && (
          <Screen title="공지사항 관리" subtitle="공지사항을 등록, 수정, 삭제합니다.">
            <section className="card">
              <div className="section-heading-row"><h3>공지사항 목록</h3><button className="primary" onClick={() => setNotices((prev) => [...prev, { id: `NOT-${prev.length+1}`, title: "새 공지사항", scope: "전체", pinned: false, createdAt: "2025.05.10" }])}>공지 등록</button></div>
              <AdminSimpleTable rows={notices.map((n) => [n.title, n.scope, n.pinned ? "상단 고정" : "일반", n.createdAt])} />
            </section>
          </Screen>
        )}

        {page === "admin-benefits" && (
          <Screen title="정부 지원 혜택 관리" subtitle="지원 혜택 정보를 등록하고 노출 상태를 관리합니다.">
            <section className="card">
              <div className="section-heading-row"><h3>지원 혜택 목록</h3><button className="primary" onClick={() => setBenefits((prev) => [...prev, { id: `BEN-${prev.length+1}`, title: "신규 지원 혜택", category: "전 업종", region: "전국", period: "2025.06.01 ~ 2025.07.31", status: "예정" }])}>혜택 등록</button></div>
              <AdminSimpleTable rows={benefits.map((b) => [b.title, b.category, b.region, b.period, b.status])} />
            </section>
          </Screen>
        )}

        {page === "admin-board" && (
          <Screen title="게시판 관리" subtitle="부적절한 게시글과 댓글을 확인하고 처리 이력을 남깁니다.">
            <section className="card admin-list">
              {[
                ["POST-101", "광고성 게시글 신고", "검토 필요"],
                ["COMMENT-77", "욕설 포함 댓글", "처리 대기"],
                ["POST-98", "중복 게시글", "처리 완료"],
              ].map(([id, title, status]) => (
                <div className="admin-list-row" key={id}><div><b>{title}</b><small>{id}</small></div><span>{status}</span><span>신고 3건</span><span>2025.05.10</span><button className="ghost small" onClick={() => alert("처리 이력이 저장되었습니다.")}>처리</button></div>
              ))}
            </section>
          </Screen>
        )}

        {["ledger", "inventory", "settings"].includes(page) && (
          <Screen title="준비 중 화면" subtitle="이번 파일은 AI 진단, 실행 계획, 상권 분석 흐름 확인에 집중한 프로토타입입니다.">
            <section className="empty-state">
              <h3>{navItems.find((item) => item[0] === page)?.[1]} 화면</h3>
              <p>필요하면 이후 장부, 상품/재고 화면까지 같은 방식으로 확장할 수 있습니다.</p>
            </section>
          </Screen>
        )}
      </main>

      {productModal.open && (
        <div className="modal-backdrop" onMouseDown={() => setProductModal({ open: false, mode: "create", productId: null })}>
          <section className="crud-modal wide-modal" onMouseDown={(e) => e.stopPropagation()}>
            <div className="crud-modal-header"><div><small>상품 관리</small><h2>{productModal.mode === "create" ? "상품 등록" : "상품 수정"}</h2></div><button onClick={() => setProductModal({ open: false, mode: "create", productId: null })}>×</button></div>
            <div className="crud-modal-body">
              <ProductEditor
                initialProduct={productModal.mode === "edit" ? products.find((item) => item.id === productModal.productId) : undefined}
                targetMarginRate={targetMarginRate}
                onCancel={() => setProductModal({ open: false, mode: "create", productId: null })}
                onSave={(item) => {
                  if (productModal.mode === "create") setProducts((prev) => [...prev, { ...item, id: `PROD-${String(prev.length + 1).padStart(3, "0")}` }]);
                  else setProducts((prev) => prev.map((product) => product.id === productModal.productId ? { ...product, ...item } : product));
                  setProductModal({ open: false, mode: "create", productId: null });
                }}
              />
            </div>
          </section>
        </div>
      )}

      {categoryModalOpen && (
        <div className="modal-backdrop" onMouseDown={() => setCategoryModalOpen(false)}>
          <CategoryManager categories={productCategories} products={products} onChange={setProductCategories} onClose={() => setCategoryModalOpen(false)} />
        </div>
      )}

      {wasteModal.open && (
        <div className="modal-backdrop" onMouseDown={() => setWasteModal({ open: false, mode: "create", wasteId: null })}>
          <section className="crud-modal wide-modal" onMouseDown={(e) => e.stopPropagation()}>
            <div className="crud-modal-header"><div><small>폐기 관리</small><h2>{wasteModal.mode === "create" ? "폐기 등록" : "폐기 수정"}</h2></div><button onClick={() => setWasteModal({ open: false, mode: "create", wasteId: null })}>×</button></div>
            <div className="crud-modal-body">
              <WasteEditor
                initialWaste={wasteModal.mode === "edit" ? wasteHistory.find((item) => item.id === wasteModal.wasteId) : undefined}
                reasons={wasteReasons}
                onCancel={() => setWasteModal({ open: false, mode: "create", wasteId: null })}
                onSave={(item) => {
                  if (wasteModal.mode === "create") setWasteHistory((prev) => [{ ...item, id: `WASTE-${String(prev.length + 1).padStart(3, "0")}` }, ...prev]);
                  else setWasteHistory((prev) => prev.map((waste) => waste.id === wasteModal.wasteId ? { ...waste, ...item } : waste));
                  setWasteModal({ open: false, mode: "create", wasteId: null });
                }}
              />
            </div>
          </section>
        </div>
      )}

      {wasteReasonModalOpen && (
        <div className="modal-backdrop" onMouseDown={() => setWasteReasonModalOpen(false)}>
          <ReasonManager reasons={wasteReasons} wasteHistory={wasteHistory} onChange={setWasteReasons} onClose={() => setWasteReasonModalOpen(false)} />
        </div>
      )}

      {assignmentModal.open && (
        <div className="modal-backdrop" onMouseDown={closeAssignmentModal}>
          <section className="assignment-modal" onMouseDown={(event) => event.stopPropagation()}>
            <div className="assignment-modal-header">
              <div>
                <small>할 일 배치</small>
                <h2>{assignmentModal.date}</h2>
                <p>
                  {assignmentTaskGroup.title} 추천 항목 중 이 날짜에 배치할 할 일을 선택하세요.
                </p>
              </div>
              <button className="modal-close" onClick={closeAssignmentModal}>×</button>
            </div>

            <div className="assignment-week-summary">
              <span className="week-number-badge">{assignmentTaskGroup.title}</span>
              <div>
                <b>{assignmentTaskGroup.period}</b>
                <small>
                  이 주차에서 선택한 추천 항목만 표시됩니다.
                </small>
              </div>
            </div>

            {availableTasksForSelectedWeek.length === 0 ? (
              <div className="empty-state small">
                <h3>이 주차에 배치할 미배치 항목이 없습니다.</h3>
                <p>
                  이 주차의 추천 항목을 실행 계획 생성 화면에서 선택하거나,
                  이미 배치된 항목을 해제한 뒤 다시 시도하세요.
                </p>
              </div>
            ) : (
              <div className="assignment-task-options">
                {availableTasksForSelectedWeek.map((task) => (
                  <label
                    key={task.id}
                    className={`assignment-task-option ${
                      assignmentModal.selectedTaskId === task.id ? "selected" : ""
                    }`}
                  >
                    <input
                      type="radio"
                      name="assignment-task"
                      checked={assignmentModal.selectedTaskId === task.id}
                      onChange={() =>
                        setAssignmentModal((prev) => ({
                          ...prev,
                          selectedTaskId: task.id,
                        }))
                      }
                    />
                    <span className="tag">{task.category}</span>
                    <div>
                      <b>{task.title}</b>
                      <small>{task.description}</small>
                      <em>예상 효과: {task.expected}</em>
                    </div>
                    <span className={`priority ${task.priority}`}>{task.priority}</span>
                  </label>
                ))}
              </div>
            )}

            <div className="assignment-modal-footer">
              <button className="ghost" onClick={closeAssignmentModal}>취소</button>
              <button
                className="primary"
                disabled={!assignmentModal.selectedTaskId}
                onClick={confirmAssignment}
              >
                이 날짜에 배치
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}



function SalesInputForm({ onCancel, onNext, onSaveOnly }) {
  const [form, setForm] = useState({ date:"2025-05-11", totalSales:1850000, channel:"오프라인", payment:"카드", category:"커피", product:"아메리카노", productSales:920000, memo:"" });
  return <div className="grid two"><section className="card"><h3>일일 매출</h3><label className="label">날짜</label><input type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})}/><label className="label">총매출</label><input type="number" value={form.totalSales} onChange={e=>setForm({...form,totalSales:e.target.value})}/><label className="label">판매채널</label><div className="chip-row">{["오프라인","배달앱","스마트스토어","예약 플랫폼"].map(channel=><button type="button" className={`chip ${form.channel===channel?"active":""}`} key={channel} onClick={()=>setForm({...form,channel})}>{channel}</button>)}</div><label className="label">결제수단</label><select value={form.payment} onChange={e=>setForm({...form,payment:e.target.value})}><option>카드</option><option>현금</option><option>계좌이체</option><option>플랫폼 정산</option></select><label className="label">메모</label><textarea value={form.memo} onChange={e=>setForm({...form,memo:e.target.value})}/></section><section className="card"><div className="section-heading-row"><h3>상품별 상세 매출</h3><button className="ghost" onClick={()=>window.alert("상품 입력 행이 추가되는 테스트입니다.")}>상품 추가</button></div><label className="label">상품 카테고리</label><select value={form.category} onChange={e=>setForm({...form,category:e.target.value})}><option>커피</option><option>디저트</option><option>상품</option><option>직접 추가</option></select><label className="label">상품명</label><input value={form.product} onChange={e=>setForm({...form,product:e.target.value})}/><label className="label">상품 판매액</label><input type="number" value={form.productSales} onChange={e=>setForm({...form,productSales:e.target.value})}/>{Number(form.totalSales)!==Number(form.productSales)&&<div className="analysis-alert high"><b>총매출과 상품 판매 합계가 일치하지 않습니다.</b><p>AI 진단 데이터에 혼선이 생길 수 있으니 다시 확인하세요.</p></div>}<FooterActions><button className="ghost" onClick={onCancel}>취소</button><button className="ghost" onClick={()=>{if(Number(form.totalSales)<=0)return window.alert("총매출을 입력하세요.");onSaveOnly(form)}}>매출만 저장하고 완료</button><button className="primary" onClick={()=>{if(Number(form.totalSales)<=0)return window.alert("총매출을 입력하세요.");onNext(form)}}>저장 후 지출 입력</button></FooterActions></section></div>;
}

function ExpenseInputForm({ onCancel, onSave, onNoExpense }) {
  const [form,setForm]=useState({date:"2025-05-11",amount:620000,category:"재료비",costType:"변동비",memo:"",recurring:false,recurringName:"우유 정기 발주",frequency:2,startDate:"2025-05-11",endDate:"2025-06-30"});
  return <div className="grid two"><section className="card"><h3>지출 기본 정보</h3><label className="label">날짜</label><input type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})}/><label className="label">지출 금액</label><input type="number" value={form.amount} onChange={e=>setForm({...form,amount:e.target.value})}/><label className="label">지출 카테고리</label><select value={form.category} onChange={e=>setForm({...form,category:e.target.value})}><option>임대료</option><option>인건비</option><option>재료비</option><option>광고비</option><option>수수료</option><option>직접 추가</option></select><label className="label">비용 유형</label><div className="chip-row">{["고정비","변동비"].map(type=><button type="button" className={`chip ${form.costType===type?"active":""}`} key={type} onClick={()=>setForm({...form,costType:type})}>{type}</button>)}</div><label className="label">메모</label><textarea value={form.memo} onChange={e=>setForm({...form,memo:e.target.value})}/></section><section className="card"><label className="check-row"><input type="checkbox" checked={form.recurring} onChange={e=>setForm({...form,recurring:e.target.checked})}/>반복 지출로 등록</label>{form.recurring&&<div className="recurring-box"><label className="label">추가 지출명</label><input value={form.recurringName} onChange={e=>setForm({...form,recurringName:e.target.value})}/><label className="label">일주일 반복 횟수</label><input type="number" value={form.frequency} onChange={e=>setForm({...form,frequency:e.target.value})}/><div className="form-grid"><label>시작일<input type="date" value={form.startDate} onChange={e=>setForm({...form,startDate:e.target.value})}/></label><label>종료일<input type="date" value={form.endDate} onChange={e=>setForm({...form,endDate:e.target.value})}/></label></div></div>}<FooterActions><button className="ghost" onClick={onCancel}>취소</button><button className="ghost" onClick={onNoExpense}>오늘 지출 없음</button><button className="primary" onClick={()=>{if(Number(form.amount)<=0)return window.alert("지출 금액을 입력하세요.");onSave(form)}}>지출 저장</button></FooterActions></section></div>;
}

function LedgerActionTable({ rows, onEdit }) {
  return (
    <div className="ledger-action-table">
      {rows.map((row, index) => (
        <div className="ledger-action-row" key={`${row.join("-")}-${index}`}>
          <div className="ledger-action-values">{row.map((cell, i) => <span key={i}>{cell}</span>)}</div>
          <div className="ledger-row-actions">
            <button onClick={() => window.alert("상세 내역을 확인하는 테스트입니다.")}>상세</button>
            <button onClick={onEdit}>수정</button>
            <button className="danger" onClick={() => { if (window.confirm("삭제하면 AI 진단 데이터에 영향을 줄 수 있습니다. 삭제하시겠습니까?")) window.alert("선택 항목이 삭제되었습니다."); }}>삭제</button>
          </div>
        </div>
      ))}
    </div>
  );
}

function Pagination({ page, onChange }) {
  return (
    <div className="pagination-buttons">
      {[1, 2, 3].map((number) => <button key={number} className={page === number ? "active" : ""} onClick={() => onChange(number)}>{number}</button>)}
    </div>
  );
}

function CategoryManager({ categories, products, onChange, onClose }) {
  const [newCategory, setNewCategory] = useState("");
  return (
    <section className="crud-modal compact-modal" onMouseDown={(e) => e.stopPropagation()}>
      <div className="crud-modal-header"><div><small>상품 관리</small><h2>카테고리 관리</h2></div><button onClick={onClose}>×</button></div>
      <div className="crud-modal-body">
        <div className="inline-create-row"><input value={newCategory} onChange={(e) => setNewCategory(e.target.value)} placeholder="새 카테고리명"/><button className="primary" onClick={() => { const value = newCategory.trim(); if (!value) return alert("카테고리명을 입력하세요."); if (categories.includes(value)) return alert("이미 존재하는 카테고리입니다."); onChange([...categories, value]); setNewCategory(""); }}>추가</button></div>
        <div className="modal-list">{categories.map((category) => { const count = products.filter((product) => product.category === category).length; return <div className="modal-list-row" key={category}><div><b>{category}</b><small>사용 중인 상품 {count}개</small></div><button className="danger-text-button" onClick={() => count ? alert("사용 중인 카테고리는 삭제할 수 없습니다.") : onChange(categories.filter((item) => item !== category))}>삭제</button></div>; })}</div>
      </div>
    </section>
  );
}

function ReasonManager({ reasons, wasteHistory, onChange, onClose }) {
  const [newReason, setNewReason] = useState("");
  return (
    <section className="crud-modal compact-modal" onMouseDown={(e) => e.stopPropagation()}>
      <div className="crud-modal-header"><div><small>폐기 관리</small><h2>폐기 사유 관리</h2></div><button onClick={onClose}>×</button></div>
      <div className="crud-modal-body">
        <div className="inline-create-row"><input value={newReason} onChange={(e) => setNewReason(e.target.value)} placeholder="새 폐기 사유"/><button className="primary" onClick={() => { const value = newReason.trim(); if (!value) return alert("폐기 사유를 입력하세요."); if (reasons.includes(value)) return alert("이미 존재하는 폐기 사유입니다."); onChange([...reasons, value]); setNewReason(""); }}>추가</button></div>
        <div className="modal-list">{reasons.map((reason) => { const count = wasteHistory.filter((waste) => waste.reason === reason).length; return <div className="modal-list-row" key={reason}><div><b>{reason}</b><small>사용 중인 내역 {count}건</small></div><button className="danger-text-button" onClick={() => count ? alert("사용 중인 폐기 사유는 삭제할 수 없습니다.") : onChange(reasons.filter((item) => item !== reason))}>삭제</button></div>; })}</div>
      </div>
    </section>
  );
}

function ProductEditor({ initialProduct, targetMarginRate, onCancel, onSave }) {
  const [form, setForm] = useState({
    name: initialProduct?.name || "",
    category: initialProduct?.category || "커피",
    salePrice: initialProduct?.salePrice || 4500,
    costPrice: initialProduct?.costPrice || 1500,
    status: initialProduct?.status || "판매중",
  });
  const sale = Number(form.salePrice) || 0;
  const cost = Number(form.costPrice) || 0;
  const marginAmount = sale - cost;
  const marginRate = sale > 0 ? (marginAmount / sale) * 100 : 0;
  const recommended = cost > 0 && targetMarginRate < 100
    ? Math.ceil(cost / (1 - targetMarginRate / 100) / 100) * 100
    : 0;

  return (
    <div className="grid product-form-grid">
      <section className="card">
        <h3>기본 정보</h3>
        <label className="label">상품명</label>
        <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <label className="label">카테고리</label>
        <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
          <option>커피</option><option>논커피</option><option>디저트</option><option>시즌 메뉴</option>
        </select>
        <div className="form-grid">
          <label>판매가<input type="number" value={form.salePrice} onChange={(e) => setForm({ ...form, salePrice: e.target.value })} /></label>
          <label>원가<input type="number" value={form.costPrice} onChange={(e) => setForm({ ...form, costPrice: e.target.value })} /></label>
        </div>
        <label className="label">판매 상태</label>
        <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
          <option>판매중</option><option>판매중지</option>
        </select>
      </section>
      <section className="card">
        <h3>마진 자동 계산</h3>
        <div className="margin-cards">
          <div><small>마진액</small><strong>{marginAmount.toLocaleString()}원</strong></div>
          <div><small>마진율</small><strong>{marginRate.toFixed(1)}%</strong></div>
          <div><small>목표 마진</small><strong>{targetMarginRate}%</strong></div>
          <div><small>권장 판매가</small><strong>{recommended.toLocaleString()}원</strong></div>
        </div>
        {cost > sale && <div className="analysis-alert high"><b>원가가 판매가보다 높습니다.</b></div>}
      </section>
      <FooterActions>
        <button className="ghost" onClick={onCancel}>취소</button>
        <button className="primary" onClick={() => {
          if (!form.name.trim()) return alert("상품명을 입력하세요.");
          if (sale <= 0 || cost <= 0) return alert("판매가와 원가는 0보다 커야 합니다.");
          onSave({ ...form, salePrice: sale, costPrice: cost, marginRate: Number(marginRate.toFixed(1)) });
        }}>저장</button>
      </FooterActions>
    </div>
  );
}

function WasteEditor({ initialWaste, reasons = ["유통기한 만료", "파손", "품질 저하", "판매 부진"], onCancel, onSave }) {
  const [form,setForm]=useState({
    date: initialWaste?.date || "2025-05-10",
    item: initialWaste?.item || "우유",
    quantity: initialWaste?.quantity || 2,
    unit: initialWaste?.unit || "L",
    unitCost: initialWaste ? Math.round(initialWaste.cost / Math.max(1, initialWaste.quantity)) : 2900,
    reason: initialWaste?.reason || reasons[0],
    status: initialWaste?.status || "수정 가능"
  });
  const cost=(Number(form.quantity)||0)*(Number(form.unitCost)||0);
  return <div className="grid two"><section className="card"><label className="label">폐기일</label><input type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})}/><label className="label">품목</label><input value={form.item} onChange={e=>setForm({...form,item:e.target.value})}/><div className="form-grid"><label>수량<input type="number" value={form.quantity} onChange={e=>setForm({...form,quantity:e.target.value})}/></label><label>단위<select value={form.unit} onChange={e=>setForm({...form,unit:e.target.value})}><option>L</option><option>개</option><option>팩</option><option>병</option></select></label></div><label className="label">단위 원가</label><input type="number" value={form.unitCost} onChange={e=>setForm({...form,unitCost:e.target.value})}/><label className="label">사유</label><select value={form.reason} onChange={e=>setForm({...form,reason:e.target.value})}>{reasons.map((reason) => <option key={reason}>{reason}</option>)}</select></section><section className="card"><h3>폐기 비용</h3><div className="waste-cost-result"><small>{form.quantity}{form.unit} × {Number(form.unitCost).toLocaleString()}원</small><strong>{cost.toLocaleString()}원</strong></div><FooterActions><button className="ghost" onClick={onCancel}>취소</button><button className="primary" onClick={()=>onSave({...form,quantity:Number(form.quantity),cost})}>등록</button></FooterActions></section></div>;
}


function SidebarGroup({ icon, label, open, active, onToggle, children }) {
  return (
    <div className={`sidebar-group ${active ? "active" : ""}`}>
      <button
        type="button"
        className={`nav-item nav-parent ${active ? "active" : ""}`}
        onClick={onToggle}
        aria-expanded={open}
      >
        <span className="nav-icon">{icon}</span>
        <span className="nav-label">{label}</span>
        <span className="nav-chevron">{open ? "⌃" : "⌄"}</span>
      </button>
      {open && <div className="sidebar-submenu">{children}</div>}
    </div>
  );
}

function SidebarSubItem({ active, onClick, children }) {
  return (
    <button
      type="button"
      className={`sidebar-subitem ${active ? "active" : ""}`}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

function SidebarSectionLabel({ children }) {
  return <div className="sidebar-section-label">{children}</div>;
}

function AdminToolbar({ placeholder }) {
  return (
    <section className="card admin-toolbar">
      <input placeholder={placeholder} />
      <select><option>전체 상태</option><option>정상</option><option>휴면</option></select>
      <select><option>최신순</option><option>이름순</option></select>
      <button className="primary" onClick={() => window.alert("검색 조건을 적용했습니다. 테스트 데이터 기준으로 목록을 표시합니다.")}>검색</button>
    </section>
  );
}

function AdminSimpleTable({ rows }) {
  return (
    <div className="simple-admin-table">
      {rows.length === 0 ? (
        <div className="empty-state small">조회 결과가 없습니다.</div>
      ) : (
        rows.map((row, index) => (
          <div className="simple-admin-row" key={index}>
            {row.map((cell, cellIndex) => <span key={cellIndex}>{cell}</span>)}
          </div>
        ))
      )}
    </div>
  );
}

function DashboardOptionGroup({ title, description, maxCount, selected, options, onToggle }) {
  return (
    <section className="dashboard-option-group">
      <div className="dashboard-option-group-head">
        <div><b>{title}</b><small>{description}</small></div>
        <span>{selected.length}/{maxCount}</span>
      </div>
      <div className="dashboard-option-list">
        {options.map(([key, label]) => (
          <label key={key} className={selected.includes(key) ? "selected" : ""}>
            <input type="checkbox" checked={selected.includes(key)} onChange={() => onToggle(key)} />
            <span>{label}</span>
          </label>
        ))}
      </div>
    </section>
  );
}

function Screen({ title, subtitle, actions, className = "", children }) {
  return (
    <div className={`screen ${className}`.trim()}>
      <div className="screen-title-row">
        <div className="screen-title">
          <h1>{title}</h1>
          <p>{subtitle}</p>
        </div>
        {actions && <div className="screen-title-actions">{actions}</div>}
      </div>
      {children}
    </div>
  );
}

function StepCards({ steps }) {
  return (
    <section className="step-cards">
      {steps.map(([title, value], index) => (
        <div className="step-card" key={title}>
          <span>{index + 1}</span>
          <div>
            <b>{title}</b>
            <small>{value}</small>
          </div>
        </div>
      ))}
    </section>
  );
}

function PlanStepper({ active }) {
  const steps = [
    ["생성 조건", "계획 형식과 방향 선택"],
    ["추천 할 일 선택", "주차별 추천 항목 선택"],
    ["할 일 배치", "주차별 날짜에 직접 배치"],
    ["미리보기·저장", "미배치 항목 확인 후 저장"],
  ];
  return (
    <section className="plan-stepper">
      {steps.map(([title, desc], index) => {
        const num = index + 1;
        return (
          <div key={title} className={`plan-step ${active === num ? "active" : ""} ${active > num ? "done" : ""}`}>
            <span>{active > num ? "✓" : num}</span>
            <div>
              <b>{title}</b>
              <small>{active > num ? "완료" : desc}</small>
            </div>
          </div>
        );
      })}
    </section>
  );
}

function MetricGrid({ metrics }) {
  return (
    <div className="metric-grid">
      {metrics.map((metric) => (
        <div className={`metric ${metric.tone || ""}`} key={metric.label}>
          <small>{metric.label}</small>
          <strong>{metric.value}</strong>
          <span>{metric.change}</span>
        </div>
      ))}
    </div>
  );
}

function Chip({ active, children }) {
  return <span className={`chip ${active ? "active" : ""}`}>{children}</span>;
}

function InfoTable({ rows }) {
  return (
    <div className="info-table">
      {rows.map(([label, value]) => (
        <div key={label}>
          <span>{label}</span>
          <b>{value}</b>
        </div>
      ))}
    </div>
  );
}

function getRecommendedTaskGroups(format, tasks) {
  if (format === "2주차 단위") {
    return [
      {
        key: "recommend-period1",
        title: "1~2주차",
        period: "2025.05.05 ~ 2025.05.18",
        goal: "평일 방문 유도와 재방문 기반 마련",
        tasks: tasks.slice(0, 8),
      },
      {
        key: "recommend-period2",
        title: "3~4주차",
        period: "2025.05.19 ~ 2025.06.01",
        goal: "원가·재고 개선과 실행 성과 점검",
        tasks: tasks.slice(8, 16),
      },
    ];
  }

  return [
    {
      key: "recommend-week1",
      title: "1주차",
      period: "2025.05.05 ~ 2025.05.11",
      goal: "평일 방문 고객 유입 준비",
      tasks: tasks.slice(0, 4),
    },
    {
      key: "recommend-week2",
      title: "2주차",
      period: "2025.05.12 ~ 2025.05.18",
      goal: "단골 고객 재방문과 운영 개선",
      tasks: tasks.slice(4, 8),
    },
    {
      key: "recommend-week3",
      title: "3주차",
      period: "2025.05.19 ~ 2025.05.25",
      goal: "재고 회전과 원가 구조 개선",
      tasks: tasks.slice(8, 12),
    },
    {
      key: "recommend-week4",
      title: "4주차",
      period: "2025.05.26 ~ 2025.06.01",
      goal: "실행 성과 점검과 직원 대응 강화",
      tasks: tasks.slice(12, 16),
    },
  ];
}

function WeekTaskAccordions({ format, tasks, selectedTaskIds, onToggle }) {
  const groups = getRecommendedTaskGroups(format, tasks);
  const [opened, setOpened] = useState(() => new Set(["recommend-week1", "recommend-period1"]));

  const toggleGroup = (key) => {
    setOpened((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  return (
    <div className="week-task-accordions">
      {groups.map((group) => {
        const isOpen = opened.has(group.key);
        const selectedCount = group.tasks.filter((task) => selectedTaskIds.includes(task.id)).length;

        return (
          <section className="week-task-accordion" key={group.key}>
            <button
              type="button"
              className="week-task-accordion-header"
              onClick={() => toggleGroup(group.key)}
            >
              <div className="week-task-heading">
                <span className="week-number-badge">{group.title}</span>
                <div>
                  <b>{group.period}</b>
                  <small>{group.goal}</small>
                </div>
              </div>

              <div className="week-task-header-status">
                <span>{selectedCount}/{group.tasks.length}개 선택</span>
                <strong>{isOpen ? "접기 ▲" : "펼치기 ▼"}</strong>
              </div>
            </button>

            {isOpen && (
              <div className="week-task-accordion-body">
                <TaskList
                  tasks={group.tasks}
                  selectedTaskIds={selectedTaskIds}
                  onToggle={onToggle}
                />
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}

function WeekSelectionWarnings({ format, tasks, selectedTaskIds }) {
  const groups = getRecommendedTaskGroups(format, tasks);
  const emptyGroups = groups.filter(
    (group) => !group.tasks.some((task) => selectedTaskIds.includes(task.id))
  );

  if (emptyGroups.length === 0) return null;

  return (
    <section className="card selection-warning-card">
      <div>
        <h3>선택 항목이 없는 주차가 있습니다.</h3>
        <p>
          {emptyGroups.map((group) => group.title).join(", ")}에 선택한 할 일이 없습니다.
          그대로 진행할 수 있지만 계획이 비어 보일 수 있습니다.
        </p>
      </div>
      <span className="warning-badge">{emptyGroups.length}개 구간 확인 필요</span>
    </section>
  );
}

function TaskList({ tasks, selectedTaskIds, onToggle }) {
  return (
    <div className="task-list">
      {tasks.map((task) => (
        <label key={task.id} className="task-row">
          <input type="checkbox" checked={selectedTaskIds.includes(task.id)} onChange={() => onToggle(task.id)} />
          <span className="tag">{task.category}</span>
          <div className="task-main">
            <b>{task.title}</b>
            <small>{task.description}</small>
          </div>
          <span className={`priority ${task.priority}`}>{task.priority}</span>
        </label>
      ))}
    </div>
  );
}

function getPlanGroups(format) {
  const allDays = [
    "05.05 (월)", "05.06 (화)", "05.07 (수)", "05.08 (목)", "05.09 (금)", "05.10 (토)", "05.11 (일)",
    "05.12 (월)", "05.13 (화)", "05.14 (수)", "05.15 (목)", "05.16 (금)", "05.17 (토)", "05.18 (일)",
    "05.19 (월)", "05.20 (화)", "05.21 (수)", "05.22 (목)", "05.23 (금)", "05.24 (토)", "05.25 (일)",
    "05.26 (월)", "05.27 (화)", "05.28 (수)", "05.29 (목)", "05.30 (금)", "05.31 (토)", "06.01 (일)",
  ];
  if (format === "2주차 단위") {
    return [
      { key: "period1", title: "1~2주차", period: "2025.05.05 ~ 2025.05.18", days: allDays.slice(0, 14) },
      { key: "period2", title: "3~4주차", period: "2025.05.19 ~ 2025.06.01", days: allDays.slice(14, 28) },
    ];
  }
  return [0, 1, 2, 3].map((index) => ({
    key: `week${index + 1}`,
    title: `${index + 1}주차`,
    period: [
      "2025.05.05 ~ 2025.05.11",
      "2025.05.12 ~ 2025.05.18",
      "2025.05.19 ~ 2025.05.25",
      "2025.05.26 ~ 2025.06.01",
    ][index],
    days: allDays.slice(index * 7, index * 7 + 7),
  }));
}

function WeekAssignmentAccordions({
  format,
  assignments,
  tasks,
  onOpenAssignment,
  onRemoveAssignment,
}) {
  const [opened, setOpened] = useState(() => new Set(["week1", "period1"]));
  const groups = getPlanGroups(format);

  const assignedByDate = Object.entries(assignments).reduce((acc, [taskId, date]) => {
    if (!acc[date]) acc[date] = [];
    const task = tasks.find((item) => item.id === taskId);
    if (task) acc[date].push(task);
    return acc;
  }, {});

  const toggle = (key) =>
    setOpened((prev) => {
      const next = new Set(prev);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });

  return (
    <div className="week-accordion-list">
      {groups.map((group) => {
        const count = group.days.reduce(
          (sum, day) => sum + (assignedByDate[day]?.length || 0),
          0
        );
        const isOpen = opened.has(group.key);

        return (
          <section className="week-accordion" key={group.key}>
            <button className="week-accordion-header" onClick={() => toggle(group.key)}>
              <span>
                <b>{group.title}</b>
                <small>{group.period}</small>
              </span>
              <span className="week-count">
                배치 {count}개 · {isOpen ? "접기 ▲" : "펼치기 ▼"}
              </span>
            </button>

            {isOpen && (
              <div className={`date-board ${group.days.length > 7 ? "two-week" : ""}`}>
                {group.days.map((day) => {
                  const dayTasks = assignedByDate[day] || [];

                  return (
                    <div className="date-cell" key={day}>
                      <b>{day}</b>

                      <div className="date-cell-task-list">
                        {dayTasks.map((task) => (
                          <div className="date-task selectable" key={task.id}>
                            <small>{task.category}</small>
                            <span>{task.title}</span>
                            <button
                              type="button"
                              className="date-task-remove"
                              onClick={() => onRemoveAssignment(task.id)}
                              aria-label={`${task.title} 배치 해제`}
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>

                      <button
                        type="button"
                        className="date-add-button"
                        onClick={() => onOpenAssignment(day)}
                      >
                        + 할 일 선택
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}

function PlanWeekAccordions({ format, tasks, assignments, completedTaskIds = [], onToggleComplete, mode }) {
  const [opened, setOpened] = useState(() => new Set(["week1", "period1"]));
  const groups = getPlanGroups(format);
  const recommendationGroups = getRecommendedTaskGroups(format, recommendedTasksSeed);
  const toggle = (key) => setOpened((prev) => {
    const next = new Set(prev);
    next.has(key) ? next.delete(key) : next.add(key);
    return next;
  });

  return (
    <div className="week-accordion-list">
      {groups.map((group) => {
        const recommendationGroup = recommendationGroups.find((item) =>
          item.title === group.title
        );
        const groupTasks = tasks.filter((task) => group.days.includes(assignments[task.id]));
        const unassigned = group.key === groups[groups.length - 1].key
          ? tasks.filter((task) => !assignments[task.id])
          : [];
        const displayTasks = [...groupTasks, ...unassigned];
        const isOpen = opened.has(group.key);
        return (
          <section className="week-accordion" key={group.key}>
            <button className="week-accordion-header" onClick={() => toggle(group.key)}>
              <span>
                <b>{group.title}</b>
                <small>{group.period}</small>
                <em className="week-goal">목표: {recommendationGroup?.goal || "주차별 실행 목표"}</em>
              </span>
              <span className="week-count">할 일 {displayTasks.length}개 · {isOpen ? "접기 ▲" : "펼치기 ▼"}</span>
            </button>
            {isOpen && (
              <div className="week-task-table">
                <div className="week-task-row head">
                  <span>할 일</span><span>카테고리</span><span>배치 날짜</span><span>{mode === "detail" ? "상태/완료" : "예상 효과"}</span>
                </div>
                {displayTasks.length === 0 ? (
                  <div className="week-empty">이 기간에 배치된 할 일이 없습니다.</div>
                ) : displayTasks.map((task) => (
                  <div className="week-task-row" key={task.id}>
                    <span><b>{task.title}</b><small>{task.description}</small></span>
                    <span>{task.category}</span>
                    <span>{assignments[task.id] || "미배치"}</span>
                    {mode === "detail" ? (
                      <label className="complete-control">
                        <input type="checkbox" checked={completedTaskIds.includes(task.id)} onChange={() => onToggleComplete(task.id)} />
                        {completedTaskIds.includes(task.id) ? "완료" : "진행 중"}
                      </label>
                    ) : <span>{task.expected}</span>}
                  </div>
                ))}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}

function DiagnosisHistoryCards({ items, onOpen }) {
  return (
    <div className="diagnosis-history-cards">
      {items.map((item) => (
        <article className="diagnosis-history-card" key={item.id}>
          <div className="history-card-top">
            <div>
              <small className="history-created-label">생성일</small>
              <b>{item.createdAt}</b>
            </div>
            <span className="saved-status">{item.status}</span>
          </div>

          <div className="history-card-content">
            <div className="history-score-box">
              <small>종합 점수</small>
              <strong>{item.score}</strong>
              <span>100점 기준</span>
            </div>

            <div className="history-card-main">
              <div className="history-card-meta">
                <span className="tag green">{item.purpose}</span>
                <span>{item.period}</span>
              </div>
              <h3>{item.summary}</h3>
              <p>
                선택한 분석 기간과 진단 목적을 기준으로 생성된 AI 진단 결과입니다.
                상세 보기에서 주요 지표, 핵심 문제, 원인 분석 및 개선 우선순위를 확인할 수 있습니다.
              </p>
            </div>

            <button className="ghost history-detail-button" onClick={() => onOpen(item)}>
              상세 보기 <span>›</span>
            </button>
          </div>
        </article>
      ))}
    </div>
  );
}

function MiniStat({ label, value }) {
  return (
    <div className="mini-stat">
      <small>{label}</small>
      <b>{value}</b>
    </div>
  );
}

function FooterActions({ children }) {
  return <div className="footer-actions">{children}</div>;
}

function Accordion({ title, open, onToggle, children }) {
  return (
    <section className="accordion">
      <button className="accordion-title" onClick={onToggle}>
        <b>{title}</b>
        <span>{open ? "접기 ▲" : "펼치기 ▼"}</span>
      </button>
      {open && <div className="accordion-content">{children}</div>}
    </section>
  );
}

function HistoryList({ items, onOpen }) {
  return (
    <div className="table">
      <div className="tr th">
        <span>생성일</span>
        <span>분석 기간</span>
        <span>진단 목적</span>
        <span>점수</span>
        <span>요약</span>
        <span></span>
      </div>
      {items.map((item) => (
        <div className="tr" key={item.id}>
          <span>{item.createdAt}</span>
          <span>{item.period}</span>
          <span>{item.purpose}</span>
          <span>{item.score}점</span>
          <span>{item.summary}</span>
          <button className="ghost small" onClick={onOpen}>상세 보기</button>
        </div>
      ))}
    </div>
  );
}

function PlanHistoryList({ items, onOpen }) {
  return (
    <div className="table">
      <div className="tr th">
        <span>계획명</span>
        <span>생성일</span>
        <span>형식</span>
        <span>상태</span>
        <span>완료율</span>
        <span></span>
      </div>
      {items.map((item) => (
        <div className="tr" key={item.id}>
          <span>{item.title}</span>
          <span>{item.createdAt}</span>
          <span>{item.format}</span>
          <span>{item.status}</span>
          <span>{item.progress}%</span>
          <button className="ghost small" onClick={() => onOpen(item)}>상세 보기</button>
        </div>
      ))}
    </div>
  );
}

export default App;
