import { marketAnalysisPreview } from "../publicApiCatalog";

export const business = {
  id: "BIZ-001",
  name: "리본카페 연남점",
  owner: "김사장",
  email: "kimsajang@restoreai.store",
  address: "서울특별시 마포구 연남동 1층",
  category: "카페",
  coordinates: { lat: 37.5623, lng: 126.9238 },
};

export const diagnosisSummary = {
  id: "DIA-CAFE-PRIMARY-001",
  score: 78,
  grade: "확인 필요",
  status: "확인 필요",
  period: "2026.03.01 ~ 2026.05.31",
  purpose: ["전체"],
  oneLine: "매출 규모 속에서 발생하는 채널별 수수료, 쿠폰 할인 및 메뉴별 폐기수량을 우선 확인할 필요가 있습니다.",
  mainSummary:
    "최근 3개월 총 매출 13,740,918원, 총 주문 건수 2,414건, 평균 객단가 5,692원이 확인됩니다. 매장 POS와 배달 채널 매출, 손실 입력 내역을 함께 확인해 다음 달 비교 기준을 잡는 화면입니다.",
  scoreDescription: "최근 3개월 동안의 총 매출은 13,740,918원이며 총 주문 건수는 2,414건으로 확인됩니다. 매출 기록은 있으나 폐기 손실액 252,800원, 환불·보상 손실액 209,657원, 분실·파손 손실액 121,675원 등의 손실 내역이 발생하고 있어 확인이 필요한 항목들이 존재합니다.",
  scoreCheckSummary: "배달 채널별 수수료 및 쿠폰 할인 금액, 크로플(44개)·바닐라라떼(17개) 등 메뉴별 폐기수량 확인",
  metrics: [
    { label: "총 매출", value: "13,740,918원", change: "최근 3개월", tone: "up" },
    { label: "총 주문 건수", value: "2,414건", change: "최근 3개월", tone: "none" },
    { label: "평균 객단가", value: "5,692원", change: "총 매출 ÷ 주문 건수", tone: "none" },
    { label: "폐기 손실액", value: "252,800원", change: "손실 입력", tone: "danger" },
    { label: "환불·보상 손실액", value: "209,657원", change: "손실 입력", tone: "danger" },
    { label: "분실·파손 손실액", value: "121,675원", change: "손실 입력", tone: "danger" },
    { label: "매장 POS 매출", value: "8,345,090원", change: "주요 채널", tone: "none" },
    { label: "배달 채널 확인", value: "3개", change: "배민·요기요·쿠팡이츠", tone: "none" },
  ],
  details: {
    "0. 종합점수": `- 종합점수: 78점 / 100점
- 상태: 확인 필요
- 점수 설명: 최근 3개월 동안의 총 매출은 13,740,918원이며 총 주문 건수는 2,414건으로 확인됩니다. 매출 기록은 있으나 폐기 손실액 252,800원, 환불·보상 손실액 209,657원, 분실·파손 손실액 121,675원 등의 손실 내역이 발생하고 있어 확인이 필요한 항목들이 존재합니다.
- 확인 필요: 배달 채널별 수수료 및 쿠폰 할인 금액, 크로플(44개)·바닐라라떼(17개) 등 메뉴별 폐기수량 확인`,
    "2. 데이터로 확인된 내용": `- 최근 3개월 총 매출 13,740,918원, 총 주문 건수 2,414건, 평균 객단가 5,692원이 확인됩니다.
- 매장 POS 매출 8,345,090원, 배달의민족 매출 2,278,260원, 요기요 매출 2,169,112원, 쿠팡이츠 매출 948,456원이 확인됩니다.
- 폐기 손실액 252,800원, 환불·보상 손실액 209,657원, 분실·파손 손실액 121,675원이 확인됩니다.
- 크로플 폐기수량 44개, 바닐라라떼 폐기수량 17개, 아메리카노 폐기수량 15개, 샌드위치 폐기수량 10개가 확인됩니다.
- 요기요 수수료 150,653원/쿠폰 할인 158,700원, 쿠팡이츠 수수료 86,212원/쿠폰 할인 95,300원, 배달의민족 수수료 54,706원/쿠폰 할인 42,100원이 확인됩니다.`,
    "3. 핵심 확인 포인트": `확인 포인트 1: 배달 채널별 수수료 및 쿠폰 할인 내역
- 근거: 요기요 수수료 150,653원/쿠폰 할인 158,700원, 쿠팡이츠 수수료 86,212원/쿠폰 할인 95,300원, 배달의민족 수수료 54,706원/쿠폰 할인 42,100원이 확인됩니다.
- 확인 필요: 배달 채널별 정산금액에 영향을 주는 요소를 함께 대조할 필요가 있습니다.

확인 포인트 2: 메뉴별 폐기수량
- 근거: 크로플 폐기수량 44개, 바닐라라떼 폐기수량 17개, 아메리카노 폐기수량 15개, 샌드위치 폐기수량 10개가 확인됩니다.
- 확인 필요: 폐기 손실액 252,800원과 각 메뉴별 폐기수량의 세부 내역을 우선 확인할 필요가 있습니다.

확인 포인트 3: 채널별 취소환불 및 손실 내역
- 근거: 매장 POS 취소환불건수 49건, 요기요 7건, 배달의민족 5건, 쿠팡이츠 4건 및 환불·보상 손실액 209,657원, 분실·파손 손실액 121,675원이 확인됩니다.
- 확인 필요: 취소환불건수와 환불·보상 손실액 간의 관계를 확인하면 원인을 좁힐 수 있습니다.`,
    "4. 원인 판단 및 가능성 후보": `- 확정 원인: 현재 데이터만으로 직접적인 원인은 확정할 수 없습니다.
- 가능성 후보 1: 크로플 및 바닐라라떼의 폐기수량 발생
  - 우선 확인 이유: 전체 메뉴 중 크로플(44개)과 바닐라라떼(17개)의 폐기수량이 상대적으로 많기 때문입니다.
  - 확인할 데이터: 크로플과 바닐라라떼의 판매수량 대비 폐기수량 및 폐기 손실액 내역
- 가능성 후보 2: 배달 채널별 수수료 및 쿠폰 할인 비용 지출
  - 우선 확인 이유: 요기요(수수료 150,653원, 쿠폰 할인 158,700원)와 쿠팡이츠(수수료 86,212원, 쿠폰 할인 95,300원) 등에서 지출이 발생하고 있습니다.
  - 확인할 데이터: 각 배달 채널의 매출액, 수수료, 쿠폰 할인 금액 및 정산금액
- 가능성 후보 3: 매장 POS 및 배달 채널의 취소환불건수와 손실액
  - 우선 확인 이유: 매장 POS 취소환불 49건을 비롯해 환불·보상 손실액 209,657원 등이 기록되어 있습니다.
  - 확인할 데이터: 채널별 취소환불건수와 환불·보상 손실액, 분실·파손 손실액 내역
- 아직 단정하면 안 되는 것: 크로플의 인기 저하, 가격 관련 판단, 식자재 보관 관련 판단, 직원의 제조 실수, 당일 마감 폐기, 발주량 과다, 배달앱 정산 오류 확정, 광고비와 폐기 사이의 인과관계`,
    "5. 함께 확인할 데이터": `- 메뉴 기준: 크로플, 바닐라라떼, 아메리카노, 샌드위치의 판매수량 및 폐기수량
- 채널 기준: 매장 POS, 배달의민족, 요기요, 쿠팡이츠의 매출액, 주문 건수, 수수료, 쿠폰 할인, 취소환불건수, 정산금액`,
    "6. AI 추천 1순위 실행": `1순위: 배달 채널별 비용 지출 내역 확인
- 확인 항목: 배달의민족, 요기요, 쿠팡이츠의 수수료 및 쿠폰 할인 금액과 정산금액 대조

2순위: 메뉴별 폐기 현황 확인
- 확인 항목: 크로플, 바닐라라떼 등의 폐기수량과 폐기 손실액 내역 대조

3순위: 취소환불 및 기타 손실 내역 확인
- 확인 항목: 매장 POS 및 배달 채널별 취소환불건수와 환불·보상 손실액, 분실·파손 손실액 내역 대조`,
    "7. 다음 달까지 볼 1차 확인 지표": `- 메뉴별 판매수량 대비 폐기수량: 크로플, 바닐라라떼, 아메리카노, 샌드위치
- 배달 채널별 매출액 대비 수수료 및 쿠폰 할인 금액: 배달의민족, 요기요, 쿠팡이츠
- 채널별 취소환불건수 및 환불·보상 손실액, 분실·파손 손실액 추이`,
    "8. 2차 실행 계획 입력 데이터": `추천 실행:
배달 채널별 비용 지출 내역을 같은 기준으로 확인합니다.

우선 적용 채널:
배달의민족, 요기요, 쿠팡이츠

우선 시간대:
전체 주문 시간대

우선 메뉴:
크로플, 바닐라라떼, 아메리카노, 샌드위치

추적 지표:
- 채널별 주문건수
- 채널별 수수료 및 쿠폰 할인 금액
- 메뉴별 폐기수량

단정하면 안 되는 항목:
- 고객 반응 변화
- 가격 관련 판단
- 광고 관련 지표 판단`,
    "9. 추가로 입력하면 좋은 데이터": `- 메뉴명
- 판매수량
- 폐기수량
- 발생일
- 처리 상태
- 채널명
- 정산금액`,
  },
};

export const diagnosisHistory = [
  {
    id: "DIA-CAFE-PRIMARY-001",
    createdAt: "2026.06.15 13:20",
    period: "2026.03.01 ~ 2026.05.31",
    purpose: "전체",
    score: 78,
    status: "저장 완료",
    summary: "매출 규모 속에서 발생하는 채널별 수수료, 쿠폰 할인 및 메뉴별 폐기수량을 우선 확인할 필요가 있습니다.",
  },
  {
    id: "DIA-20260531-002",
    createdAt: "2026.05.31 18:10",
    period: "2026.02.01 ~ 2026.04.30",
    purpose: "채널별 정산 확인",
    score: 74,
    status: "저장 완료",
    summary: "채널별 매출과 수수료 항목의 같은 기준 확인이 필요합니다.",
  },
  {
    id: "DIA-20260510-003",
    createdAt: "2026.05.10 11:35",
    period: "2026.01.01 ~ 2026.03.31",
    purpose: "손실 항목 확인",
    score: 71,
    status: "저장 완료",
    summary: "메뉴별 폐기수량과 손실 입력 항목의 기록 확인이 필요합니다.",
  },
];

export const recommendedTasksSeed = [
  {
    id: "TASK-W1",
    category: "채널 정산 확인",
    title: "계산 기준 수립 및 채널별 기록 정리",
    description: "매장 POS, 배달의민족, 요기요, 쿠팡이츠의 기간, 금액, 건수, 수수료, 쿠폰 할인 항목을 같은 기준으로 정리합니다.",
    priority: "높음",
    expected: "채널별 기록 기준표",
    completion: "4개 채널의 정산금액 구성 항목이 기준표에 누락 없이 기록되면 완료입니다.",
    metric: "채널명 · 매출액 · 주문 건수 · 수수료 · 쿠폰 할인 · 정산금액",
  },
  {
    id: "TASK-W2",
    category: "손실 항목 확인",
    title: "손실 출처 분리 및 세부 내역 분류",
    description: "폐기 손실액, 환불·보상 손실액, 분실·파손 손실액과 메뉴별 폐기수량의 발생일, 수량, 처리 상태를 분류합니다.",
    priority: "높음",
    expected: "손실 항목 점검표",
    completion: "확인된 손실 항목과 미확인 여부가 메뉴 및 채널별로 매칭되어 정리되면 완료입니다.",
    metric: "폐기수량 · 발생일 · 손실액 · 처리 상태 · 미확인 여부",
  },
  {
    id: "TASK-W3",
    category: "지출 대조",
    title: "정산 화면 대조 및 장부 지출 비교",
    description: "채널별 정산 내역서 공제액과 식자재비, 광고비, 플랫폼 수수료 등 장부 기록을 대조합니다.",
    priority: "높음",
    expected: "지출 대조 비교표",
    completion: "4개 채널의 정산 정보와 지출 내역 대조 결과가 일치/차이 있음/미확인으로 채워지면 완료입니다.",
    metric: "수수료 · 쿠폰 할인 · 플랫폼 수수료 · 광고비 · 대조 결과",
  },
  {
    id: "TASK-W4",
    category: "다음 달 기준",
    title: "월간 지출 흐름 확정 및 비교 기준 수립",
    description: "1~3주차 정리 데이터를 취합해 미확인 항목 리스트를 도출하고 다음 달 비교 지표를 확정합니다.",
    priority: "중간",
    expected: "월간 지출 정리표",
    completion: "월간 지출 흐름 표 작성이 완료되고 미확인 항목 리스트가 명확하게 정리되면 완료입니다.",
    metric: "채널별 정산 지표 · 메뉴별 폐기 지표 · 손실 지표 · 취소환불 지표",
  },
];

export const dashboardWeeklyTasks = [
  { id: "TASK-W1", title: "계산 기준 수립 및 채널별 기록 정리", priority: "높음", source: "AI 진단", period: "1주차", checkpoint: "채널별 기록 기준표" },
  { id: "TASK-W2", title: "손실 출처 분리 및 세부 내역 분류", priority: "높음", source: "AI 진단", period: "2주차", checkpoint: "손실 항목 점검표" },
  { id: "TASK-W3", title: "정산 화면 대조 및 장부 지출 비교", priority: "높음", source: "AI 진단", period: "3주차", checkpoint: "지출 대조 비교표" },
  { id: "TASK-W4", title: "월간 지출 흐름 확정 및 비교 기준 수립", priority: "중간", source: "AI 진단", period: "4주차", checkpoint: "월간 지출 정리표" },
];

export const dashboardSummaryOptionLabels = [
  ["todaySales", "오늘 매출"],
  ["monthSales", "이번 달 매출"],
  ["monthExpense", "이번 달 지출"],
  ["monthProfit", "이번 달 순이익"],
  ["averageDailySales", "일 평균 매출"],
  ["remainingTasks", "이번 주 남은 할 일"],
  ["wasteAmount", "이번 달 손실 금액"],
  ["diagnosisScore", "최근 진단 점수"],
];

export const dashboardMainOptionLabels = [
  ["diagnosis", "최근 AI 진단"],
  ["weeklyPlan", "이번 주 실행 계획"],
  ["tracking", "이전 실행계획 성과 추적"],
  ["cashflow", "이번 달 손익"],
  ["waste", "폐기 현황"],
  ["topProducts", "판매 상위 상품"],
  ["subscription", "구독 현황"],
];

export const dashboardQuickLinkOptions = [
  { id: "diagnosis-start", label: "AI 진단 요청", description: "현재 경영 상태 분석" },
  { id: "plan-generate", label: "실행 계획 생성", description: "진단 기반 실행 항목 만들기" },
  { id: "plan-detail", label: "현재 실행 조회", description: "진행 중인 체크리스트 확인" },
  { id: "market", label: "상권 분석", description: "주변 상권과 비교" },
  { id: "ledger-sales", label: "매출 입력·내역", description: "매출만 따로 입력하고 확인" },
  { id: "ledger-expense", label: "지출 입력·내역", description: "지출만 따로 입력하고 확인" },
  { id: "ledger-loss", label: "손실 입력·내역", description: "폐기 등 손실을 장부에서 관리" },
  { id: "product-list", label: "상품 관리", description: "가격·원가·마진 확인" },
  { id: "integration-main", label: "POS 매출 파일 업로드", description: "엑셀·CSV로 장부 보완" },
  { id: "subscription-detail", label: "구독 관리", description: "이용 기간과 결제 확인" },
];

export const notificationSeed = [
  { id: "ALARM-001", title: "이번 주 실행 항목 2건이 진행 중입니다.", description: "날짜별 배치 대신 이번 주 안에 완료할 할 일을 확인해 주세요.", time: "10분 전", page: "plan-detail", read: false },
  { id: "ALARM-002", title: "폐기 손실액이 지난주보다 증가했습니다.", description: "우유와 디저트 품목의 폐기 원인을 장부에서 확인해 보세요.", time: "1시간 전", page: "ledger-loss", read: false },
  { id: "ALARM-003", title: "POS 매출 파일 업로드 데이터가 장부에 반영되었습니다.", description: "2026년 6월 12일 판매 데이터 검증이 완료되었습니다.", time: "오늘 09:05", page: "ledger-sales", read: false },
];

export const marketData = marketAnalysisPreview;

export function formatKoreanCurrency(value) {
  const amount = Math.round(Number(value) || 0);
  if (amount >= 100000000) {
    const billions = Math.floor(amount / 100000000);
    const remainder = Math.round((amount % 100000000) / 10000);
    return remainder ? `${billions}억 ${remainder.toLocaleString()}만원` : `${billions}억원`;
  }
  if (amount >= 10000) return `${Math.round(amount / 10000).toLocaleString()}만원`;
  return `${amount.toLocaleString()}원`;
}

export function signedPercent(value) {
  const rounded = Math.round(value * 10) / 10;
  return `${rounded > 0 ? "+" : ""}${rounded}%`;
}

export function signedPoint(value) {
  const rounded = Math.round(value * 10) / 10;
  return `${rounded > 0 ? "+" : ""}${rounded}%p`;
}

export function comparisonStatus(value, neutralThreshold = 2) {
  if (Math.abs(value) < neutralThreshold) return "neutral";
  return value > 0 ? "good" : "warning";
}

export const planHistory = [
  {
    id: "PLAN-001",
    title: "월간 확인 계획",
    createdAt: "2026.06.02",
    period: "2026.06.03 ~ 2026.06.30",
    direction: "비용 및 폐기 확인형",
    format: "4주 실행 체크리스트형",
    status: "진행 중",
    progress: 58,
  },
  {
    id: "PLAN-002",
    title: "원가율 관리 실행 계획",
    createdAt: "2026.05.04",
    period: "2026.05.05 ~ 2026.06.01",
    direction: "원가 절감 중심",
    format: "4주 실행 체크리스트형",
    status: "완료",
    progress: 100,
  },
  {
    id: "PLAN-003",
    title: "평일 방문 고객 확대 계획",
    createdAt: "2026.04.06",
    period: "2026.04.07 ~ 2026.05.04",
    direction: "방문 고객 증가 중심",
    format: "4주 실행 체크리스트형",
    status: "완료",
    progress: 100,
  },
  {
    id: "PLAN-004",
    title: "손실 금액 절감 실행 계획",
    createdAt: "2026.03.09",
    period: "2026.03.10 ~ 2026.04.06",
    direction: "재고 낭비 개선 중심",
    format: "4주 실행 체크리스트형",
    status: "종료",
    progress: 82,
  },
];



export const planResultById = {
  current: {
    title: "4주 성과 추적",
    status: "일부 개선",
    summary: "실행 기간 동안 폐기 손실과 환불·보상 손실은 줄었지만, 매출 변화가 실행 계획만의 영향인지는 추가 확인이 필요합니다.",
    period: "2026.06.03 ~ 2026.06.30",
    baselinePeriod: "2026.03.01 ~ 2026.05.31",
    metrics: [
      { label: "총 매출", before: "13,740,918원", after: "14,286,400원", change: "+545,482원", tone: "good", note: "실행 기간 매출은 진단 기준 기간 대비 소폭 증가했습니다." },
      { label: "총 주문 건수", before: "2,414건", after: "2,486건", change: "+72건", tone: "good", note: "주문 건수는 늘었지만 요일별 편차는 추가 확인이 필요합니다." },
      { label: "평균 객단가", before: "5,692원", after: "5,747원", change: "+55원", tone: "neutral", note: "객단가 변화는 크지 않아 단정하기 어렵습니다." },
      { label: "폐기 손실액", before: "252,800원", after: "184,200원", change: "-68,600원", tone: "good", note: "폐기 수량 기록과 발주 기준 점검 이후 손실액이 감소했습니다." },
      { label: "환불·보상 손실액", before: "209,657원", after: "162,300원", change: "-47,357원", tone: "good", note: "환불·보상 항목 분리 기록 이후 확인 가능한 손실이 줄었습니다." },
      { label: "추정 영업이익", before: "3,482,000원", after: "3,791,000원", change: "+309,000원", tone: "good", note: "지출 기록 보완 후 추정 기준이 더 명확해졌습니다." },
    ],
    checks: [
      { title: "채널별 기록 기준", before: "매장 POS와 배달앱 정산 기준이 섞여 있었습니다.", after: "채널별 기록 기준표를 만들고 매장 POS, 배달앱 매출을 분리했습니다.", result: "확인 기준 개선" },
      { title: "폐기 손실 상위 품목", before: "크로플 폐기수량 44개가 확인되었습니다.", after: "크로플 폐기수량이 28개로 감소했습니다.", result: "개선 확인" },
      { title: "지출 누락 여부", before: "플랫폼 수수료와 일부 변동 지출의 장부 반영 여부가 불명확했습니다.", after: "정산 화면과 장부 지출을 대조해 누락 후보를 별도 표시했습니다.", result: "추가 확인 필요" },
    ],
    nextActions: [
      "다음 달에도 폐기 손실액과 상위 폐기 품목을 같은 기준으로 확인합니다.",
      "매출 증감이 실행 계획 영향인지 확인하려면 요일·채널별 비교를 한 달 더 이어갑니다.",
      "정산 화면과 장부 지출이 다른 항목은 지출 카테고리를 세분화합니다.",
    ],
  },
  "PLAN-002": {
    title: "원가율 관리 실행 결과",
    status: "개선 확인",
    summary: "원가율 관리 실행 이후 폐기 손실액과 저마진 품목 비중이 함께 감소했습니다.",
    period: "2026.05.05 ~ 2026.06.01",
    baselinePeriod: "2026.04.01 ~ 2026.05.04",
    metrics: [
      { label: "원재료비 비중", before: "38.4%", after: "35.8%", change: "-2.6%p", tone: "good", note: "발주 기준 조정 이후 원재료비 비중이 낮아졌습니다." },
      { label: "폐기 손실액", before: "246,000원", after: "172,000원", change: "-74,000원", tone: "good", note: "재고 회전 기준을 다시 잡은 뒤 폐기 손실이 줄었습니다." },
      { label: "평균 마진율", before: "61.2%", after: "64.1%", change: "+2.9%p", tone: "good", note: "저마진 상품 확인 후 가격·구성 기준을 조정했습니다." },
    ],
    checks: [
      { title: "저마진 상품 점검", before: "일부 시즌 메뉴의 원가율이 높았습니다.", after: "원가율 40% 이상 상품을 별도 표시했습니다.", result: "확인 기준 개선" },
      { title: "발주 수량 조정", before: "판매량 대비 발주량이 높은 품목이 있었습니다.", after: "전주 판매량 기준으로 발주 수량을 조정했습니다.", result: "개선 확인" },
    ],
    nextActions: ["다음 달에도 원가율 40% 이상 상품을 주간 단위로 확인합니다.", "시즌 상품은 판매 시작 1주 후 원가율을 재점검합니다."],
  },
  "PLAN-003": {
    title: "평일 방문 고객 확대 결과",
    status: "일부 개선",
    summary: "평일 방문 유도 실행 후 주문 건수는 늘었지만 객단가 변화는 크지 않았습니다.",
    period: "2026.04.07 ~ 2026.05.04",
    baselinePeriod: "2026.03.10 ~ 2026.04.06",
    metrics: [
      { label: "평일 주문 건수", before: "1,420건", after: "1,538건", change: "+118건", tone: "good", note: "평일 방문 유도 프로모션 이후 주문 건수가 증가했습니다." },
      { label: "평균 객단가", before: "5,610원", after: "5,590원", change: "-20원", tone: "neutral", note: "객단가는 큰 변화가 없어 추가 관찰이 필요합니다." },
      { label: "재방문 쿠폰 사용", before: "확인 불가", after: "86건", change: "기록 시작", tone: "good", note: "쿠폰 사용 기록을 새로 분리했습니다." },
    ],
    checks: [
      { title: "평일 유입", before: "평일 방문 감소가 의심되었습니다.", after: "월~목 주문 건수가 증가했습니다.", result: "일부 개선" },
      { title: "재방문 기준", before: "재방문 확인 기준이 없었습니다.", after: "쿠폰 사용 건수를 재방문 후보 지표로 사용했습니다.", result: "확인 기준 개선" },
    ],
    nextActions: ["평일 주문 건수와 객단가를 함께 확인합니다.", "쿠폰 사용 고객의 재방문 여부를 다음 진단 데이터에 포함합니다."],
  },
  "PLAN-004": {
    title: "손실 금액 절감 실행 결과",
    status: "판단 보류",
    summary: "손실 항목 기록은 개선됐지만 완료율이 낮아 효과를 단정하기 어렵습니다.",
    period: "2026.03.10 ~ 2026.04.06",
    baselinePeriod: "2026.02.10 ~ 2026.03.09",
    metrics: [
      { label: "전체 손실액", before: "612,000원", after: "574,000원", change: "-38,000원", tone: "neutral", note: "감소 폭이 작아 효과 판단은 보류합니다." },
      { label: "손실 사유 기록률", before: "62%", after: "84%", change: "+22%p", tone: "good", note: "손실 사유 분리 기록은 개선되었습니다." },
      { label: "계획 완료율", before: "계획 전", after: "82%", change: "일부 미완료", tone: "neutral", note: "일부 항목이 미완료되어 결과 해석에 제한이 있습니다." },
    ],
    checks: [
      { title: "손실 사유 분리", before: "폐기와 파손이 함께 기록되었습니다.", after: "폐기, 파손, 환불·보상으로 나눠 기록했습니다.", result: "확인 기준 개선" },
      { title: "효과 판단", before: "기준 없음", after: "완료율 부족으로 직접 효과는 단정하기 어렵습니다.", result: "판단 보류" },
    ],
    nextActions: ["미완료 항목을 다음 실행 계획으로 이월합니다.", "손실 사유별 월간 비교 기준을 유지합니다."],
  },
};


export const productsSeed = [
  { id:"PROD-001", name:"아메리카노", category:"커피", salePrice:4500, costPrice:1350, status:"판매 중", marginRate:70 },
  { id:"PROD-002", name:"카페라떼", category:"커피", salePrice:5200, costPrice:1850, status:"판매 중", marginRate:64.4 },
  { id:"PROD-003", name:"바닐라 크림 라떼", category:"시즌 메뉴", salePrice:6200, costPrice:2750, status:"판매 중", marginRate:55.6 },
  { id:"PROD-004", name:"딸기 생크림 케이크", category:"디저트", salePrice:7800, costPrice:3900, status:"판매 중지", marginRate:50 },
];

export const wasteHistorySeed = [
  { id:"WASTE-001", date:"2026-06-12", item:"우유", quantity:4, unit:"L", cost:11600, reason:"유통기한 만료", status:"수정 가능" },
  { id:"WASTE-002", date:"2026-06-11", item:"딸기", quantity:3, unit:"팩", cost:22500, reason:"품질 저하", status:"수정 가능" },
  { id:"WASTE-003", date:"2026-06-10", item:"생크림 케이크", quantity:2, unit:"개", cost:7800, reason:"판매 부진", status:"승인 완료" },
];

export const tradePostsSeed = [
  { id:"TRADE-001", type:"제공", title:"바닐라 시럽 3병 제공", item:"바닐라 시럽", quantity:"3병", distance:"350m", status:"모집 중", owner:"리본카페 연남점", bookmarked:true },
  { id:"TRADE-002", type:"요청", title:"12온스 종이컵 요청", item:"종이컵", quantity:"200개", distance:"620m", status:"모집 중", owner:"모어댄커피", bookmarked:false },
  { id:"TRADE-003", type:"제공", title:"냉동 크루아상 생지 나눔", item:"크루아상 생지", quantity:"30개", distance:"1.2km", status:"예약 중", owner:"디어모먼트", bookmarked:false },
];

export const accountProfile = {
  name: "김사장",
  nickname: "리본사장",
  email: "kimsajang@restoreai.store",
  phone: "010-1234-5678",
  marketingConsent: true,
  socialConnections: ["Kakao"],
};

export const businessListSeed = [
  {
    id: "BIZ-001",
    ownerId: "OWNER-KIM",
    name: "리본카페 연남점",
    registrationNumber: "123-45-67890",
    category: "카페",
    address: "서울특별시 마포구 연남동 1층",
    status: "운영 중",
    representative: true,
    usesPos: true,
    closedDays: ["월"],
    snsUrl: "https://restoreai.store/",
  },
  {
    id: "BIZ-002",
    ownerId: "OWNER-KIM",
    name: "리본베이커리 건대점",
    registrationNumber: "234-56-78901",
    category: "베이커리",
    address: "서울특별시 광진구 아차산로 200",
    status: "운영 중",
    representative: false,
    usesPos: true,
    closedDays: ["화"],
    snsUrl: "https://restoreai.store/",
  },
  {
    id: "BIZ-003",
    ownerId: "OWNER-LEE",
    name: "서울꽃집",
    registrationNumber: "345-67-89012",
    category: "꽃집",
    address: "서울특별시 성동구 왕십리로 120",
    status: "운영 중",
    representative: true,
    usesPos: false,
    closedDays: ["월"],
    snsUrl: "https://restoreai.store/",
  },
  {
    id: "BIZ-004",
    ownerId: "OWNER-PARK",
    name: "봄헤어",
    registrationNumber: "456-78-90123",
    category: "미용실",
    address: "서울특별시 광진구 화양동 2층",
    status: "운영 중",
    representative: true,
    usesPos: true,
    closedDays: ["일"],
    snsUrl: "https://restoreai.store/",
  },
];

export const adminMembersSeed = [
  { id: "MEM-001", name: "김사장", email: "kimsajang@restoreai.store", businesses: 2, status: "정상", joinedAt: "2025.01.12" },
  { id: "MEM-002", name: "이사장", email: "lee@restoreai.store", businesses: 1, status: "정상", joinedAt: "2025.02.03" },
  { id: "MEM-003", name: "박대표", email: "park@restoreai.store", businesses: 1, status: "휴면", joinedAt: "2025.03.10" },
];

export const adminBusinessesSeed = [
  { id: "BIZ-001", name: "리본카페 연남점", owner: "김사장", category: "카페", status: "운영 중" },
  { id: "BIZ-002", name: "리본베이커리 건대점", owner: "김사장", category: "베이커리", status: "운영 중" },
  { id: "BIZ-003", name: "서울꽃집", owner: "이사장", category: "화훼업", status: "운영 중" },
];

export const noticesSeed = [
  { id: "NOT-001", title: "서비스 점검 안내", scope: "전체", pinned: true, createdAt: "2025.05.01" },
  { id: "NOT-002", title: "AI 진단 기능 업데이트", scope: "사장님", pinned: false, createdAt: "2025.04.25" },
];

export const benefitsSeed = [
  { id: "BEN-001", title: "소상공인 디지털 전환 지원", category: "전 업종", region: "서울", period: "2025.05.01 ~ 2025.06.30", status: "접수 중" },
  { id: "BEN-002", title: "전통시장 경영개선 지원", category: "소매업", region: "전국", period: "2025.04.01 ~ 2025.05.31", status: "마감 임박" },
];

export const ownerAccountsSeed = [
  {
    id: "OWNER-KIM",
    name: "김사장",
    nickname: "리본사장",
    email: "kimsajang@restoreai.store",
    phone: "010-1234-5678",
    marketingConsent: true,
    socialConnections: ["Kakao"],
    businessIds: ["BIZ-001", "BIZ-002"],
    defaultBusinessId: "BIZ-001",
    community: { industry: "카페", district: "마포구", dong: "연남동", mainBusiness: "리본카페 연남점" },
  },
  {
    id: "OWNER-LEE",
    name: "이사장",
    nickname: "꽃길대표",
    email: "lee@restoreai.store",
    phone: "010-2345-6789",
    marketingConsent: false,
    socialConnections: ["Naver"],
    businessIds: ["BIZ-003"],
    defaultBusinessId: "BIZ-003",
    community: { industry: "꽃집", district: "성동구", dong: "왕십리동", mainBusiness: "서울꽃집" },
  },
  {
    id: "OWNER-PARK",
    name: "박대표",
    nickname: "살롱봄",
    email: "park@restoreai.store",
    phone: "010-3456-7890",
    marketingConsent: true,
    socialConnections: [],
    businessIds: ["BIZ-004"],
    defaultBusinessId: "BIZ-004",
    community: { industry: "미용실", district: "광진구", dong: "화양동", mainBusiness: "봄헤어" },
  },
];

const bakeryDiagnosis = {
  ...diagnosisSummary,
  id: "DIA-BAKERY-001",
  score: 75,
  grade: "확인 필요",
  status: "확인 필요",
  period: "2026.01.01 ~ 2026.06.30",
  purpose: ["메뉴 쏠림 확인"],
  oneLine: "식빵에 주문이 쏠리는 흐름을 기준으로 삼아 소금빵 등의 다른 메뉴가 함께 보이도록 추천 구성을 반영해 볼 수 있습니다.",
  mainSummary: "6개월 분석 기간 동안 총 매출 21,404,000원, 총 주문 건수 2,396건이 확인됩니다. 식빵 판매수량이 1,144개로 가장 높아 소금빵, 크루아상 등 보조 메뉴가 함께 보이도록 구성하는 실행이 필요합니다.",
  scoreDescription: "입력된 매출, 지출, 손실, 정산 기록을 기준으로 현재 확인이 필요한 정도를 표시한 점수입니다. 특정 메뉴인 식빵에 주문이 집중되어 있어 메뉴별 판매수량 분포와 채널별 안내 상태를 확인해야 합니다.",
  scoreCheckSummary: "식빵과 소금빵의 판매수량 분포, 시간대별 주문 흐름, 채널별 메뉴 안내 상태 확인",
  metrics: [
    { label: "총 매출", value: "21,404,000원", change: "최근 6개월", tone: "none" },
    { label: "전 기간 대비", value: "-1.7%", change: "매출 증감률", tone: "danger" },
    { label: "식빵 판매수량", value: "1,144개", change: "판매 상위 메뉴", tone: "up" },
    { label: "소금빵 판매수량", value: "527개", change: "비교 메뉴", tone: "none" },
    { label: "매장 POS 매출", value: "12,414,320원", change: "1,390건", tone: "none" },
    { label: "포장주문 매출", value: "5,779,080원", change: "647건", tone: "none" },
    { label: "온라인주문 매출", value: "3,210,600원", change: "359건", tone: "none" },
    { label: "추천 실행", value: "식빵·소금빵", change: "함께 보이기", tone: "up" },
  ],
  details: {
    ...diagnosisSummary.details,
    "0. 종합점수": `- 종합점수: 75점 / 100점
- 상태: 확인 필요
- 점수 설명: 입력된 매출, 지출, 손실, 정산 기록을 기준으로 현재 확인이 필요한 정도를 표시한 점수입니다.
- 이번 달 먼저 해볼 실행: 식빵과 관련 메뉴 선택지 안내, 메뉴별 판매수량 분포 확인, 고객 안내 문구 확인`,
    "2. 데이터로 확인된 내용": `- 분석 기간 6개월 동안 총 매출은 21,404,000원이며, 전 기간 대비 증감률은 -1.7%입니다.
- 메뉴별 판매수량은 식빵 1,144개, 소금빵 527개, 크루아상 471개, 케이크조각 392개, 쿠키세트 471개로 식빵 판매수량이 가장 많습니다.
- 채널별 매출과 주문 건수는 매장 POS 12,414,320원(1,390건), 포장주문 5,779,080원(647건), 온라인주문 3,210,600원(359건)입니다.
- 07:00-10:00 시간대에는 식빵 132개, 소금빵 88개, 크루아상 44개가 판매되어 시간대별 메뉴 판매 집중을 확인할 필요가 있습니다.`,
    "3. 핵심 확인 포인트": `확인 포인트 1: 특정 시간대 메뉴 판매 집중
- 근거: 07:00-10:00, 17:00-20:00, 20:00-23:00 시간대에 식빵 판매수량이 상대적으로 많습니다.
- 확인 필요: 해당 시간대에 식빵과 소금빵이 함께 보이는 추천 구성이 반영되어 있는지 확인해야 합니다.

확인 포인트 2: 채널별 안내 방식 차이
- 근거: 매장 POS 매출 비중이 높고 포장주문, 온라인주문도 일정 매출이 발생합니다.
- 확인 필요: 각 채널의 메뉴 사진, 설명, 추천 배열이 같은 기준인지 점검해야 합니다.

확인 포인트 3: 하위 메뉴 항목 안내 상태
- 근거: 식빵은 1,144개 판매되었지만 소금빵은 527개, 크루아상은 471개로 수량 차이가 있습니다.
- 확인 필요: 소금빵과 크루아상의 안내 문구 및 노출 상태를 식빵과 비교해야 합니다.`,
    "4. 원인 판단 및 가능성 후보": `- 확정 원인: 현재 데이터만으로 식빵 쏠림의 직접 원인은 확정할 수 없습니다.
- 가능성 후보 1: 특정 시간대 메뉴 판매 집중
  - 데이터 근거: 오전과 저녁 시간대에 식빵 판매수량이 상대적으로 많이 확인됩니다.
  - 확인할 데이터: 시간대별 식빵, 소금빵, 크루아상 판매수량 및 주문 건수
- 가능성 후보 2: 채널별 안내 방식의 차이
  - 데이터 근거: 매장 POS, 포장주문, 온라인주문에서 각각 매출과 주문 건수가 확인됩니다.
  - 확인할 데이터: 채널별 메뉴 설명, 사진, 추천 배열 상태
- 가능성 후보 3: 하위 메뉴 항목의 안내 상태
  - 데이터 근거: 식빵과 보조 메뉴 간 판매수량 차이가 존재합니다.
  - 확인할 데이터: 식빵 옆에 함께 보이는 메뉴 구성 및 보조 메뉴 판매수량 변화
- 아직 단정하면 안 되는 것: 타 메뉴의 인기 없음, 판매 부진, 고객 반응 변화, 노출 부족, 고객 오인`,
    "5. 함께 확인할 데이터": `- 메뉴 기준: 식빵, 소금빵, 크루아상, 케이크조각, 쿠키세트의 판매수량과 매출 비중
- 채널 기준: 매장 POS, 포장주문, 온라인주문의 매출액, 주문 건수, 메뉴 설명 상태
- 시간대 기준: 07:00-10:00, 17:00-20:00, 20:00-23:00의 메뉴별 판매수량`,
    "6. AI 추천 1순위 실행": `1순위: 식빵과 소금빵이 함께 보이도록 추천 구성 반영
- 확인 항목: 포장주문 및 온라인주문 화면의 메뉴 배열과 추천 영역

2순위: 주문 채널별 메뉴 정보 확인 상태 및 설명 점검
- 확인 항목: 매장 POS 안내판, 포장주문 페이지, 온라인주문 채널의 메뉴별 사진과 기본 설명 문구

3순위: 시간대별 판매 상위 항목과 보조 항목 구성 조율
- 확인 항목: 오전 및 저녁 시간대별 메뉴 판매수량 합계와 매출 비중`,
    "7. 다음 달까지 볼 1차 확인 지표": `- 채널별 식빵과 소금빵의 판매수량 분포 변화
- 식빵 판매가 집중된 시간대의 타 메뉴 주문 건수 흐름
- 전체 메뉴별 판매수량 및 매출 비중 변화`,
    "8. 2차 실행 계획 입력 데이터": `- 업종: 베이커리/제과점
- 프롬프트 그룹: 음식/외식
- 사장님 고민: 식빵에 주문이 몰리는 것 같아 걱정된다
- 실행 계획 유형: 특정 항목 쏠림 고민 대응
- 실행 계획 목표: 식빵 중심의 주문 집중 흐름을 바탕으로 소금빵 등의 다른 메뉴가 함께 보이도록 구성하여 메뉴 판매 분포 확인`,
  },
};

const flowerDiagnosis = {
  ...diagnosisSummary,
  id: "DIA-FLOWER-001",
  score: 68,
  grade: "확인 필요",
  status: "확인 필요",
  period: "2026.01.01 ~ 2026.06.30",
  purpose: ["폐기/손실 확인"],
  oneLine: "폐기수량과 손실수량이 신경 쓰이는 흐름을 해결하기 위해 화분A와 센터피스의 발생 사유 기록 방식을 통일해야 합니다.",
  mainSummary: "6개월 동안 총 매출은 38,797,000원이며, 화분A는 293개 판매·폐기 35개·손실 11개, 센터피스는 272개 판매·폐기 21개·손실 7개가 확인됩니다. 두 상품의 사유가 미확인으로 남아 있어 기록 기준 통일이 필요합니다.",
  scoreDescription: "입력된 매출, 지출, 손실, 정산 기록을 기준으로 현재 확인이 필요한 정도를 표시한 점수입니다.",
  scoreCheckSummary: "화분A·센터피스 폐기/손실 사유, 처리 상태, 판매수량 대비 손실수량 확인",
  metrics: [
    { label: "총 매출", value: "38,797,000원", change: "최근 6개월", tone: "none" },
    { label: "매장 POS 비중", value: "58.0%", change: "주요 채널", tone: "none" },
    { label: "외부 채널 비중", value: "42.0%", change: "네이버주문·전화주문", tone: "none" },
    { label: "폐기 손실액", value: "722,400원", change: "별도 입력", tone: "danger" },
    { label: "화분A 폐기", value: "35개", change: "사유 미확인", tone: "danger" },
    { label: "화분A 손실", value: "11개", change: "상세 확인", tone: "danger" },
    { label: "센터피스 폐기", value: "21개", change: "확인 중", tone: "danger" },
    { label: "센터피스 손실", value: "7개", change: "상세 확인", tone: "danger" },
  ],
  details: {
    "0. 종합점수": `- 종합점수: 68점 / 100점
- 상태: 확인 필요
- 점수 설명: 입력된 매출, 지출, 손실, 정산 기록을 기준으로 현재 확인이 필요한 정도를 표시한 점수입니다.
- 이번 달 먼저 해볼 실행: 화분A와 센터피스의 폐기·손실 발생 사유와 처리 상태를 동일한 기준으로 기록하고 비교하기`,
    "2. 데이터로 확인된 내용": `- 화분A는 6개월 동안 293개 판매되었으나 폐기수량 35개, 손실수량 11개가 발생했습니다.
- 센터피스는 272개 판매되었으나 폐기수량 21개, 손실수량 7개가 발생했습니다.
- 꽃다발S, 꽃다발M, 축하화환과 비교했을 때 화분A와 센터피스의 손실 규모가 큽니다.
- 화분A 폐기 35건은 기록 완료 상태이나 사유는 미확인이며, 센터피스 폐기 21건은 확인 중 상태이고 사유는 미확인으로 기록되어 있습니다.
- 총 매출은 38,797,000원이며 매장 POS 매출 비중 58.0%, 외부 채널 비중 42.0%가 확인됩니다.
- 사장님이 별도로 입력한 폐기 손실액은 722,400원입니다.`,
    "3. 핵심 확인 포인트": `확인 포인트 1: 손실 집중 상품의 발생 사유 기록 미흡
- 근거: 화분A와 센터피스의 폐기 발생 기록에서 사유가 모두 미확인으로 분류되어 있습니다.
- 확인 필요: 손실 집중 상품이 발생했을 때 사유를 명확히 구분하여 기록해야 합니다.

확인 포인트 2: 상품별 처리 상태 체크의 불일치
- 근거: 화분A는 기록 완료, 센터피스는 확인 중으로 처리 상태 기준이 다르게 기록되어 있습니다.
- 확인 필요: 처리 상태 입력 단계를 일원화해야 합니다.

확인 포인트 3: 판매량 대비 손실 비율의 개별 변동성
- 근거: 화분A와 센터피스는 판매수량이 확인되면서도 타 상품보다 폐기·손실수량이 높습니다.
- 확인 필요: 입고수량, 판매수량, 폐기수량, 손실수량을 주차별로 나란히 기록해야 합니다.`,
    "4. 원인 판단 및 가능성 후보": `- 확정 원인: 현재 데이터만으로 화분A와 센터피스의 손실 원인을 단정할 수 없습니다.
- 가능성 후보 1: 손실 집중 상품의 발생 사유 기록 미흡
  - 데이터 근거: 사유 필드가 미확인으로 남아 있습니다.
  - 확인할 데이터: 확인된 사유 또는 미확인 여부의 입력 비중
- 가능성 후보 2: 상품별 처리 상태 체크의 불일치
  - 데이터 근거: 처리 상태가 기록 완료와 확인 중으로 다르게 남아 있습니다.
  - 확인할 데이터: 처리 상태별 입력 데이터 건수와 마감률
- 가능성 후보 3: 판매량 대비 손실 비율의 개별 변동성
  - 데이터 근거: 판매가 확인되는 상품 중 화분A와 센터피스의 손실 수량이 높습니다.
  - 확인할 데이터: 주차별 판매수량, 입고수량, 폐기수량, 손실수량
- 아직 단정하면 안 되는 것: 시듦, 파손, 보관 관련 판단, 발주 과다, 당일 제작 한계, 수요 예측 불일치`,
    "5. 함께 확인할 데이터": `- 상품 기준: 화분A, 센터피스의 판매수량, 입고수량, 폐기수량, 손실수량
- 기록 기준: 발생일, 처리 상태, 확인된 사유 또는 미확인 여부
- 채널 기준: 매장 POS, 네이버주문, 전화주문 매출 흐름`,
    "6. AI 추천 1순위 실행": `1순위: 손실 집중 상품의 발생 사유 기록 방식 통일
- 확인 항목: 화분A와 센터피스의 사유 미확인 비중

2순위: 폐기 및 손실 상품의 처리 상태 체크 기준 명확화
- 확인 항목: 확인 중, 기록 완료 등 처리 상태 입력 단계

3순위: 손실 집중 상품 운영 재검토를 위한 기록 테이블 연동
- 확인 항목: 판매수량 대비 폐기·손실수량의 주차별 변화`,
    "7. 다음 달까지 볼 1차 확인 지표": `- 화분A와 센터피스의 주차별 판매수량, 입고수량, 폐기수량, 손실수량
- 사유 미확인 건수의 감소 여부
- 처리 상태 입력 항목의 일치율 및 마감 건수`,
    "8. 2차 실행 계획 입력 데이터": `- 업종: 꽃집
- 프롬프트 그룹: 소매/상품판매
- 사장님 고민: 폐기수량과 손실수량이 신경 쓰인다
- 실행 계획 유형: 폐기/손실 고민 - 손실 집중 항목 운영 재검토 및 발생 사유 기록 방식 통일
- 실행 계획 목표: 화분A 및 센터피스의 폐기·손실 발생 사유와 처리 상태를 일관된 기준으로 기록하여 원인 분석의 기반 마련하기`,
  },
};
const salonDiagnosis = {
  ...diagnosisSummary,
  id: "DIA-SALON-001",
  score: 73,
  grade: "확인 필요",
  status: "확인 필요",
  period: "2026.01.01 ~ 2026.06.30",
  purpose: ["광고비/정산 확인"],
  oneLine: "광고비 지출과 예약채널별 정산 흐름을 같은 기준으로 투명하게 비교할 수 있도록 정산 기록 체계를 구성해야 합니다.",
  mainSummary: "6개월 분석 기간 동안 총 매출은 38,121,000원이며 총 예약 건수는 645건, 평균 객단가는 59,102원입니다. 네이버예약과 카카오예약의 수수료, 쿠폰, 정산금액을 광고비와 나란히 기록해야 합니다.",
  scoreDescription: "입력된 매출, 지출, 손실, 정산 기록을 기준으로 현재 확인이 필요한 정도를 표시한 점수입니다.",
  scoreCheckSummary: "광고비, 예약채널별 예약 건수, 매출, 수수료, 쿠폰, 정산금액 비교",
  metrics: [
    { label: "총 매출", value: "38,121,000원", change: "최근 6개월", tone: "none" },
    { label: "총 예약 건수", value: "645건", change: "분석 기간", tone: "none" },
    { label: "평균 객단가", value: "59,102원", change: "예약 기준", tone: "none" },
    { label: "외부 채널 비중", value: "52.0%", change: "네이버·카카오", tone: "none" },
    { label: "광고비", value: "1,334,235원", change: "장부 지출", tone: "danger" },
    { label: "네이버예약", value: "12,961,140원", change: "219건", tone: "none" },
    { label: "카카오예약", value: "6,861,780원", change: "116건", tone: "none" },
    { label: "플랫폼 수수료", value: "940,063원", change: "확인 필요", tone: "danger" },
  ],
  details: {
    "0. 종합점수": `- 종합점수: 73점 / 100점
- 상태: 확인 필요
- 점수 설명: 입력된 매출, 지출, 손실, 정산 기록을 기준으로 현재 확인이 필요한 정도를 표시한 점수입니다.
- 이번 달 먼저 해볼 실행: 광고비 지출액과 네이버예약, 카카오예약 등의 예약 건수, 매출, 수수료, 쿠폰 할인, 정산금액을 같은 기준으로 나란히 기록하고 비교하기`,
    "2. 데이터로 확인된 내용": `- 6개월 분석 기간 동안 총 매출은 38,121,000원이며 총 예약 건수는 645건, 평균 객단가는 59,102원입니다.
- 채널별 매출과 예약 건수는 매장 POS 18,298,080원(310건), 네이버예약 12,961,140원(219건), 카카오예약 6,861,780원(116건)입니다.
- 외부 채널 비중이 52.0%를 차지합니다.
- 장부상 지출 중 광고비는 1,334,235원이며, 플랫폼 수수료는 940,063원이 지출되었습니다.
- 네이버예약은 수수료 583,251원과 할인 쿠폰 233,300원이 발생했고, 카카오예약은 수수료 356,812원과 할인 쿠폰 96,064원이 확인됩니다.`,
    "3. 핵심 확인 포인트": `확인 포인트 1: 채널별 정산 흐름 및 공제 기준의 불일치 가능성
- 근거: 네이버예약과 카카오예약의 수수료 및 쿠폰 할인 금액이 다르게 기록되어 있으나 정산금액 산정 기준이 나란히 비교되지 않고 있습니다.
- 확인 필요: 예약채널별 예약 건수, 매출, 수수료, 쿠폰, 정산금액을 같은 기준으로 정렬해야 합니다.

확인 포인트 2: 광고비 집행 효과와 채널별 유입 흐름의 비교 기준 모호성
- 근거: 장부상 광고비 1,334,235원이 지출되었으나 예약채널 실적과 나란히 비교할 기준이 부족합니다.
- 확인 필요: 광고비 지출액을 예약채널별 실적 데이터와 같은 선상에 두고 기록해야 합니다.

확인 포인트 3: 시술별 매출과 예약채널별 매출 기여도의 통합 확인 필요성
- 근거: 시술별 매출은 기록되어 있으나 각 시술이 어떤 예약채널을 통해 정산되었는지 연결 흐름이 확인되지 않습니다.
- 확인 필요: 시술별 예약 건수와 결제금액도 정산 흐름과 함께 연동해야 합니다.`,
    "4. 원인 판단 및 가능성 후보": `- 확정 원인: 현재 데이터만으로 특정 예약채널의 정산 관련 판단나 광고 효율 관련 판단를 단정할 수 없습니다.
- 가능성 후보 1: 채널별 정산 흐름 및 공제 기준의 불일치 가능성
  - 데이터 근거: 네이버예약과 카카오예약의 수수료, 쿠폰 할인 금액이 다르게 기록되어 있습니다.
  - 확인할 데이터: 예약 건수, 매출, 수수료, 쿠폰, 정산금액의 공제 순서
- 가능성 후보 2: 광고비 집행 효과와 채널별 유입 흐름의 비교 기준 모호성
  - 데이터 근거: 광고비와 예약채널별 실적이 같은 기준으로 정렬되지 않았습니다.
  - 확인할 데이터: 광고비 지출액과 채널별 예약 건수, 매출, 정산금액
- 가능성 후보 3: 시술별 매출과 예약채널별 매출 기여도의 통합 확인 필요성
  - 데이터 근거: 시술별 매출과 예약채널 연결 흐름이 확인되지 않습니다.
  - 확인할 데이터: 시술별 예약 건수, 결제금액, 채널명
- 아직 단정하면 안 되는 것: 특정 채널 광고비 집중, 채널별 정산 오류, 쿠폰 할인 관련 판단, 시술 품질 관련 판단`,
    "5. 함께 확인할 데이터": `- 채널 기준: 매장 POS, 네이버예약, 카카오예약의 예약 건수, 매출, 수수료, 쿠폰, 정산금액
- 지출 기준: 광고비 지출액, 플랫폼 수수료, 할인 쿠폰 금액
- 시술 기준: 드라이, 클리닉, 펌, 염색, 컷의 예약 건수와 결제금액`,
    "6. AI 추천 1순위 실행": `1순위: 광고비 지출액과 예약채널별 정산 항목을 같은 기준으로 나란히 기록
- 확인 항목: 예약 건수, 매출, 수수료, 쿠폰, 정산금액

2순위: 예약채널별 대표 시술 안내 구성 확인
- 확인 항목: 네이버예약과 카카오예약의 시술 정보 및 가격 안내 상태

3순위: 시술별 예약 건수 및 결제금액과 재료 손실 수량 연동 기록
- 확인 항목: 시술별 판매수량, 재료 손실 수량, 발생 사유`,
    "7. 다음 달까지 볼 1차 확인 지표": `- 예약채널별 예약 건수, 매출, 수수료, 쿠폰 할인금액의 변화 추이
- 광고비 대비 각 예약채널별 정산금액 확인 기준의 일치도
- 실행 기간 동안 입력된 데이터 누락 여부 및 정산 흐름 매칭 비율`,
    "8. 2차 실행 계획 입력 데이터": `- 업종: 미용실
- 프롬프트 그룹: 미용/개인서비스
- 사장님 고민: 광고비와 예약채널 정산을 같이 확인하고 싶다
- 실행 계획 유형: 광고비/정산 고민 해결
- 실행 계획 목표: 광고비와 플랫폼 채널별 정산 지표의 일치화 및 나란히 보기 체계 구축`,
  },
};
const WEEKDAY_LABELS = { 월: "월요일", 화: "화요일", 수: "수요일", 목: "목요일", 금: "금요일", 토: "토요일", 일: "일요일" };

const getWeekNumberFromPeriod = (period) => Number(String(period || "1주차").match(/\d+/)?.[0] || 1);

const toRoutineObjects = (routines = []) => routines.map((item, index) => (
  typeof item === "string"
    ? { id: `ROUTINE-${String(index + 1).padStart(2, "0")}`, content: item }
    : item
));

const normalizeChecklistItem = (taskId, item, index) => {
  if (typeof item === "object" && item !== null) {
    const dayOfWeek = item.dayOfWeek || ["화", "수", "금", "일"][index % 4];
    return {
      id: item.id || `${taskId}-${String(index + 1).padStart(2, "0")}`,
      dayOfWeek,
      label: item.label || WEEKDAY_LABELS[dayOfWeek] || `${dayOfWeek}요일`,
      content: item.content || "확인할 내용을 기록합니다.",
      isCompleted: Boolean(item.isCompleted),
    };
  }

  const dayOfWeek = ["화", "수", "금", "일"][index % 4];
  return {
    id: `${taskId}-${String(index + 1).padStart(2, "0")}`,
    dayOfWeek,
    label: WEEKDAY_LABELS[dayOfWeek] || `${dayOfWeek}요일`,
    content: String(item || "확인할 내용을 기록합니다."),
    isCompleted: false,
  };
};

const buildChecklist = (taskId, completionStates = [], contents = []) => {
  const defaultContents = [
    "현재 화면과 적용 상태를 확인합니다.",
    "이번 주 실행 기준을 정리합니다.",
    "정리한 기준을 실제 채널에 반영합니다.",
    "적용 상태와 관련 지표를 기록합니다.",
  ];

  return ["화", "수", "금", "일"].map((dayOfWeek, index) => ({
    id: `${taskId}-${String(index + 1).padStart(2, "0")}`,
    dayOfWeek,
    label: WEEKDAY_LABELS[dayOfWeek],
    content: contents[index] || defaultContents[index],
    isCompleted: Boolean(completionStates[index]),
  }));
};

const buildPlanTask = ({ id, category, title, description, expected, completion, metric, priority = "높음", period, weekGoal, todayAction, routines, checklist }) => {
  const week = getWeekNumberFromPeriod(period);
  const dailyRoutineObjects = toRoutineObjects(routines || [
    "실행 상태가 유지되는지 확인합니다.",
    "관련 지표를 같은 기준으로 기록합니다.",
    "변경 여부와 확인 내용을 간단히 남깁니다.",
  ]);
  const baseChecklist = checklist || buildChecklist(`TASK-${id}-ITEM`, [false, false, false, false], [
    `${category} 현재 상태를 확인합니다.`,
    `${title}에 필요한 기준을 정리합니다.`,
    `${expected}을 반영하거나 유지 상태를 확인합니다.`,
    "적용 상태와 관련 지표를 기록합니다.",
  ]);
  const checklistItems = baseChecklist.map((item, index) => normalizeChecklistItem(`TASK-${id}-ITEM`, item, index));
  const completedChecklistCount = checklistItems.filter((item) => item.isCompleted).length;
  const status = completedChecklistCount === 0
    ? "진행 전"
    : completedChecklistCount === checklistItems.length
      ? "완료"
      : "진행 중";

  return {
    id,
    planTaskId: id,
    week,
    period,
    category,
    title,
    description,
    priority,
    expected,
    completion,
    completionCriteria: completion,
    metric,
    compareItems: String(metric || "").split("·").map((item) => item.trim()).filter(Boolean),
    weekGoal: weekGoal || `${title}을 이번 주 기준으로 실행하고 기록합니다.`,
    weeklyGoal: weekGoal || `${title}을 이번 주 기준으로 실행하고 기록합니다.`,
    coreAction: description,
    todayAction: todayAction || `${title} 상태와 관련 지표가 기록되고 있는지 확인합니다.`,
    dailyRoutines: dailyRoutineObjects,
    routines: dailyRoutineObjects.map((item) => item.content),
    checklist: checklistItems,
    checklistProgress: { total: checklistItems.length, completed: completedChecklistCount, remaining: checklistItems.length - completedChecklistCount },
    status,
    checkpoint: expected,
    source: "AI 진단",
  };
};

const cafeDiagnosis = {
  ...diagnosisSummary,
  id: "DIA-CAFE-001",
  score: 73,
  grade: "확인 필요",
  status: "확인 필요",
  period: "2026.01.01 ~ 2026.06.30",
  purpose: ["주문 흐름 확인"],
  oneLine: "아침 시간대의 대표 메뉴인 아메리카노와 라떼를 기준으로 포장 및 배달 채널의 추천 메뉴 구성을 보완하는 것부터 먼저 시작할 수 있습니다.",
  mainSummary: "6개월 분석 기간 동안 총 매출은 22,214,000원이며 전 기간 대비 -8.5%입니다. 총 주문 건수는 2,362건, 평균 객단가는 9,404원입니다. 07:00-10:00 시간대 주문 건수가 189건으로 낮아 포장주문·배달앱의 메뉴 조합을 확인할 필요가 있습니다.",
  scoreDescription: "입력된 매출, 지출, 손실, 정산 기록을 기준으로 현재 확인이 필요한 정도를 표시한 점수입니다.",
  scoreCheckSummary: "07:00-10:00 시간대 주문 건수, 포장주문·배달앱 채널, 아메리카노·라떼 판매 흐름 확인",
  metrics: [
    { label: "총 매출", value: "22,214,000원", change: "최근 6개월", tone: "none" },
    { label: "전 기간 대비", value: "-8.5%", change: "매출 증감률", tone: "danger" },
    { label: "총 주문 건수", value: "2,362건", change: "분석 기간", tone: "none" },
    { label: "평균 객단가", value: "9,404원", change: "총 매출 ÷ 주문 건수", tone: "none" },
    { label: "매장 POS 매출", value: "11,551,280원", change: "1,229건", tone: "none" },
    { label: "포장주문 매출", value: "6,664,200원", change: "708건", tone: "none" },
    { label: "배달앱 매출", value: "3,998,520원", change: "425건", tone: "none" },
    { label: "아침 주문 건수", value: "189건", change: "07:00-10:00", tone: "danger" },
  ],
  details: {
    ...diagnosisSummary.details,
    "0. 종합점수": `- 종합점수: 73점 / 100점
- 상태: 확인 필요
- 점수 설명: 입력된 매출, 지출, 손실, 정산 기록을 기준으로 현재 확인이 필요한 정도를 표시한 점수입니다.
- 이번 달 먼저 해볼 실행: 07:00-10:00 시간대에 아메리카노, 라떼와 함께 볼 추천 메뉴 구성을 포장주문·배달앱에 반영`,
    "2. 데이터로 확인된 내용": `- 6개월 분석 기간 동안 총 매출은 22,214,000원이며 전 기간 대비 -8.5%입니다.
- 총 주문 건수는 2,362건, 평균 객단가는 9,404원입니다.
- 매장 POS 매출 비중은 52.0%, 외부 채널 매출 비중은 48.0%입니다.
- 07:00-10:00 시간대 주문 건수는 189건으로 낮으며 아메리카노 95개, 라떼 63개, 바닐라라떼 31개가 판매되었습니다.
- 일요일 주문 건수 259건, 월요일 284건으로 금요일 425건, 토요일 401건보다 낮습니다.`,
    "3. 핵심 확인 포인트": `확인 포인트 1: 외부 채널의 아침 시간대 메뉴 구성
- 근거: 07:00-10:00 시간대 주문 건수는 189건이며 음료 위주 판매가 확인됩니다.
- 확인 필요: 포장주문과 배달앱에서 아침 시간대 추천 메뉴 구성이 반영되어 있는지 확인해야 합니다.

확인 포인트 2: 요일별 주문 건수 편차
- 근거: 일요일 259건, 월요일 284건으로 금요일 425건과 차이가 있습니다.
- 확인 필요: 낮은 요일의 대표 항목 구성을 별도로 점검해야 합니다.

확인 포인트 3: 주요 메뉴 정보 확인 상태
- 근거: 아메리카노 698개, 라떼 530개로 판매 상위 메뉴이나 채널별 설명 상태는 직접 점검되지 않았습니다.
- 확인 필요: 포장주문·배달앱의 메뉴 설명과 사진 상태를 확인해야 합니다.`,
    "4. 원인 판단 및 가능성 후보": `- 확정 원인: 현재 데이터만으로 주문 흐름 감소의 직접 원인은 확정할 수 없습니다.
- 가능성 후보 1: 외부 채널의 아침 시간대 메뉴 구성 정보와 주문 건수 흐름의 연관성
- 가능성 후보 2: 요일별 주문 건수 편차와 대표 항목 구성의 연관성
- 가능성 후보 3: 주요 채널별 아메리카노 및 라떼의 메뉴 정보 확인 상태와 주문 흐름의 연관성
- 아직 단정하면 안 되는 것: 인기 없음, 판매 부진, 노출 부족, 선호도 감소, 안내 문구 미흡에 따른 직접 원인 단정`,
    "5. 함께 확인할 데이터": `- 시간대별 주문 건수: 07:00-10:00, 17:00-20:00
- 채널별 매출 및 주문 건수: 매장 POS, 포장주문, 배달앱
- 메뉴별 판매수량: 아메리카노, 라떼, 바닐라라떼, 샌드위치, 조각케이크`,
    "6. AI 추천 1순위 실행": `1순위: 07:00-10:00 시간대 포장주문·배달앱 추천 메뉴 구성 확인
2순위: 매장 POS와 포장주문 채널의 대표 항목 구성 비교
3순위: 아메리카노 안내 문구 및 메뉴 설명 확인`,
    "7. 다음 달까지 볼 1차 확인 지표": `- 07:00-10:00 시간대 포장주문 및 배달앱의 주문 건수, 매출, 메뉴별 판매수량 변화
- 아메리카노와 라떼의 채널별 주문 건수 흐름
- 추천 메뉴 구성에 포함된 보조 메뉴 판매수량 변화`,
    "8. 2차 실행 계획 입력 데이터": `추천 실행:
07:00~10:00 시간대 추천 메뉴 구성을 포장주문 채널에 먼저 반영합니다.

우선 적용 채널:
포장주문

우선 시간대:
07:00~10:00

우선 메뉴:
아메리카노, 라떼, 함께 볼 추천 메뉴

추적 지표:
- 07:00~10:00 주문건수
- 포장주문 주문건수
- 추천 메뉴 판매수량

단정하면 안 되는 항목:
- 고객 반응 변화
- 가격 관련 판단
- 광고 관련 지표 판단`,
  },
};

const cafePlanTasks = [
  buildPlanTask({
    id:"TASK-CAFE-W1", period:"1주차", category:"포장주문", title:"포장주문 채널 아침 시간대 추천 구성 적용",
    description:"07:00-10:00 아메리카노, 라떼와 함께 보일 메뉴 구성을 포장주문 채널에 세팅합니다.", expected:"포장주문 채널 추천 메뉴 등록",
    completion:"포장주문 채널에 추천 메뉴 구성이 반영되고, 적용 날짜가 기록되면 완료입니다.", metric:"07:00-10:00 포장주문 주문 건수 · 메뉴별 판매수량",
    checklist: buildChecklist("TASK-CAFE-W1", [true, true, false, false], [
      "현재 포장주문 메뉴 화면을 확인합니다.",
      "아메리카노·라떼와 함께 볼 메뉴 1~2개를 정합니다.",
      "포장주문 화면에 추천 메뉴 구성을 반영합니다.",
      "적용 상태와 주문 흐름을 기록합니다.",
    ]),
  }),
  buildPlanTask({
    id:"TASK-CAFE-W2", period:"2주차", category:"배달앱", title:"배달앱 채널로 추천 구성 확장",
    description:"포장주문에 적용한 추천 메뉴 구성을 배달앱 주문 페이지에도 동일하게 세팅합니다.", expected:"배달앱 채널 추천 메뉴 등록",
    completion:"두 채널의 추천 메뉴 구성이 일치하고 적용 날짜가 기록되면 완료입니다.", metric:"배달앱 주문 건수 · 아메리카노/라떼 판매수량",
    checklist: buildChecklist("TASK-CAFE-W2", [true, false, false, false], [
      "배달앱 메뉴 화면에서 추천 구성이 필요한 위치를 확인합니다.",
      "포장주문과 동일한 추천 메뉴 기준을 정리합니다.",
      "배달앱 메뉴 설명과 추천 구성을 반영합니다.",
      "적용 채널과 변경 여부를 기록합니다.",
    ]),
  }),
  buildPlanTask({
    id:"TASK-CAFE-W3", period:"3주차", category:"유지", title:"적용 화면의 유지 및 관리",
    description:"1~2주차에 세팅한 추천 메뉴 조합 구성을 바꾸지 않고 유지합니다.", expected:"설정된 메뉴 구성의 유지 상태",
    completion:"4주차까지 설정이 그대로 지속되고 변경 이력이 기록되면 완료입니다.", metric:"설정 변경 여부 · 실행 유지일",
    checklist: buildChecklist("TASK-CAFE-W3", [false, false, false, false], [
      "포장주문 추천 구성이 유지되고 있는지 확인합니다.",
      "배달앱 추천 구성이 유지되고 있는지 확인합니다.",
      "아침 시간대 주문건수와 추천 메뉴 판매수량을 기록합니다.",
      "변경 없이 유지한 항목과 확인 내용을 남깁니다.",
    ]),
  }),
  buildPlanTask({
    id:"TASK-CAFE-W4", period:"4주차", category:"확정", title:"반영 항목 확정 및 실행 완료 체크",
    description:"4주 동안 실제로 바꾸어 반영했던 추천 구성 항목을 체크하고 완료 처리합니다.", expected:"최종 확정된 4주 실행 이력",
    completion:"실행 항목별 체크와 적용 이력 기록이 끝나면 완료입니다.", metric:"완료 체크 · 추천 구성 반영 이력",
    checklist: buildChecklist("TASK-CAFE-W4", [false, false, false, false], [
      "4주 동안 반영한 추천 메뉴 구성을 목록으로 정리합니다.",
      "포장주문과 배달앱 적용 상태를 다시 확인합니다.",
      "관련 지표를 같은 기준으로 모읍니다.",
      "실행 완료 여부와 판단 보류 항목을 기록합니다.",
    ]),
  }),
];

const bakeryPlanTasks = [
  buildPlanTask({ id:"TASK-BAKERY-W1", period:"1주차", category:"추천 구성", title:"포장주문 채널에서 식빵 옆 소금빵 함께 보이기", description:"식빵 메뉴를 확인할 때 소금빵이 함께 보이도록 포장주문 메뉴 구성을 변경합니다.", expected:"변경된 포장주문 메뉴 화면", completion:"지정 채널 구성 완료 및 유지", metric:"식빵·소금빵 판매수량 분포", checklist: buildChecklist("TASK-BAKERY-W1", [true, true, false, false], ["포장주문 식빵 메뉴 화면을 확인합니다.", "식빵 옆에 함께 보일 소금빵·크루아상을 정합니다.", "포장주문 화면에 함께 보기 구성을 반영합니다.", "판매수량 분포와 적용 상태를 기록합니다."]) }),
  buildPlanTask({ id:"TASK-BAKERY-W2", period:"2주차", category:"채널 확대", title:"매장 POS와 온라인주문으로 구성 확대", description:"매장 안내 및 온라인주문 채널에도 소금빵과 크루아상이 함께 보이도록 구성합니다.", expected:"변경된 매장 및 채널별 메뉴판", completion:"적용 채널 확대 완료 및 유지", metric:"채널별 메뉴 판매수량", checklist: buildChecklist("TASK-BAKERY-W2", [true, false, false, false], ["매장 POS 메뉴 노출 위치를 확인합니다.", "온라인주문 메뉴 설명 기준을 정리합니다.", "소금빵·크루아상 노출 구성을 반영합니다.", "채널별 판매수량을 같은 기준으로 기록합니다."]) }),
  buildPlanTask({ id:"TASK-BAKERY-W3", period:"3주차", category:"유지", title:"변경된 구성 상태 유지", description:"새로운 분석이나 변경 없이 1~2주차에 바꾼 구성을 그대로 유지합니다.", expected:"유지 중인 메뉴 구성 상태", completion:"3주차 종료 시까지 구성 변동이 없으면 완료입니다.", metric:"구성 변경 여부", checklist: buildChecklist("TASK-BAKERY-W3", [false, false, false, false], ["포장주문 구성 유지 상태를 확인합니다.", "온라인주문 구성 유지 상태를 확인합니다.", "식빵·소금빵·크루아상 판매수량을 기록합니다.", "구성 변경 여부와 확인 내용을 남깁니다."]) }),
  buildPlanTask({ id:"TASK-BAKERY-W4", period:"4주차", category:"확정", title:"실행 이력 및 체크 항목 확정", description:"4주 동안 실제 반영한 항목을 체크하고 실행 기록을 마무리합니다.", expected:"최종 확정된 실행 이력 데이터", completion:"시스템 비교용 실행 체크가 완료되면 완료입니다.", metric:"식빵·소금빵·크루아상 판매수량 비교", checklist: buildChecklist("TASK-BAKERY-W4", [false, false, false, false], ["4주 동안 반영한 메뉴 구성을 정리합니다.", "각 채널의 적용 상태를 다시 확인합니다.", "비교에 사용할 판매수량 지표를 모읍니다.", "완료 여부와 판단 보류 항목을 기록합니다."]) }),
];

const flowerPlanTasks = [
  buildPlanTask({ id:"TASK-FLOWER-W1", period:"1주차", category:"기록 방식", title:"화분A 손실 기록 방식 일원화", description:"화분A 폐기 발생 시 사유 구분과 처리 상태를 같은 기준으로 입력합니다.", expected:"통일된 화분A 손실 기록 양식", completion:"화분A의 미확인 사유 항목 입력이 완료되면 완료입니다.", metric:"화분A 사유 기록 완료율", checklist: buildChecklist("TASK-FLOWER-W1", [true, true, true, true], ["화분A 손실 기록 항목을 확인합니다.", "사유 구분과 처리 상태 기준을 정합니다.", "동일 양식으로 손실 기록을 입력합니다.", "입력 누락 여부와 확인 내용을 기록합니다."]) }),
  buildPlanTask({ id:"TASK-FLOWER-W2", period:"2주차", category:"기록 확장", title:"센터피스까지 동일 양식 적용", description:"센터피스 폐기 및 손실 데이터도 화분A와 동일 양식으로 기록합니다.", expected:"화분A 및 센터피스 통합 기록부", completion:"두 상품의 처리 상태 체크 기준이 일치하면 완료입니다.", metric:"처리 상태 일치율", checklist: buildChecklist("TASK-FLOWER-W2", [true, true, true, false], ["센터피스 손실 기록 항목을 확인합니다.", "화분A와 같은 사유 기준으로 맞춥니다.", "센터피스 손실 데이터를 동일 양식으로 입력합니다.", "처리 상태 일치 여부를 기록합니다."]) }),
  buildPlanTask({ id:"TASK-FLOWER-W3", period:"3주차", category:"유지", title:"동일 기준 기록 유지", description:"새로운 분석 없이 1~2주차에 맞춘 기록 기준을 유지하며 입력합니다.", expected:"3주차 손실 누적 데이터", completion:"누적 데이터의 사유 미확인 발생을 차단하면 완료입니다.", metric:"미확인 사유 건수", checklist: buildChecklist("TASK-FLOWER-W3", [true, false, false, false], ["화분A 기록 기준이 유지되는지 확인합니다.", "센터피스 기록 기준이 유지되는지 확인합니다.", "미확인 사유 건수를 기록합니다.", "누락 항목과 확인 필요 내용을 남깁니다."]) }),
  buildPlanTask({ id:"TASK-FLOWER-W4", period:"4주차", category:"확정", title:"실행 이력 최종 확정", description:"4주 동안 실제 반영하고 누적한 장부 기록 데이터를 최종 체크합니다.", expected:"시스템 비교용 실행 이력 데이터", completion:"변경 항목 체크 및 이력 확정이 완료되면 완료입니다.", metric:"판매수량 · 입고수량 · 폐기수량 · 손실수량", checklist: buildChecklist("TASK-FLOWER-W4", [false, false, false, false], ["4주 기록 기준 적용 항목을 정리합니다.", "누적 손실 기록의 누락 여부를 확인합니다.", "비교에 사용할 수량 지표를 모읍니다.", "완료 여부와 판단 보류 항목을 기록합니다."]) }),
];

const salonPlanTasks = [
  buildPlanTask({ id:"TASK-SALON-W1", period:"1주차", category:"네이버예약", title:"네이버예약 정산 흐름 기록 시작", description:"네이버예약의 예약 건수, 매출, 수수료, 쿠폰, 정산금액과 광고비 지출액을 같은 기준으로 기록합니다.", expected:"네이버예약 정산 흐름 기록 양식", completion:"네이버예약 관련 정산 항목이 나란히 입력되면 완료입니다.", metric:"예약 건수 · 매출 · 수수료 · 쿠폰 · 정산금액", checklist: buildChecklist("TASK-SALON-W1", [true, true, true, true], ["네이버예약 정산 항목을 확인합니다.", "예약 건수·매출·수수료 기준을 정리합니다.", "쿠폰과 정산금액을 같은 양식으로 입력합니다.", "광고비 지출액과 비교 기준을 기록합니다."]) }),
  buildPlanTask({ id:"TASK-SALON-W2", period:"2주차", category:"카카오예약", title:"카카오예약 정산 항목까지 기록 확대", description:"카카오예약의 매출, 수수료, 쿠폰, 정산내역을 1주차와 동일한 기준으로 정렬합니다.", expected:"외부 예약채널 통합 정산 흐름 양식", completion:"카카오예약 관련 정산 항목까지 나란히 입력되면 완료입니다.", metric:"네이버예약·카카오예약 정산 비교", checklist: buildChecklist("TASK-SALON-W2", [true, true, true, true], ["카카오예약 정산 항목을 확인합니다.", "네이버예약과 같은 기준으로 항목을 맞춥니다.", "카카오예약 수수료·쿠폰·정산금액을 입력합니다.", "두 채널의 정산 차이를 기록합니다."]) }),
  buildPlanTask({ id:"TASK-SALON-W3", period:"3주차", category:"유지", title:"정산 기록 기준 유지", description:"새로운 분석 없이 1~2주차에 맞춘 기록 양식과 상태를 유지합니다.", expected:"3주차 정산 기록 데이터", completion:"일주일 동안 누락 없이 동일 기준으로 기록되면 완료입니다.", metric:"정산 항목 누락 여부", checklist: buildChecklist("TASK-SALON-W3", [true, true, true, true], ["네이버예약 기록 기준을 유지합니다.", "카카오예약 기록 기준을 유지합니다.", "정산 항목 누락 여부를 확인합니다.", "변경 여부와 확인 내용을 남깁니다."]) }),
  buildPlanTask({ id:"TASK-SALON-W4", period:"4주차", category:"확정", title:"실행 이력의 확정", description:"4주 동안 시스템에 기록한 정산 흐름 항목을 최종 체크합니다.", expected:"확정된 4주간의 정산 실행 이력", completion:"시스템 비교를 위한 실행 데이터 입력 및 체크가 완료되면 완료입니다.", metric:"광고비 대비 채널별 정산 흐름", checklist: buildChecklist("TASK-SALON-W4", [true, true, true, true], ["4주 동안 기록한 정산 항목을 정리합니다.", "네이버예약과 카카오예약 비교 기준을 확인합니다.", "광고비와 정산 흐름 지표를 모읍니다.", "실행 완료 여부와 판단 보류 항목을 기록합니다."]) }),
];

const planConfigsByBusiness = {
  "BIZ-001": {
    planId: "PLAN-CAFE-001",
    planTitle: "아침 시간대 추천 메뉴 구성 실행 계획",
    planType: "STAGE2_PLAN",
    industry: "카페",
    format: "4주 실행 체크리스트형",
    periodStart: "2026-07-01",
    periodEnd: "2026-07-28",
    startDate: "2026-07-01",
    endDate: "2026-07-28",
    closedDays: ["월"],
    direction: "시간대 + 메뉴 조합 추천 구성 실행 실험",
    mainGoal: "07:00~10:00 시간대 포장주문 흐름을 확인하기 위해 추천 메뉴 구성을 적용합니다.",
    postPlanTracking: {
      trackingPurpose: "실행 후 1~3개월 동안 관련 지표가 유지되는지 확인합니다.",
      trackingMetrics: ["07:00~10:00 주문건수", "포장주문 주문건수", "추천 메뉴 판매수량", "객단가"],
    },
  },
  "BIZ-002": { planId: "PLAN-BAKERY-001", planTitle: "식빵 옆 추천 메뉴 구성 실행 계획", planType: "STAGE2_PLAN", industry: "베이커리", format: "4주 실행 체크리스트형", periodStart: "2026-07-01", periodEnd: "2026-07-28", startDate: "2026-07-01", endDate: "2026-07-28", closedDays: ["화"], direction: "특정 항목 쏠림 고민 대응", mainGoal: "식빵을 더 밀기보다 소금빵·크루아상이 함께 보이는 구성을 확인합니다." },
  "BIZ-003": { planId: "PLAN-FLOWER-001", planTitle: "화분A·센터피스 손실 기록 실행 계획", planType: "STAGE2_PLAN", industry: "꽃집", format: "4주 실행 체크리스트형", periodStart: "2026-07-01", periodEnd: "2026-07-28", startDate: "2026-07-01", endDate: "2026-07-28", closedDays: ["월"], direction: "폐기/손실 기록 기준 통일", mainGoal: "손실 사유와 처리 상태를 같은 기준으로 기록해 비교 가능한 데이터를 만듭니다." },
  "BIZ-004": { planId: "PLAN-SALON-001", planTitle: "예약채널 정산 흐름 실행 계획", planType: "STAGE2_PLAN", industry: "미용실", format: "4주 실행 체크리스트형", periodStart: "2026-07-01", periodEnd: "2026-07-28", startDate: "2026-07-01", endDate: "2026-07-28", closedDays: ["일"], direction: "광고비/정산 흐름 확인", mainGoal: "광고비와 예약채널 정산 항목을 같은 기준으로 기록합니다." },
};

const planOverviewByBusiness = {
  "BIZ-001": { title: "아침 시간대 주문 흐름 확인 실행 계획", goal: "포장주문·배달앱의 아침 추천 메뉴 구성을 4주 동안 반영하고 비교합니다." },
  "BIZ-002": { title: "식빵 쏠림 완화 실행 계획", goal: "식빵을 더 밀지 않고 소금빵·크루아상이 함께 보이도록 구성해 메뉴 판매 분포를 확인합니다." },
  "BIZ-003": { title: "화분A·센터피스 손실 기록 실행 계획", goal: "폐기·손실 사유와 처리 상태를 같은 기준으로 입력해 비교 가능한 데이터를 만듭니다." },
  "BIZ-004": { title: "예약채널 정산 흐름 정리 실행 계획", goal: "광고비와 네이버예약·카카오예약 정산 항목을 나란히 기록하고 차이를 확인합니다." },
};

const dashboardTasksFrom = (tasks) => tasks.map((task) => ({
  id: task.id,
  title: task.title,
  priority: task.priority,
  source: "AI 진단",
  period: task.period,
  checkpoint: task.expected,
  checklist: task.checklist,
  checklistProgress: task.checklistProgress,
  status: task.status,
}));

const planResultByBusiness = {
  "BIZ-001": {
    title: "카페 성과 추적",
    trackingSummary: { planMonth: "3월", trackingStartMonth: "4월", trackingEndMonth: "6월", status: "일부 유지", title: "아침 시간대 추천 메뉴 구성", description: "3월 실행 계획의 관련 지표를 6월까지 확인 중입니다." },
    trackingStatus: "일부 유지",
    trackingOverview: { appliedPlanCount: 3, trackingMetricCount: 7, maintainedFlowCount: 2, needCheckCount: 1 },
    status: "일부 유지",
    summary: "3월에 적용한 아침 시간대 추천 메뉴 구성을 기준으로 4월~6월 관련 지표를 확인합니다. 여러 실행이 함께 진행되었기 때문에 단독 효과로 단정하지 않습니다.",
    period: "2026.03.01 ~ 2026.03.28",
    baselinePeriod: "2026.01.01 ~ 2026.02.29",
    metrics: [
      { label: "07:00~10:00 주문 건수", before: "189건", after: "198건", change: "일부 유지", tone: "neutral", note: "4월에 늘어난 뒤 5~6월에도 진단 당시보다 높은 흐름이 유지되었습니다." },
      { label: "포장주문 주문 건수", before: "708건", after: "742건", change: "+34건", tone: "good", note: "포장주문 채널의 주문 흐름이 소폭 높게 유지됩니다." },
      { label: "추천 메뉴 판매수량", before: "95개", after: "104개", change: "+9개", tone: "good", note: "아메리카노·라떼와 함께 볼 추천 메뉴 판매수량이 일부 유지됩니다." },
      { label: "평균 객단가", before: "9,404원", after: "9,480원", change: "+76원", tone: "neutral", note: "객단가 변화는 작아 가격 또는 고객 반응 변화로 단정하지 않습니다." },
    ],
    checks: [
      { title: "추천 메뉴 구성", before: "아침 시간대 포장주문 추천 메뉴 구성이 분리되어 있지 않았습니다.", after: "포장주문 채널에 아메리카노·라떼와 함께 볼 메뉴를 묶어 보여주었습니다.", result: "적용 완료" },
      { title: "채널별 비교", before: "포장주문과 배달앱 지표를 함께 보기 어려웠습니다.", after: "포장주문 주문 건수와 추천 메뉴 판매수량을 월별로 함께 확인합니다.", result: "확인 기준 개선" },
      { title: "효과 판단", before: "추천 구성 적용 전 비교 기준이 부족했습니다.", after: "3개월 추적 지표를 확보했지만 단독 효과 판단은 보류합니다.", result: "판단 보류" },
    ],
    primaryTrackingLabel: "07:00~10:00 주문 건수",
    primaryTrackingUnit: "건",
    secondaryTrackingLabel: "추천 메뉴 판매수량",
    secondaryTrackingUnit: "개",
    trackingMonths: [
      { month: "3월", morningOrders: 189, recommendedMenuSales: 95, takeoutOrders: 708, ticket: 9404 },
      { month: "4월", morningOrders: 214, recommendedMenuSales: 118, takeoutOrders: 756, ticket: 9680 },
      { month: "5월", morningOrders: 207, recommendedMenuSales: 110, takeoutOrders: 749, ticket: 9550 },
      { month: "6월", morningOrders: 198, recommendedMenuSales: 104, takeoutOrders: 742, ticket: 9480 },
    ],
    relatedTrackingPlans: [
      { month: "3월", planTitle: "아침 추천 메뉴 구성", sourceAnalysis: "주문 흐름 감소", metricName: "07~10시 주문건수", before: "189건", after: "214건", current: "198건", unit: "건", chartData: [{ month: "3월", value: 189 }, { month: "4월", value: 214 }, { month: "5월", value: 207 }, { month: "6월", value: 198 }], status: "일부 유지", interpretation: "관련 지표는 일부 유지 흐름이 있으나 단독 효과로 단정하지 않습니다." },
      { month: "4월", planTitle: "배달앱 메뉴 설명 정리", sourceAnalysis: "배달 주문 흐름 확인", metricName: "배달앱 주문건수", before: "425건", after: "448건", current: "441건", unit: "건", chartData: [{ month: "3월", value: 425 }, { month: "4월", value: 448 }, { month: "5월", value: 446 }, { month: "6월", value: 441 }], status: "일부 유지", interpretation: "주문 흐름은 유지 가능성이 보이나 메뉴 설명 정리의 직접 효과로 보지 않습니다." },
      { month: "5월", planTitle: "폐기 기록 기준 정리", sourceAnalysis: "폐기수량 확인", metricName: "사유 미확인 폐기건수", before: "18건", after: "9건", current: "7건", unit: "건", chartData: [{ month: "3월", value: 18 }, { month: "4월", value: 13 }, { month: "5월", value: 9 }, { month: "6월", value: 7 }], status: "유지 흐름", interpretation: "기록 기준이 유지되는 흐름이 확인되지만 실제 폐기 감소의 원인은 추가 확인이 필요합니다." },
    ],
    timeline: [
      { month: "3월", title: "아침 추천 메뉴 구성", note: "4주 실행 완료" },
      { month: "4월", title: "배달앱 메뉴 설명 정리", note: "관련 화면 유지" },
      { month: "5월", title: "폐기 기록 기준 정리", note: "손실 항목 점검" },
    ],
    nextActions: ["아침 시간대 주문 건수와 추천 메뉴 판매수량을 다음 달에도 같은 기준으로 확인합니다.", "포장주문과 배달앱을 분리해 기록하고 단독 효과 판단은 보류합니다."],
    trackingInterpretation: "관련 지표가 실행 이후에도 일부 유지되는 흐름이 확인됩니다. 다만 여러 실행 계획이 함께 진행되었기 때문에 특정 계획의 단독 효과로 단정하지 않습니다.",
  },
  "BIZ-002": {
    title: "베이커리 성과 추적",
    trackingSummary: { planMonth: "3월", trackingStartMonth: "4월", trackingEndMonth: "6월", status: "일부 유지", title: "식빵 옆 추천 메뉴 구성", description: "3월 실행 계획의 관련 지표를 6월까지 확인 중입니다." },
    trackingStatus: "일부 유지",
    trackingOverview: { appliedPlanCount: 3, trackingMetricCount: 7, maintainedFlowCount: 2, needCheckCount: 1 },
    status: "일부 유지",
    summary: "식빵을 더 미는 방향이 아니라 소금빵·크루아상이 함께 보이도록 구성한 뒤 메뉴별 판매수량 분포를 확인합니다.",
    period: "2026.03.01 ~ 2026.03.28",
    baselinePeriod: "2026.01.01 ~ 2026.02.29",
    metrics: [
      { label: "식빵 판매 비중", before: "48%", after: "43%", change: "-5%p", tone: "neutral", note: "식빵 쏠림이 일부 낮아졌지만 원인을 단정하지 않습니다." },
      { label: "소금빵 판매수량", before: "527개", after: "566개", change: "+39개", tone: "good", note: "함께 보기 구성 후 비교 메뉴 판매수량이 일부 늘었습니다." },
      { label: "크루아상 판매수량", before: "471개", after: "493개", change: "+22개", tone: "good", note: "보조 메뉴 흐름을 계속 확인합니다." },
      { label: "포장주문 주문 건수", before: "647건", after: "668건", change: "+21건", tone: "neutral", note: "채널 주문 건수 변화는 구성 영향으로 단정하지 않습니다." },
    ],
    checks: [
      { title: "함께 보기 구성", before: "식빵 단독 확인 흐름이 강했습니다.", after: "소금빵·크루아상이 함께 보이도록 메뉴 구성을 바꿨습니다.", result: "적용 완료" },
      { title: "채널 확대", before: "포장주문 중심으로만 확인했습니다.", after: "매장 POS와 온라인주문에도 같은 기준을 적용했습니다.", result: "확인 기준 개선" },
    ],
    primaryTrackingLabel: "아침 시간대 메뉴 판매수량",
    primaryTrackingUnit: "개",
    secondaryTrackingLabel: "소금빵·크루아상 판매수량",
    secondaryTrackingUnit: "개",
    trackingMonths: [
      { month: "3월", morningOrders: 132, recommendedMenuSales: 88, takeoutOrders: 647, ticket: 8930 },
      { month: "4월", morningOrders: 148, recommendedMenuSales: 103, takeoutOrders: 671, ticket: 9020 },
      { month: "5월", morningOrders: 143, recommendedMenuSales: 98, takeoutOrders: 662, ticket: 8970 },
      { month: "6월", morningOrders: 140, recommendedMenuSales: 96, takeoutOrders: 668, ticket: 8990 },
    ],
    relatedTrackingPlans: [
      { month: "3월", planTitle: "식빵 옆 추천 메뉴 구성", sourceAnalysis: "1차 AI 진단: 식빵 판매 쏠림 확인", appliedAction: "포장주문 식빵 메뉴 옆에 소금빵·크루아상 함께 보기 구성", metricName: "소금빵·크루아상 판매수량", before: "998개", after: "1,069개", current: "1,059개", unit: "개", chartData: [{ month: "3월", value: 998 }, { month: "4월", value: 1069 }, { month: "5월", value: 1051 }, { month: "6월", value: 1059 }], status: "일부 유지", interpretation: "판매 분포 변화가 보이나 단독 효과로 단정하지 않습니다." },
      { month: "4월", planTitle: "온라인주문 메뉴 설명 정리", sourceAnalysis: "채널별 메뉴 안내 상태 확인", appliedAction: "온라인주문 메뉴 설명 기준 정리", metricName: "온라인주문 주문건수", before: "359건", after: "372건", current: "369건", unit: "건", chartData: [{ month: "3월", value: 359 }, { month: "4월", value: 372 }, { month: "5월", value: 366 }, { month: "6월", value: 369 }], status: "확인 필요", interpretation: "안내 상태가 개선되었고 주문 변화는 추가 확인이 필요합니다." },
      { month: "5월", planTitle: "매장 POS 추천 배열 점검", sourceAnalysis: "매장 POS 판매 흐름 확인", appliedAction: "POS 메뉴 화면에서 식빵 주변 보조 메뉴 배열 확인", metricName: "매장 POS 주문건수", before: "1,390건", after: "1,412건", current: "1,405건", unit: "건", chartData: [{ month: "3월", value: 1390 }, { month: "4월", value: 1412 }, { month: "5월", value: 1408 }, { month: "6월", value: 1405 }], status: "일부 유지", interpretation: "관련 지표가 유지되지만 계절·요일 영향은 분리되지 않았습니다." },
    ],
    timeline: [
      { month: "3월", title: "식빵 옆 추천 메뉴 구성", note: "4주 실행 완료" },
      { month: "4월", title: "온라인주문 메뉴 설명 정리", note: "채널 안내 기준 개선" },
      { month: "5월", title: "매장 POS 추천 배열 점검", note: "메뉴 판매 분포 확인" },
    ],
    nextActions: ["식빵·소금빵·크루아상 판매수량 분포를 월 단위로 유지 확인합니다.", "특정 메뉴 인기 판단이나 생산량 조정은 추가 데이터가 쌓인 뒤 검토합니다."],
    trackingInterpretation: "관련 지표가 실행 이후에도 일부 유지되는 흐름이 확인됩니다. 다만 여러 실행 계획이 함께 진행되었기 때문에 특정 계획의 단독 효과로 단정하지 않습니다.",
  },
  "BIZ-003": {
    title: "꽃집 성과 추적",
    trackingSummary: { planMonth: "3월", trackingStartMonth: "4월", trackingEndMonth: "6월", status: "일부 유지", title: "화분A·센터피스 손실 기록 기준", description: "관련 지표를 6월까지 확인 중입니다." },
    trackingStatus: "일부 유지",
    trackingOverview: { appliedPlanCount: 3, trackingMetricCount: 7, maintainedFlowCount: 2, needCheckCount: 1 },
    status: "진행 중",
    summary: "화분A와 센터피스의 손실 기록 기준을 맞추는 중입니다. 4주 실행이 완료되기 전까지는 결과를 단정하지 않습니다.",
    period: "2026.07.01 ~ 2026.07.28",
    baselinePeriod: "2026.01.01 ~ 2026.06.30",
    metrics: [
      { label: "사유 미확인 건수", before: "56건", after: "21건", change: "-35건", tone: "good", note: "실행 중간 기준으로 미확인 항목이 줄고 있습니다." },
      { label: "처리 상태 일치율", before: "62%", after: "81%", change: "+19%p", tone: "good", note: "화분A와 센터피스의 처리 상태 기준이 점차 맞춰지고 있습니다." },
      { label: "계획 완료율", before: "계획 전", after: "50%", change: "진행 중", tone: "neutral", note: "4주 실행이 아직 끝나지 않아 효과 판단은 보류합니다." },
    ],
    checks: [
      { title: "화분A 사유 기록", before: "폐기 사유가 미확인으로 남아 있었습니다.", after: "사유 구분 입력을 시작했습니다.", result: "확인 기준 개선" },
      { title: "센터피스 처리 상태", before: "확인 중과 기록 완료가 섞여 있었습니다.", after: "동일 양식으로 기록 중입니다.", result: "진행 중" },
    ],
    primaryTrackingLabel: "사유 미확인 건수",
    primaryTrackingUnit: "건",
    secondaryTrackingLabel: "처리 상태 일치율",
    secondaryTrackingUnit: "%",
    trackingMonths: [
      { month: "3월", morningOrders: 56, recommendedMenuSales: 62, ticket: 29300 },
      { month: "4월", morningOrders: 39, recommendedMenuSales: 70, ticket: 30100 },
      { month: "5월", morningOrders: 28, recommendedMenuSales: 78, ticket: 29800 },
      { month: "6월", morningOrders: 21, recommendedMenuSales: 81, ticket: 30200 },
    ],
    relatedTrackingPlans: [
      { month: "3월", planTitle: "화분A 손실 기록 방식 통일", sourceAnalysis: "1차 AI 진단: 사유 미확인 손실 확인", appliedAction: "화분A 폐기 사유와 처리 상태 기준 통일", metricName: "사유 미확인 손실건수", before: "56건", after: "28건", current: "21건", unit: "건", chartData: [{ month: "3월", value: 56 }, { month: "4월", value: 39 }, { month: "5월", value: 28 }, { month: "6월", value: 21 }], status: "유지 흐름", interpretation: "기록 기준 개선은 보이나 손실 감소 원인으로 단정하지 않습니다." },
      { month: "4월", planTitle: "센터피스 동일 양식 적용", sourceAnalysis: "손실 상품 비교 분석", appliedAction: "센터피스에도 화분A와 동일한 기록 양식 적용", metricName: "양식 적용률", before: "54%", after: "72%", current: "79%", unit: "%", chartData: [{ month: "3월", value: 54 }, { month: "4월", value: 68 }, { month: "5월", value: 72 }, { month: "6월", value: 79 }], status: "확인 필요", interpretation: "누락은 줄었지만 판매수량 변화와의 관계는 추가 확인이 필요합니다." },
      { month: "5월", planTitle: "손실 지표 월별 비교", sourceAnalysis: "판매수량·입고수량·폐기수량 대조", appliedAction: "판매/입고/폐기/손실 수량을 월별 표로 정리", metricName: "비교 가능 상품수", before: "2개", after: "4개", current: "5개", unit: "개", chartData: [{ month: "3월", value: 2 }, { month: "4월", value: 3 }, { month: "5월", value: 4 }, { month: "6월", value: 5 }], status: "일부 유지", interpretation: "비교 가능성이 높아졌고 단정은 보류합니다." },
    ],
    timeline: [
      { month: "3월", title: "화분A 손실 기록 방식 통일", note: "사유 기준 정리" },
      { month: "4월", title: "센터피스 동일 양식 적용", note: "처리 상태 기준 확장" },
      { month: "5월", title: "손실 지표 월별 비교", note: "판매·입고·폐기수량 대조" },
    ],
    nextActions: ["4주차까지 기록 기준을 유지합니다.", "실행 완료 후 판매수량 대비 폐기·손실수량을 다시 비교합니다."],
    trackingInterpretation: "관련 지표가 실행 이후에도 일부 유지되는 흐름이 확인됩니다. 다만 여러 실행 계획이 함께 진행되었기 때문에 특정 계획의 단독 효과로 단정하지 않습니다.",
  },
  "BIZ-004": {
    title: "미용실 성과 추적",
    trackingSummary: { planMonth: "3월", trackingStartMonth: "4월", trackingEndMonth: "6월", status: "일부 유지", title: "예약채널 정산 흐름 정리", description: "관련 지표를 6월까지 확인 중입니다." },
    status: "일부 개선",
    summary: "광고비와 예약채널 정산 항목을 나란히 기록하면서 채널별 정산 흐름을 더 명확하게 확인할 수 있게 되었습니다. 다만 광고비 효과 자체를 단정하려면 추가 관찰이 필요합니다.",
    period: "2026.07.01 ~ 2026.07.28",
    baselinePeriod: "2026.01.01 ~ 2026.06.30",
    metrics: [
      { label: "정산 항목 누락", before: "확인 불가", after: "2건", change: "기록 시작", tone: "good", note: "예약채널별 누락 항목을 따로 표시했습니다." },
      { label: "네이버예약 정산 확인률", before: "63%", after: "94%", change: "+31%p", tone: "good", note: "예약 건수, 수수료, 쿠폰, 정산금액을 같은 기준으로 기록했습니다." },
      { label: "카카오예약 정산 확인률", before: "58%", after: "90%", change: "+32%p", tone: "good", note: "카카오예약도 동일 양식으로 정렬했습니다." },
      { label: "광고비 비교 기준", before: "분리 확인", after: "채널별 비교", change: "기준 개선", tone: "good", note: "광고비와 외부 예약채널 데이터를 나란히 볼 수 있게 되었습니다." },
    ],
    checks: [
      { title: "채널별 정산 흐름", before: "수수료, 쿠폰, 정산금액이 흩어져 있었습니다.", after: "네이버예약과 카카오예약을 같은 항목으로 비교했습니다.", result: "확인 기준 개선" },
      { title: "광고비 연결", before: "광고비 지출과 예약채널 성과가 따로 보였습니다.", after: "광고비와 채널별 정산 흐름을 함께 기록했습니다.", result: "일부 개선" },
      { title: "효과 판단", before: "기준 없음", after: "광고비 영향은 아직 단정하지 않고 추가 관찰로 남겼습니다.", result: "단정 보류" },
    ],
    nextActions: ["다음 진단에서도 광고비와 정산 항목을 같은 기준으로 유지합니다.", "예약채널별 수수료와 쿠폰 할인 금액을 월 단위로 비교합니다.", "광고비 증감 제안은 추가 데이터가 쌓인 뒤 판단합니다."],
    trackingStatus: "일부 유지",
    primaryTrackingLabel: "예약 건수",
    primaryTrackingUnit: "건",
    secondaryTrackingLabel: "정산 확인률",
    secondaryTrackingUnit: "%",
    trackingMonths: [
      { month: "3월", morningOrders: 645, recommendedMenuSales: 63, ticket: 59102 },
      { month: "4월", morningOrders: 662, recommendedMenuSales: 78, ticket: 60200 },
      { month: "5월", morningOrders: 656, recommendedMenuSales: 86, ticket: 59800 },
      { month: "6월", morningOrders: 668, recommendedMenuSales: 92, ticket: 60400 },
    ],
    relatedTrackingPlans: [
      { month: "3월", planTitle: "네이버예약 정산 흐름 기록", sourceAnalysis: "1차 AI 진단: 광고비와 예약채널 정산 기준 확인", appliedAction: "예약 건수·매출·수수료·쿠폰·정산금액을 같은 양식으로 기록", metricName: "네이버예약 정산 확인률", before: "63%", after: "88%", current: "94%", unit: "%", chartData: [{ month: "3월", value: 63 }, { month: "4월", value: 78 }, { month: "5월", value: 88 }, { month: "6월", value: 94 }], status: "유지 흐름", interpretation: "정산 기준은 개선되었지만 광고 효과는 단정하지 않습니다." },
      { month: "4월", planTitle: "카카오예약 정산 항목 확대", sourceAnalysis: "예약채널별 정산 흐름 비교", appliedAction: "카카오예약 수수료·쿠폰·정산금액을 동일 양식에 추가", metricName: "카카오예약 정산 확인률", before: "58%", after: "84%", current: "90%", unit: "%", chartData: [{ month: "3월", value: 58 }, { month: "4월", value: 74 }, { month: "5월", value: 84 }, { month: "6월", value: 90 }], status: "일부 유지", interpretation: "누락 항목이 줄었으나 채널 성과 원인은 추가 확인이 필요합니다." },
      { month: "5월", planTitle: "광고비와 예약채널 비교", sourceAnalysis: "광고비 지출과 예약 흐름 나란히 보기", appliedAction: "광고비와 네이버/카카오 예약 지표를 같은 기간으로 정렬", metricName: "예약 건수", before: "645건", after: "656건", current: "668건", unit: "건", chartData: [{ month: "3월", value: 645 }, { month: "4월", value: 662 }, { month: "5월", value: 656 }, { month: "6월", value: 668 }], status: "판단 보류", interpretation: "비교 기준은 정리되었고 광고비 효과 판단은 보류합니다." },
    ],
    timeline: [
      { month: "3월", title: "네이버예약 정산 흐름 기록", note: "4주 실행 완료" },
      { month: "4월", title: "카카오예약 정산 항목 확대", note: "동일 양식 적용" },
      { month: "5월", title: "광고비와 예약채널 비교", note: "정산 흐름 추적" },
    ],
    trackingInterpretation: "관련 지표가 실행 이후에도 일부 유지되는 흐름이 확인됩니다. 다만 여러 실행 계획이 함께 진행되었기 때문에 특정 계획의 단독 효과로 단정하지 않습니다.",
  },
};


export const businessTestDataById = {
  "BIZ-001": {
    closedDays: ["월"],
    workflow: { stage: "not-started", label: "생성 전", diagnosisReady: false, diagnosisRequested: false, tasksGenerated: false, savedPlan: false, selectedTaskIds: [], completedTaskIds: [] },
    planConfig: planConfigsByBusiness["BIZ-001"],
    planOverview: planOverviewByBusiness["BIZ-001"],
    recommendedTasks: cafePlanTasks,
    dashboardWeeklyTasks: [],
    planHistory: [],
    planResult: planResultByBusiness["BIZ-001"],
    diagnosisSummary: cafeDiagnosis,
    diagnosisHistory: [],
    dashboardSummary: {
      todaySales: { label: "오늘 매출", value: "1,845,000원", change: "전일 대비", tone: "up" },
      monthSales: { label: "최근 3개월 매출", value: "13,740,918원", change: "최근 3개월", tone: "up" },
      monthExpense: { label: "최근 3개월 지출", value: "9,788,844원", change: "계산 기준 확인", tone: "danger" },
      monthProfit: { label: "추정 영업이익", value: "3,367,942원", change: "계산 기준 확인", tone: "none" },
      averageDailySales: { label: "평균 객단가", value: "5,692원", change: "최근 3개월", tone: "none" },
      wasteAmount: { label: "손실 입력 금액", value: "252,800원", change: "폐기 손실액", tone: "danger" },
      diagnosisScore: { label: "최근 진단 점수", value: "진단 전", change: "AI 진단 후 표시", tone: "none" },
    },
    ledgerEntries: [
      { id: "LED-001", date: "2026-06-12", sales: 1845000, expense: 786000, memo: "금요일 프로모션 운영", source: "POS 파일 업로드" },
      { id: "LED-002", date: "2026-06-11", sales: 1620000, expense: 690000, memo: "평일 프로모션", source: "직접 입력" },
      { id: "LED-003", date: "2026-06-10", sales: 1380000, expense: 744000, memo: "원재료 입고", source: "배달앱 파일" },
    ],
    products: productsSeed,
    wasteHistory: wasteHistorySeed,
    productCategories: ["커피", "논커피", "디저트", "시즌 메뉴"],
    wasteReasons: ["유통기한 만료", "파손", "품질 저하", "판매 부진", "보관 오류"],
    notifications: notificationSeed,
  },
  "BIZ-002": {
    closedDays: ["화"],
    workflow: { stage: "diagnosed", label: "진단 완료 · 계획 생성 전", diagnosisReady: true, diagnosisRequested: true, tasksGenerated: false, savedPlan: false, selectedTaskIds: [], completedTaskIds: [] },
    planConfig: planConfigsByBusiness["BIZ-002"],
    planOverview: planOverviewByBusiness["BIZ-002"],
    recommendedTasks: bakeryPlanTasks,
    dashboardWeeklyTasks: [],
    planHistory: [],
    planResult: planResultByBusiness["BIZ-002"],
    diagnosisSummary: bakeryDiagnosis,
    diagnosisHistory: [
      { id: "DIA-BAKERY-001", createdAt: "2026.06.14 17:10", period: "2026.01.01 ~ 2026.06.30", purpose: "메뉴 쏠림 확인", score: 75, status: "저장 완료", summary: bakeryDiagnosis.oneLine },
      { id: "DIA-BAKERY-002", createdAt: "2026.05.22 14:00", period: "2025.12.01 ~ 2026.05.31", purpose: "채널별 메뉴 구성 확인", score: 72, status: "저장 완료", summary: "식빵 중심의 판매 흐름과 보조 메뉴 노출 상태를 함께 확인해야 합니다." },
    ],
    dashboardSummary: {
      todaySales: { label: "오늘 매출", value: "912,000원", change: "매장 POS·포장주문", tone: "none" },
      monthSales: { label: "최근 6개월 매출", value: "21,404,000원", change: "전 기간 대비 -1.7%", tone: "danger" },
      monthExpense: { label: "최근 6개월 지출", value: "13,820,000원", change: "원재료·포장비", tone: "danger" },
      monthProfit: { label: "추정 영업이익", value: "7,094,000원", change: "메뉴 분포 확인", tone: "none" },
      averageDailySales: { label: "주요 판매 메뉴", value: "식빵 1,144개", change: "판매 상위", tone: "up" },
      wasteAmount: { label: "손실 입력 금액", value: "148,000원", change: "제과 폐기", tone: "danger" },
      diagnosisScore: { label: "최근 진단 점수", value: "75점", change: "확인 필요", tone: "none" },
    },
    ledgerEntries: [
      { id: "LED-BK-001", date: "2026-06-12", sales: 912000, expense: 438000, memo: "식빵·소금빵 판매", source: "POS 파일 업로드" },
      { id: "LED-BK-002", date: "2026-06-11", sales: 836000, expense: 392000, memo: "오전 빵류 판매", source: "포장주문 정산" },
      { id: "LED-BK-003", date: "2026-06-10", sales: 724000, expense: 366000, memo: "온라인주문 및 원재료 매입", source: "온라인주문 파일" },
    ],
    products: [
      { id:"PROD-BK-001", name:"식빵", category:"식사빵", salePrice:5200, costPrice:2380, status:"판매 중", marginRate:54.2 },
      { id:"PROD-BK-002", name:"소금빵", category:"단품빵", salePrice:3600, costPrice:1580, status:"판매 중", marginRate:56.1 },
      { id:"PROD-BK-003", name:"크루아상", category:"페이스트리", salePrice:4200, costPrice:1950, status:"판매 중", marginRate:53.6 },
      { id:"PROD-BK-004", name:"케이크조각", category:"디저트", salePrice:6800, costPrice:3100, status:"판매 중", marginRate:54.4 },
      { id:"PROD-BK-005", name:"쿠키세트", category:"디저트", salePrice:9000, costPrice:3900, status:"판매 중", marginRate:56.7 },
    ],
    wasteHistory: [
      { id:"WASTE-BK-001", date:"2026-06-12", item:"식빵", quantity:8, unit:"개", cost:19040, reason:"판매 부진", status:"수정 가능" },
      { id:"WASTE-BK-002", date:"2026-06-11", item:"크루아상", quantity:5, unit:"개", cost:9750, reason:"품질 저하", status:"수정 가능" },
      { id:"WASTE-BK-003", date:"2026-06-10", item:"케이크조각", quantity:4, unit:"개", cost:12400, reason:"유통기한 임박", status:"수정 가능" },
    ],
    productCategories: ["식사빵", "단품빵", "페이스트리", "디저트", "세트 상품"],
    wasteReasons: ["유통기한 임박", "품질 저하", "판매 부진", "포장 파손"],
    notifications: [
      { id: "ALARM-BK-001", title: "식빵 판매 비중이 높게 유지되고 있습니다.", description: "소금빵과 크루아상이 함께 보이는 추천 구성을 점검해 주세요.", time: "20분 전", page: "diagnosis-result", read: false },
    ],
  },
  "BIZ-003": {
    closedDays: ["월"],
    workflow: { stage: "planning", label: "계획 중", diagnosisReady: true, diagnosisRequested: true, tasksGenerated: true, savedPlan: true, selectedTaskIds: flowerPlanTasks.map((task) => task.id), completedTaskIds: ["TASK-FLOWER-W1", "TASK-FLOWER-W2"] },
    planConfig: planConfigsByBusiness["BIZ-003"],
    planOverview: planOverviewByBusiness["BIZ-003"],
    recommendedTasks: flowerPlanTasks,
    dashboardWeeklyTasks: dashboardTasksFrom(flowerPlanTasks),
    planHistory: [
      { id: "PLAN-FLOWER-001", title: "화분A·센터피스 손실 기록 실행 계획", createdAt: "2026.07.01", period: "2026.07.01 ~ 2026.07.28", direction: "폐기/손실 기록 기준 통일", format: "4주 실행 체크리스트형", status: "진행 중", progress: 50 },
    ],
    planResult: planResultByBusiness["BIZ-003"],
    diagnosisSummary: flowerDiagnosis,
    diagnosisHistory: [{ id: "DIA-FLOWER-001", createdAt: "2026.06.12 15:30", period: "2026.03.01 ~ 2026.05.31", purpose: "폐기/손실 확인", score: 68, status: "저장 완료", summary: flowerDiagnosis.oneLine }],
    dashboardSummary: {
      todaySales: { label: "오늘 매출", value: "964,000원", change: "행사 주문 포함", tone: "up" },
      monthSales: { label: "최근 6개월 매출", value: "38,797,000원", change: "매장 POS 58.0%", tone: "up" },
      monthExpense: { label: "최근 6개월 지출", value: "추가 확인 필요", change: "매입·손실 분리", tone: "none" },
      monthProfit: { label: "추정 영업이익", value: "계산 기준 확인", change: "손실 기록 정리 후 산출", tone: "none" },
      averageDailySales: { label: "주요 손실 상품", value: "화분A·센터피스", change: "사유 기록 필요", tone: "danger" },
      wasteAmount: { label: "폐기 손실액", value: "722,400원", change: "별도 입력", tone: "danger" },
      diagnosisScore: { label: "최근 진단 점수", value: "68점", change: "확인 필요", tone: "danger" },
    },
    ledgerEntries: [
      { id: "LED-FL-001", date: "2026-06-12", sales: 964000, expense: 421000, memo: "꽃다발·화분 판매", source: "직접 입력" },
      { id: "LED-FL-002", date: "2026-06-11", sales: 1180000, expense: 610000, memo: "행사 주문 납품", source: "직접 입력" },
    ],
    products: [
      { id:"PROD-FL-001", name:"계절 꽃다발", category:"꽃다발", salePrice:35000, costPrice:17500, status:"판매 중", marginRate:50 },
      { id:"PROD-FL-002", name:"미니 화분", category:"화분", salePrice:18000, costPrice:7200, status:"판매 중", marginRate:60 },
      { id:"PROD-FL-003", name:"행사용 센터피스", category:"행사 상품", salePrice:68000, costPrice:37400, status:"판매 중", marginRate:45 },
    ],
    wasteHistory: [{ id:"WASTE-FL-001", date:"2026-06-12", item:"장미", quantity:18, unit:"송이", cost:43200, reason:"품질 저하", status:"수정 가능" }],
    productCategories: ["꽃다발", "화분", "행사 상품"],
    wasteReasons: ["품질 저하", "시즌 종료", "파손"],
    notifications: [{ id: "ALARM-FL-001", title: "행사 주문 매입 비용을 분리해 보세요.", description: "서울꽃집의 행사 주문 지출 비중이 높습니다.", time: "1시간 전", page: "ledger-expense", read: false }],
  },
  "BIZ-004": {
    closedDays: ["일"],
    workflow: { stage: "completed", label: "계획 완료", diagnosisReady: true, diagnosisRequested: true, tasksGenerated: true, savedPlan: true, selectedTaskIds: salonPlanTasks.map((task) => task.id), completedTaskIds: salonPlanTasks.map((task) => task.id) },
    planConfig: planConfigsByBusiness["BIZ-004"],
    planOverview: planOverviewByBusiness["BIZ-004"],
    recommendedTasks: salonPlanTasks,
    dashboardWeeklyTasks: dashboardTasksFrom(salonPlanTasks),
    planHistory: [
      { id: "PLAN-SALON-001", title: "예약채널 정산 흐름 정리 실행 계획", createdAt: "2026.07.01", period: "2026.07.01 ~ 2026.07.28", direction: "광고비/정산 흐름 확인", format: "4주 실행 체크리스트형", status: "완료", progress: 100 },
    ],
    planResult: planResultByBusiness["BIZ-004"],
    diagnosisSummary: salonDiagnosis,
    diagnosisHistory: [{ id: "DIA-SALON-001", createdAt: "2026.06.11 11:20", period: "2026.03.01 ~ 2026.05.31", purpose: "광고비/정산 확인", score: 73, status: "저장 완료", summary: salonDiagnosis.oneLine }],
    dashboardSummary: {
      todaySales: { label: "오늘 매출", value: "486,000원", change: "예약 14건", tone: "none" },
      monthSales: { label: "최근 6개월 매출", value: "38,121,000원", change: "예약 645건", tone: "none" },
      monthExpense: { label: "광고비", value: "1,334,235원", change: "장부 지출", tone: "danger" },
      monthProfit: { label: "정산 확인", value: "나란히 기록", change: "수수료·쿠폰 비교", tone: "none" },
      averageDailySales: { label: "평균 객단가", value: "59,102원", change: "예약 기준", tone: "none" },
      wasteAmount: { label: "플랫폼 수수료", value: "940,063원", change: "확인 필요", tone: "danger" },
      diagnosisScore: { label: "최근 진단 점수", value: "73점", change: "확인 필요", tone: "none" },
    },
    ledgerEntries: [
      { id: "LED-SL-001", date: "2026-06-12", sales: 486000, expense: 194000, memo: "시술 예약 매출", source: "예약 장부" },
      { id: "LED-SL-002", date: "2026-06-11", sales: 552000, expense: 238000, memo: "염색 재료 입고", source: "직접 입력" },
    ],
    products: [
      { id:"PROD-SL-001", name:"커트", category:"시술", salePrice:25000, costPrice:6000, status:"판매 중", marginRate:76 },
      { id:"PROD-SL-002", name:"염색", category:"시술", salePrice:70000, costPrice:26000, status:"판매 중", marginRate:62.9 },
      { id:"PROD-SL-003", name:"두피 케어", category:"케어", salePrice:45000, costPrice:17000, status:"판매 중", marginRate:62.2 },
    ],
    wasteHistory: [{ id:"WASTE-SL-001", date:"2026-06-11", item:"염색약", quantity:2, unit:"개", cost:26000, reason:"개봉 후 미사용", status:"수정 가능" }],
    productCategories: ["시술", "케어", "제품 판매"],
    wasteReasons: ["개봉 후 미사용", "파손", "사용 기한 경과"],
    notifications: [{ id: "ALARM-SL-001", title: "예약 취소 3건이 이번 주에 발생했습니다.", description: "취소 사유와 재예약 여부를 확인해 주세요.", time: "30분 전", page: "ledger-sales", read: false }],
  },
};

export const businessPerformanceByBusinessId = {
  "BIZ-001": {
    "최근 3개월": { monthlySales: 13740918, averageTicket: 5692, weekdaySalesShare: 61, weekendSalesShare: 39, lunchSalesShare: 33, eveningSalesShare: 29, wasteAmount: 252800, rentExpense: 1800000, costRate: 42, salesByDay: [["월", 13], ["화", 14], ["수", 15], ["목", 17], ["금", 20], ["토", 25], ["일", 22]], salesByTime: [["08~11", 15], ["11~14", 33], ["14~17", 24], ["17~21", 29]] },
    "최근 6개월": { monthlySales: 12890000, averageTicket: 5560, weekdaySalesShare: 59, weekendSalesShare: 41, lunchSalesShare: 31, eveningSalesShare: 30, wasteAmount: 498000, rentExpense: 1800000, costRate: 43, salesByDay: [["월", 12], ["화", 13], ["수", 15], ["목", 16], ["금", 20], ["토", 26], ["일", 23]], salesByTime: [["08~11", 16], ["11~14", 31], ["14~17", 25], ["17~21", 30]] },
  },
  "BIZ-002": {
    "최근 3개월": { monthlySales: 10702000, averageTicket: 8930, weekdaySalesShare: 63, weekendSalesShare: 37, lunchSalesShare: 26, eveningSalesShare: 31, wasteAmount: 148000, rentExpense: 1580000, costRate: 41, salesByDay: [["월", 12], ["화", 13], ["수", 14], ["목", 16], ["금", 20], ["토", 23], ["일", 18]], salesByTime: [["07~10", 18], ["10~14", 27], ["14~17", 24], ["17~21", 31]] },
    "최근 6개월": { monthlySales: 21404000, averageTicket: 8930, weekdaySalesShare: 62, weekendSalesShare: 38, lunchSalesShare: 25, eveningSalesShare: 32, wasteAmount: 286000, rentExpense: 1580000, costRate: 42, salesByDay: [["월", 11], ["화", 13], ["수", 15], ["목", 16], ["금", 21], ["토", 24], ["일", 19]], salesByTime: [["07~10", 19], ["10~14", 26], ["14~17", 23], ["17~21", 32]] },
  },
  "BIZ-003": {
    "최근 3개월": { monthlySales: 11260000, averageTicket: 29300, weekdaySalesShare: 58, weekendSalesShare: 42, lunchSalesShare: 18, eveningSalesShare: 38, wasteAmount: 186000, rentExpense: 1650000, costRate: 47, salesByDay: [["월", 10], ["화", 11], ["수", 14], ["목", 17], ["금", 21], ["토", 28], ["일", 24]], salesByTime: [["08~11", 9], ["11~14", 18], ["14~17", 35], ["17~21", 38]] },
  },
  "BIZ-004": {
    "최근 3개월": { monthlySales: 9870000, averageTicket: 31635, weekdaySalesShare: 72, weekendSalesShare: 28, lunchSalesShare: 22, eveningSalesShare: 41, wasteAmount: 52000, rentExpense: 1200000, costRate: 31, salesByDay: [["월", 8], ["화", 16], ["수", 17], ["목", 18], ["금", 23], ["토", 26], ["일", 0]], salesByTime: [["08~11", 6], ["11~14", 22], ["14~17", 31], ["17~21", 41]] },
  },
};
