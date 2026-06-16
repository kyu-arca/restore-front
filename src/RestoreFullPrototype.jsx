import { useEffect, useMemo, useState } from "react";
import "./RestoreFullPrototype.css";
import { businessPerformancePreview, frontendApiContract, marketAnalysisPreview, marketBenchmarkPreview, publicApiCatalog } from "./publicApiCatalog";

/**
 * re:store - 사업장 운영 관리 화면
 *
 * 사용 방법
 * 1) React 프로젝트의 src/App.jsx 내용을 이 파일 내용으로 교체
 * 2) CSS가 없다면 아래 스타일을 src/App.css에 붙여 넣거나, 기존 CSS에 맞춰 조정
 * 3) 화면 점검을 위한 샘플 데이터로 동작
 */

const business = {
  id: "BIZ-001",
  name: "리본카페 연남점",
  owner: "김사장",
  email: "kimsajang@restoreai.store",
  address: "서울특별시 마포구 연남동 1층",
  category: "카페",
  coordinates: { lat: 37.5623, lng: 126.9238 },
};

const diagnosisSummary = {
  id: "DIA-TC001-CAFE",
  score: 78,
  grade: "확인 필요",
  status: "확인 필요",
  period: "2026.03.01 ~ 2026.05.31",
  purpose: ["매출 감소", "순이익 저하", "원가 부담", "재고 낭비"],
  oneLine: "총 매출 13,740,918원과 총 주문 건수 2,414건이 확인되며 메뉴별 폐기수량 및 채널별 정산 기준에 대한 기록 확인이 필요합니다.",
  mainSummary:
    "총 매출 13,740,918원, 총 주문 건수 2,414건, 추정 지출 합계 9,788,844원, 추정 영업이익 3,367,942원이 확인됩니다. AI는 백엔드에서 제공한 종합점수를 새로 계산하지 않고, 제공된 데이터 안에서 확인 가능한 항목만 표시합니다.",
  scoreDescription: "입력된 장부와 손실 데이터를 기준으로 표시되는 종합점수입니다.",
  scoreCheckSummary: "메뉴별 폐기/손해 항목, 채널별 정산 기준, 계산 기준 확인",
  metrics: [
    { label: "총 매출", value: "13,740,918원", change: "제공값", tone: "up" },
    { label: "총 주문 건수", value: "2,414건", change: "제공값", tone: "none" },
    { label: "추정 지출 합계", value: "9,788,844원", change: "계산 기준 확인", tone: "danger" },
    { label: "추정 영업이익", value: "3,367,942원", change: "계산 기준 확인", tone: "none" },
    { label: "폐기 손실액", value: "252,800원", change: "손실 입력", tone: "danger" },
    { label: "환불·보상 손실액", value: "209,657원", change: "손실 입력", tone: "danger" },
    { label: "분실·파손 손실액", value: "121,675원", change: "손실 입력", tone: "danger" },
    { label: "매장 객단가", value: "6,250원", change: "상권 평균 6,901원", tone: "none" },
  ],
  details: {
    "0. 종합점수": `- 종합점수: 78점 / 100점
- 상태: 확인 필요
- 점수 설명: 입력된 장부와 손실 데이터를 기준으로 표시되는 종합점수입니다.
- 확인 필요: 메뉴별 폐기/손해 항목, 채널별 정산 기준, 계산 기준 확인`,
    "2. 종합 진단": `- 총 매출 13,740,918원, 총 주문 건수 2,414건, 추정 지출 합계 9,788,844원, 추정 영업이익 3,367,942원이 확인됩니다.
- 매장 POS 매출 8,345,089원 외에 배달의민족 2,278,259원, 요기요 2,169,112원, 쿠팡이츠 948,456원의 외부 채널 매출이 확인됩니다.
- 크로플 폐기수량 44개, 바닐라라떼 폐기수량 17개 등의 메뉴별 폐기 항목과 폐기 손실액 252,800원, 환불·보상 손실액 209,657원, 분실·파손 손실액 121,675원이 확인됩니다.
- 상권 평균 객단가 6,901원과 매장 객단가 6,250원의 차이가 확인됩니다.`,
    "3. 핵심 문제 3개": `문제 1: 상권 평균 객단가와 매장 객단가 차이
- 근거: 상권 평균 객단가는 6,901원이며 매장 객단가는 6,250원으로 확인됩니다.
- 확인 필요: 상권 평균과 매장 수치의 차이가 확인되며, 메뉴명별 판매금액과 할인 여부 확인이 필요합니다.

문제 2: 메뉴별 폐기 및 손실 확인
- 근거: 크로플 폐기수량 44개, 바닐라라떼 폐기수량 17개 등의 폐기수량과 폐기 손실액 252,800원, 환불·보상 손실액 209,657원, 분실·파손 손실액 121,675원이 확인됩니다.
- 확인 필요: 해당 항목의 발생 사실이 확인되며, 발생일, 메뉴명, 금액, 처리 상태 기록이 필요합니다.

문제 3: 채널별 매출 및 수수료 확인
- 근거: 배달의민족 매출 2,278,259원(수수료 54,706원), 요기요 매출 2,169,112원(수수료 150,653원), 쿠팡이츠 매출 948,456원(수수료 86,212원)이 확인됩니다.
- 확인 필요: 채널별 매출, 수수료, 쿠폰 할인, 정산금액을 같은 기준으로 확인할 필요가 있습니다.`,
    "4. 원인 확인 가능 여부": `- 시간대: 시간대별 수치 차이는 확인되지만, 이유는 현재 데이터만으로 확인되지 않습니다.
- 메뉴별: 크로플 판매수량 805개 및 폐기수량 44개는 확인되지만, 확인된 사유는 현재 데이터만으로 확인되지 않습니다.
- 채널: 배달의민족 매출 2,278,259원과 요기요 매출 2,169,112원은 확인되지만, 정산금액 기준의 차이는 추가 확인이 필요합니다.
- 지출/손해: 폐기 손실액 252,800원과 환불·보상 손실액 209,657원은 확인되지만, 발생 배경은 현재 데이터만으로 확인되지 않습니다.
- 상권: 상권 평균 객단가와 매장 객단가의 차이가 확인됩니다. 그 이유는 현재 데이터만으로 확인되지 않습니다.
- 확인 불가: 폐기/환불/분실·파손의 확인된 사유, 정산금액 차이의 세부 기준, 시간대별 매출/주문건수 차이의 이유`,
    "5. 데이터 연결 확인": `- 크로플 폐기수량 44개와 플랫폼 수수료 지출 291,571원이 같은 데이터 안에서 함께 확인됩니다. 직접적인 원인은 현재 데이터만으로 확인되지 않습니다.
- 배달의민족 매출 2,278,259원과 환불·보상 손실액 209,657원이 같은 데이터 안에서 함께 확인됩니다. 직접적인 원인은 현재 데이터만으로 확인되지 않습니다.`,
    "6. 확인 우선순위": `1순위: 메뉴별 기록 확인
- 확인 항목: 메뉴명, 판매수량, 폐기수량, 금액, 처리 상태, 확인된 사유 또는 미확인 여부

2순위: 채널별 정산 확인
- 확인 항목: 채널명, 금액, 수수료, 쿠폰 할인, 정산금액

3순위: 시간대별 기록 확인
- 확인 항목: 발생일, 시간대, 금액`,
    "7. 이번 달 실행 계획(4주)": `1주차: 기준 정리하기
- 주차 목표: 메뉴별 기록 기준을 맞춥니다.
- 실행할 일: 메뉴명, 주문건수, 금액, 처리 상태, 확인된 사유 또는 미확인 여부를 같은 이름으로 정리합니다.
- 결과물: 메뉴별 기록 기준표
- 완료 기준: 필수 항목이 같은 이름으로 정리되면 완료입니다.

2주차: 확인 대상 항목 묶기
- 주차 목표: 진단에서 확인된 메뉴별 항목과 손실/취소/미사용 항목을 구분합니다.
- 실행할 일: 핵심 문제에 나온 항목을 확인됨/미확인으로 나누고, 추가 확인이 필요한 항목을 표시합니다.
- 결과물: 메뉴별 확인 대상 목록
- 완료 기준: 확인 대상 항목이 확인됨/미확인으로 구분되면 완료입니다.

3주차: 정산 내역과 처리 상태 대조하기
- 주차 목표: 채널별 정산 항목과 내부 기록의 처리 상태를 같은 기준으로 봅니다.
- 실행할 일: 정산서의 채널명, 매출, 수수료, 쿠폰 할인, 정산금액과 장부/기록표의 처리 상태를 나란히 정리합니다.
- 결과물: 채널별 정산 확인표 및 처리 상태 확인표
- 완료 기준: 채널별 정산 항목과 처리 상태가 한 표에서 대조되면 완료입니다.

4주차: 다음 달 확인 기준 정하기
- 주차 목표: 이번 달에 확인된 항목과 미확인 항목을 나누고 다음 달 확인 기준을 정합니다.
- 실행할 일: 확인된 항목, 미확인 항목, 다음 달에도 볼 항목을 각각 표시합니다.
- 결과물: 다음 달 확인 기준표
- 완료 기준: 다음 달에도 볼 항목 3개 이상이 정리되면 완료입니다.`,
    "8. 이번 달 이후 확인 지표": `- 메뉴별 판매수량
- 메뉴별 폐기수량
- 폐기 발생일 및 처리 상태
- 채널별 매출, 수수료, 쿠폰 할인, 정산금액
- 요일별·시간대별 매출과 주문건수
- 확인된 사유 또는 미확인 여부`,
    "9. 추가로 입력하면 좋은 데이터": `- 메뉴명
- 판매수량
- 폐기수량
- 발생일
- 처리 상태`,
    "사용 데이터 기준": `업종: 카페
지역: 서울시 마포구 연남동
분석 기간: 3개월
수집 자료: POS, 장부, 배달앱 정산서, 온라인주문 정산서, 폐기 기록표
진단 제외 항목: 상권특징, 유동인구수준, 직장인구수준, 주거인구수준, 동종업종밀집도, 원인 예시 필드`,
  },
};

const diagnosisHistory = [
  {
    id: "DIA-TC001-CAFE",
    createdAt: "2026.06.15 13:20",
    period: "2026.03.01 ~ 2026.05.31",
    purpose: "종합 진단",
    score: 78,
    status: "저장 완료",
    summary: "총 매출 13,740,918원과 총 주문 건수 2,414건이 확인되며 메뉴별 폐기수량 및 채널별 정산 기준에 대한 기록 확인이 필요합니다.",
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

const recommendedTasksSeed = [
  {
    id: "TASK-W1",
    category: "기준 확인",
    title: "기준 정리하기",
    description: "메뉴명, 주문건수, 금액, 처리 상태, 확인된 사유 또는 미확인 여부를 같은 이름으로 정리합니다.",
    priority: "높음",
    expected: "메뉴별 기록 기준표",
    completion: "필수 항목이 같은 이름으로 정리되면 완료입니다.",
    metric: "메뉴명 · 주문건수 · 금액 · 처리 상태",
  },
  {
    id: "TASK-W2",
    category: "대상 확인",
    title: "확인 대상 항목 묶기",
    description: "핵심 문제에 나온 항목을 확인됨/미확인으로 나누고, 추가 확인이 필요한 항목을 표시합니다.",
    priority: "높음",
    expected: "메뉴별 확인 대상 목록",
    completion: "확인 대상 항목이 확인됨/미확인으로 구분되면 완료입니다.",
    metric: "메뉴별 판매수량 · 폐기수량 · 금액",
  },
  {
    id: "TASK-W3",
    category: "정산 확인",
    title: "정산 내역과 처리 상태 대조하기",
    description: "정산서의 채널명, 매출, 수수료, 쿠폰 할인, 정산금액과 장부/기록표의 처리 상태를 나란히 정리합니다.",
    priority: "높음",
    expected: "채널별 정산 확인표 및 처리 상태 확인표",
    completion: "채널별 정산 항목과 처리 상태가 한 표에서 대조되면 완료입니다.",
    metric: "채널명 · 매출 · 수수료 · 쿠폰 할인 · 정산금액",
  },
  {
    id: "TASK-W4",
    category: "다음 달 기준",
    title: "다음 달 확인 기준 정하기",
    description: "확인된 항목, 미확인 항목, 다음 달에도 볼 항목을 각각 표시합니다.",
    priority: "중간",
    expected: "다음 달 확인 기준표",
    completion: "다음 달에도 볼 항목 3개 이상이 정리되면 완료입니다.",
    metric: "확인된 항목 · 미확인 항목 · 다음 달 확인 항목",
  },
];

const dashboardWeeklyTasks = [
  { id: "TASK-W1", title: "기준 정리하기", priority: "높음", source: "AI 진단", period: "1주차", checkpoint: "메뉴별 기록 기준표" },
  { id: "TASK-W2", title: "확인 대상 항목 묶기", priority: "높음", source: "AI 진단", period: "2주차", checkpoint: "메뉴별 확인 대상 목록" },
  { id: "TASK-W3", title: "정산 내역과 처리 상태 대조하기", priority: "높음", source: "AI 진단", period: "3주차", checkpoint: "채널별 정산 확인표 및 처리 상태 확인표" },
  { id: "TASK-W4", title: "다음 달 확인 기준 정하기", priority: "중간", source: "AI 진단", period: "4주차", checkpoint: "다음 달 확인 기준표" },
];

const dashboardSummaryOptionLabels = [
  ["todaySales", "오늘 매출"],
  ["monthSales", "이번 달 매출"],
  ["monthExpense", "이번 달 지출"],
  ["monthProfit", "이번 달 순이익"],
  ["averageDailySales", "일 평균 매출"],
  ["remainingTasks", "이번 주 남은 실행 과제"],
  ["wasteAmount", "이번 달 손실 금액"],
  ["diagnosisScore", "최근 진단 점수"],
];

const dashboardMainOptionLabels = [
  ["diagnosis", "최근 AI 진단"],
  ["weeklyPlan", "이번 주 실행 계획"],
  ["cashflow", "이번 달 손익"],
  ["waste", "폐기 현황"],
  ["topProducts", "판매 상위 상품"],
  ["subscription", "구독 현황"],
];

const dashboardQuickLinkOptions = [
  { id: "diagnosis-start", label: "AI 진단 요청", description: "현재 경영 상태 분석" },
  { id: "plan-generate", label: "실행 계획 생성", description: "진단 기반 실행 과제 만들기" },
  { id: "plan-detail", label: "실행 계획 조회", description: "진행 중인 계획 확인" },
  { id: "market", label: "상권 분석", description: "주변 상권과 비교" },
  { id: "ledger-sales", label: "매출 입력·내역", description: "매출만 따로 입력하고 확인" },
  { id: "ledger-expense", label: "지출 입력·내역", description: "지출만 따로 입력하고 확인" },
  { id: "ledger-loss", label: "손실 입력·내역", description: "폐기 등 손실을 장부에서 관리" },
  { id: "product-list", label: "상품 관리", description: "가격·원가·마진 확인" },
  { id: "integration-main", label: "POS 매출 파일 업로드", description: "엑셀·CSV로 장부 보완" },
  { id: "subscription-detail", label: "구독 관리", description: "이용 기간과 결제 확인" },
];

const notificationSeed = [
  { id: "ALARM-001", title: "이번 주 실행 과제 2건이 진행 중입니다.", description: "날짜별 배치 대신 이번 주 안에 완료할 과제를 확인해 주세요.", time: "10분 전", page: "plan-detail", read: false },
  { id: "ALARM-002", title: "폐기 손실액이 지난주보다 증가했습니다.", description: "우유와 디저트 품목의 폐기 원인을 장부에서 확인해 보세요.", time: "1시간 전", page: "ledger-loss", read: false },
  { id: "ALARM-003", title: "POS 매출 파일 업로드 데이터가 장부에 반영되었습니다.", description: "2026년 6월 12일 판매 데이터 검증이 완료되었습니다.", time: "오늘 09:05", page: "ledger-sales", read: false },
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
    title: "월간 확인 계획",
    createdAt: "2026.06.02",
    period: "2026.06.03 ~ 2026.06.30",
    direction: "기록 확인 중심",
    format: "주간 과제형",
    status: "진행 중",
    progress: 58,
  },
  {
    id: "PLAN-002",
    title: "원가율 관리 실행 계획",
    createdAt: "2026.05.04",
    period: "2026.05.05 ~ 2026.06.01",
    direction: "원가 절감 중심",
    format: "주간 과제형",
    status: "완료",
    progress: 100,
  },
  {
    id: "PLAN-003",
    title: "평일 방문 고객 확대 계획",
    createdAt: "2026.04.06",
    period: "2026.04.07 ~ 2026.05.04",
    direction: "방문 고객 증가 중심",
    format: "주간 과제형",
    status: "완료",
    progress: 100,
  },
  {
    id: "PLAN-004",
    title: "손실 금액 절감 실행 계획",
    createdAt: "2026.03.09",
    period: "2026.03.10 ~ 2026.04.06",
    direction: "재고 낭비 개선 중심",
    format: "주간 과제형",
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
  { id:"PROD-001", name:"아메리카노", category:"커피", salePrice:4500, costPrice:1350, status:"판매 중", marginRate:70 },
  { id:"PROD-002", name:"카페라떼", category:"커피", salePrice:5200, costPrice:1850, status:"판매 중", marginRate:64.4 },
  { id:"PROD-003", name:"바닐라 크림 라떼", category:"시즌 메뉴", salePrice:6200, costPrice:2750, status:"판매 중", marginRate:55.6 },
  { id:"PROD-004", name:"딸기 생크림 케이크", category:"디저트", salePrice:7800, costPrice:3900, status:"판매 중지", marginRate:50 },
];

const wasteHistorySeed = [
  { id:"WASTE-001", date:"2026-06-12", item:"우유", quantity:4, unit:"L", cost:11600, reason:"유통기한 만료", status:"수정 가능" },
  { id:"WASTE-002", date:"2026-06-11", item:"딸기", quantity:3, unit:"팩", cost:22500, reason:"품질 저하", status:"수정 가능" },
  { id:"WASTE-003", date:"2026-06-10", item:"생크림 케이크", quantity:2, unit:"개", cost:7800, reason:"판매 부진", status:"승인 완료" },
];

const tradePostsSeed = [
  { id:"TRADE-001", type:"제공", title:"바닐라 시럽 3병 제공", item:"바닐라 시럽", quantity:"3병", distance:"350m", status:"모집 중", owner:"리본카페 연남점", bookmarked:true },
  { id:"TRADE-002", type:"요청", title:"12온스 종이컵 요청", item:"종이컵", quantity:"200개", distance:"620m", status:"모집 중", owner:"모어댄커피", bookmarked:false },
  { id:"TRADE-003", type:"제공", title:"냉동 크루아상 생지 나눔", item:"크루아상 생지", quantity:"30개", distance:"1.2km", status:"예약 중", owner:"디어모먼트", bookmarked:false },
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
    name: "리본카페 연남점",
    registrationNumber: "123-45-67890",
    category: "카페",
    address: "서울특별시 마포구 연남동 1층",
    status: "운영 중",
    representative: true,
    usesPos: true,
    snsUrl: "https://restoreai.store",
  },
  {
    id: "BIZ-002",
    name: "리본카페 건대점",
    registrationNumber: "234-56-78901",
    category: "카페",
    address: "서울특별시 광진구 아차산로 200",
    status: "운영 중",
    representative: false,
    usesPos: false,
    snsUrl: "https://restoreai.store",
  },
];

const adminMembersSeed = [
  { id: "MEM-001", name: "김사장", email: "kimsajang@restoreai.store", businesses: 2, status: "정상", joinedAt: "2025.01.12" },
  { id: "MEM-002", name: "이사장", email: "lee@restoreai.store", businesses: 1, status: "정상", joinedAt: "2025.02.03" },
  { id: "MEM-003", name: "박대표", email: "park@restoreai.store", businesses: 3, status: "휴면", joinedAt: "2025.03.10" },
];

const adminBusinessesSeed = [
  { id: "BIZ-001", name: "리본카페 연남점", owner: "김사장", category: "카페", status: "운영 중" },
  { id: "BIZ-002", name: "리본카페 건대점", owner: "김사장", category: "카페", status: "운영 중" },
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
    support: false,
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
    format: "주간 과제형",
    periodStart: "2026-06-03",
    periodEnd: "2026-06-30",
    direction: "기록 확인 중심",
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
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [chatPopupOpen, setChatPopupOpen] = useState(false);
  const [noticePopupOpen, setNoticePopupOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifications, setNotifications] = useState(notificationSeed);
  const [dashboardCustomizeOpen, setDashboardCustomizeOpen] = useState(false);
  const [dashboardSummaryCards, setDashboardSummaryCards] = useState(["todaySales", "monthSales", "monthExpense", "remainingTasks"]);
  const [dashboardWidgets, setDashboardWidgets] = useState(["diagnosis", "weeklyPlan", "waste"]);
  const [dashboardQuickLinks, setDashboardQuickLinks] = useState(["diagnosis-start", "plan-detail", "market", "ledger-sales"]);
  const [diagnosisPeriod, setDiagnosisPeriod] = useState("최근 3개월");
  const [diagnosisCustomPeriod, setDiagnosisCustomPeriod] = useState({ start: "2026-03-01", end: "2026-05-31" });
  const [diagnosisPurpose, setDiagnosisPurpose] = useState("전체");
  const [diagnosisConcern, setDiagnosisConcern] = useState("최근 3개월 동안 평일 매출이 줄고 원재료 단가가 올라 실제 수익성이 걱정됩니다.");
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
    category: "카페",
    address: "서울특별시 마포구",
    usesPos: false,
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
  const [wasteStartDate, setWasteStartDate] = useState("2026-06-01");
  const [wasteEndDate, setWasteEndDate] = useState("2026-06-30");
  const [wastePage, setWastePage] = useState(1);
  const [termsTab, setTermsTab] = useState("terms");
  const [tradeApplications, setTradeApplications] = useState([
    { id: "APP-001", title: "바닐라 시럽 제공", applicant: "모어댄커피", status: "대기" },
    { id: "APP-002", title: "크루아상 생지 나눔", applicant: "카페 온더웨이", status: "승인" },
  ]);
  const [savedDiagnosisIds, setSavedDiagnosisIds] = useState([]);
  const [ledgerEntries, setLedgerEntries] = useState(() => {
    const entries = [
      { id: "LED-001", date: "2026-06-12", sales: 1845000, expense: 786000, memo: "금요일 프로모션 운영", source: "POS 파일 업로드" },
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
  const [ledgerTab, setLedgerTab] = useState("매출");
  const [ledgerViewMode, setLedgerViewMode] = useState("월");
  const [ledgerPeriod, setLedgerPeriod] = useState({ start: "2026-06-01", end: "2026-06-30" });
  const [selectedPlanHistoryId, setSelectedPlanHistoryId] = useState("PLAN-001");
  const [integrationHistory, setIntegrationHistory] = useState([
    { id: "SYNC-001", type: "POS 매출 파일", source: "sales_202505.csv", period: "2025.05.01 ~ 2025.05.10", status: "장부 반영 완료", createdAt: "2025.05.10 21:40" },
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

  const activeBusiness = businesses.find((item) => item.id === selectedBusinessId) || businesses[0] || business;
  const activeBusinessUsesPos = Boolean(activeBusiness?.usesPos);

  useEffect(() => {
    localStorage.removeItem("restore-pos-ledger-entry");
  }, []);

  useEffect(() => {
    const tabByPage = {
      "ledger-sales": "매출",
      "ledger-entry": "매출",
      "ledger-expense": "지출",
      "ledger-loss": "손실",
    };
    const nextTab = tabByPage[page];
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (nextTab && ledgerTab !== nextTab) setLedgerTab(nextTab);
  }, [page, ledgerTab]);

  const diagnosisPeriodPreview = {
    "최근 3개월": { period: "2026.03.01 ~ 2026.05.31", sales: "13,740,918원", expense: "9,788,844원", transactions: "2,414건" },
    "최근 6개월": { period: "2025.12.01 ~ 2026.05.31", sales: "조회 조건에 따라 계산", expense: "조회 조건에 따라 계산", transactions: "조회 조건에 따라 계산" },
    "최근 12개월": { period: "2025.06.01 ~ 2026.05.31", sales: "조회 조건에 따라 계산", expense: "조회 조건에 따라 계산", transactions: "조회 조건에 따라 계산" },
    "직접 설정": { period: `${diagnosisCustomPeriod.start} ~ ${diagnosisCustomPeriod.end}`, sales: "조회 조건에 따라 계산", expense: "조회 조건에 따라 계산", transactions: "조회 조건에 따라 계산" },
  }[diagnosisPeriod];

  const activeDiagnosis = useMemo(() => {
    if (!selectedHistoryDiagnosis) return diagnosisSummary;

    return {
      ...diagnosisSummary,
      id: selectedHistoryDiagnosis.id,
      score: selectedHistoryDiagnosis.score,
      grade:
        selectedHistoryDiagnosis.id === diagnosisSummary.id
          ? diagnosisSummary.grade
          : selectedHistoryDiagnosis.score >= 75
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
    todaySales: { label: "오늘 매출", value: "1,845,000원", change: "전일 대비", tone: "up" },
    monthSales: { label: "최근 3개월 매출", value: "13,740,918원", change: "최근 3개월", tone: "up" },
    monthExpense: { label: "최근 3개월 지출", value: "9,788,844원", change: "계산 기준 확인", tone: "danger" },
    monthProfit: { label: "추정 영업이익", value: "3,367,942원", change: "계산 기준 확인", tone: "none" },
    averageDailySales: { label: "매장 객단가", value: "6,250원", change: "상권 평균 6,901원", tone: "none" },
    remainingTasks: { label: "이번 주 남은 실행 과제", value: `${dashboardWeeklyTasks.filter((task) => !completedTaskIds.includes(task.id)).length}개`, change: `전체 ${dashboardWeeklyTasks.length}개`, tone: "none" },
    wasteAmount: { label: "손실 입력 금액", value: "252,800원", change: "폐기 손실액", tone: "danger" },
    diagnosisScore: { label: "최근 진단 점수", value: "78점", change: "확인 필요", tone: "none" },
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
      { label: "폐기율", value: `${wasteRate.toFixed(2)}%`, note: "손실 금액 ÷ 매출", source: "내 폐기·장부" },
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

  const ledgerTransactions = useMemo(() => {
    const baseRows = ledgerEntries.flatMap((entry) => {
      const rows = [];
      if (entry.sales > 0) rows.push({ id: `${entry.id}-S`, entryId: entry.id, date: entry.date, type: "매출", category: "일일 매출", amount: entry.sales, memo: entry.memo, source: entry.source });
      if (entry.expense > 0) rows.push({ id: `${entry.id}-E`, entryId: entry.id, date: entry.date, type: "지출", category: "운영 지출", amount: entry.expense, memo: entry.memo, source: entry.source });
      return rows;
    });
    const lossRows = wasteHistory.map((waste) => ({
      id: `${waste.id}-LOSS`,
      entryId: waste.id,
      date: String(waste.date).replaceAll(".", "-").replace(/-$/, ""),
      type: "손실",
      category: `폐기 손실 · ${waste.reason}`,
      amount: Number(waste.cost || 0),
      memo: `${waste.item} ${waste.quantity}${waste.unit} 폐기`,
      source: "장부 손실",
    }));
    return [...baseRows, ...lossRows].sort((a, b) => String(b.date).localeCompare(String(a.date)));
  }, [ledgerEntries, wasteHistory]);

  const periodLedgerTransactions = ledgerTransactions.filter((item) => {
    return (!ledgerPeriod.start || item.date >= ledgerPeriod.start) && (!ledgerPeriod.end || item.date <= ledgerPeriod.end);
  });

  const filteredLedgerTransactions = periodLedgerTransactions.filter((item) => item.type === ledgerTab);

  const ledgerPeriodTotals = {
    sales: periodLedgerTransactions.filter((item) => item.type === "매출").reduce((sum, item) => sum + item.amount, 0),
    expense: periodLedgerTransactions.filter((item) => item.type === "지출").reduce((sum, item) => sum + item.amount, 0),
    loss: periodLedgerTransactions.filter((item) => item.type === "손실").reduce((sum, item) => sum + item.amount, 0),
  };
  ledgerPeriodTotals.managementProfit = ledgerPeriodTotals.sales - ledgerPeriodTotals.expense - ledgerPeriodTotals.loss;
  const latestSalesTransactions = periodLedgerTransactions.filter((item) => item.type === "매출").slice(0, 4);
  const latestExpenseTransactions = periodLedgerTransactions.filter((item) => item.type === "지출").slice(0, 4);
  const latestLossTransactions = periodLedgerTransactions.filter((item) => item.type === "손실").slice(0, 4);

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

  const go = (next) => {
    setPage(next);
    setBusinessSwitcherOpen(false);
    setNotificationOpen(false);
    setProfileMenuOpen(false);
    setChatPopupOpen(false);
    setNoticePopupOpen(false);
  };
  const goLedger = (next, tab) => {
    setLedgerTab(tab);
    setPage(next);
    setBusinessSwitcherOpen(false);
    setNotificationOpen(false);
    setProfileMenuOpen(false);
    setChatPopupOpen(false);
    setNoticePopupOpen(false);
  };

  const showMessage = (message) => window.alert(message);

  const goSalesInput = () => {
    if (activeBusinessUsesPos) {
      showMessage("POS 사용 사업장은 매출 직접 입력을 사용할 수 없습니다. POS 매출 파일 업로드를 이용하세요.");
      go("delivery-upload");
      return;
    }
    go("sales-input");
  };

  const goPosUpload = () => {
    if (!activeBusinessUsesPos) {
      showMessage("POS 미사용 사업장은 POS 파일 업로드를 사용할 수 없습니다. 매출 직접 입력을 이용하세요.");
      goLedger("ledger-sales", "매출");
      return;
    }
    go("delivery-upload");
  };

  const goPosUploadGuide = () => {
    if (!activeBusinessUsesPos) {
      showMessage("POS 미사용 사업장은 POS 파일 업로드 안내를 사용할 수 없습니다. 매출 직접 입력을 이용하세요.");
      goLedger("ledger-sales", "매출");
      return;
    }
    go("delivery-link");
  };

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
    setSelectedTaskIds(["TASK-W1", "TASK-W2", "TASK-W3", "TASK-W4"]);
    showMessage("주간 확인 계획 후보가 생성되었습니다. 실제 수행할 항목만 선택해 주세요.");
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
    <div className={`restore-app ${sidebarOpen ? "sidebar-overlay-open" : ""}`}>
      <aside className="sidebar">
        <div className="brand-row">
          <div className="brand">re:store</div>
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
            <SidebarSubItem active={["ledger-sales", "ledger-entry", "sales-input"].includes(page)} onClick={() => goLedger("ledger-sales", "매출")}>매출 입력·내역</SidebarSubItem>
            <SidebarSubItem active={["ledger-expense", "expense-input"].includes(page)} onClick={() => goLedger("ledger-expense", "지출")}>지출 입력·내역</SidebarSubItem>
            <SidebarSubItem active={page === "ledger-loss"} onClick={() => goLedger("ledger-loss", "손실")}>손실 입력·내역</SidebarSubItem>
          </SidebarGroup>

          <SidebarGroup icon="◫" label="상품 관리" open={openMenu.inventory} active={page.startsWith("product")} onToggle={() => setOpenMenu((prev) => ({ ...prev, inventory: !prev.inventory }))}>
            <SidebarSubItem active={page === "product-list"} onClick={() => go("product-list")}>상품 관리</SidebarSubItem>
            <SidebarSubItem active={page === "product-margin"} onClick={() => go("product-margin")}>목표 마진 관리</SidebarSubItem>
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

          <SidebarGroup icon="?" label="고객 지원" open={openMenu.support} active={false} onToggle={() => setOpenMenu((prev) => ({ ...prev, support: !prev.support }))}>
            <SidebarSubItem active={false} onClick={() => { window.location.href = "/guide"; }}>이용 방법</SidebarSubItem>
            <SidebarSubItem active={false} onClick={() => { window.location.href = "/support"; }}>고객센터</SidebarSubItem>
          </SidebarGroup>

          <SidebarGroup icon="◉" label="계정" open={openMenu.account} active={page.startsWith("account")} onToggle={() => setOpenMenu((prev) => ({ ...prev, account: !prev.account }))}>
            <SidebarSubItem active={page === "account-profile" || page.startsWith("account-")} onClick={() => go("account-profile")}>개인정보 조회/수정</SidebarSubItem>
          </SidebarGroup>
        </nav>

      </aside>

      <main className="main">
        <header className="topbar app-header">
          <div className="header-left-zone">
            <button className={`header-menu-button ${sidebarOpen ? "active" : ""}`} onClick={() => setSidebarOpen((prev) => !prev)} aria-label={sidebarOpen ? "사이드바 닫기" : "사이드바 열기"}>☰</button>
            <button className="header-logo-button" onClick={() => go("dashboard")} aria-label="re:store 대시보드로 이동">
              <span className="header-logo-text">re:store</span>
            </button>
            <div className="header-primary-actions">
              <div className="header-notification-wrap">
                <button className="header-action-button icon" onClick={() => setNotificationOpen((prev) => !prev)} aria-label={`읽지 않은 알림 ${unreadNotificationCount}건`} aria-expanded={notificationOpen}>알림{unreadNotificationCount > 0 && <b>{unreadNotificationCount}</b>}</button>
                {notificationOpen && (
                  <section className="notification-popover header-notification-popover">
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
              <div className="header-notice-wrap">
                <button className="header-action-button" onClick={() => setNoticePopupOpen((prev) => !prev)} aria-expanded={noticePopupOpen}>공지사항</button>
                {noticePopupOpen && (
                  <section className="header-notice-popover">
                    <div className="header-chat-head">
                      <div><b>공지사항</b><small>서비스 안내와 운영 공지</small></div>
                      <button onClick={() => setNoticePopupOpen(false)}>×</button>
                    </div>
                    {notices.slice(0, 3).map((notice) => (
                      <button key={notice.id} className="header-notice-item" onClick={() => setNoticePopupOpen(false)}>
                        <span>{notice.pinned ? "고정" : notice.scope}</span>
                        <b>{notice.title}</b>
                        <small>{notice.createdAt}</small>
                      </button>
                    ))}
                  </section>
                )}
              </div>
              <button className="header-action-button" onClick={() => { localStorage.setItem("restore-community-tab", "free"); window.location.href = "/community"; }}>커뮤니티 가기</button>
              <div className="header-chat-wrap">
                <button className="header-action-button" onClick={() => setChatPopupOpen((prev) => !prev)} aria-expanded={chatPopupOpen}>채팅</button>
                {chatPopupOpen && (
                  <section className="header-chat-popover">
                    <div className="header-chat-head">
                      <div><b>1:1 메시지</b><small>최근 대화</small></div>
                      <button onClick={() => setChatPopupOpen(false)}>×</button>
                    </div>
                    <button className="header-chat-item" onClick={() => { localStorage.setItem("restore-community-tab", "messages"); window.location.href = "/community"; }}>
                      <span>오</span><div><b>오븐브라더스</b><small>크루아상 생지 거래 가능할까요?</small></div><em>방금</em>
                    </button>
                    <button className="header-chat-item" onClick={() => { localStorage.setItem("restore-community-tab", "messages"); window.location.href = "/community"; }}>
                      <span>연</span><div><b>연남꽃작업실</b><small>이번 주 협업 일정 확인 부탁드려요.</small></div><em>12분 전</em>
                    </button>
                    <button className="header-chat-more" onClick={() => { localStorage.setItem("restore-community-tab", "messages"); window.location.href = "/community"; }}>전체 메시지 보기</button>
                  </section>
                )}
              </div>
            </div>
          </div>
          <div className="header-right-zone">
            <div className="header-business-switcher header-business-summary-wrap">
              {businessSwitcherOpen && (
                <div className="business-switcher-menu header-business-menu">
                  <div className="header-business-menu-title">
                    <b>사업장 선택</b>
                    <small>현재 관리할 사업장을 선택하세요.</small>
                  </div>
                  {businesses.map((item) => (
                    <button key={item.id} className={`header-business-option ${selectedBusinessId === item.id ? "selected" : ""}`} onClick={() => selectBusiness(item.id)}>
                      <span><b>{item.name}</b><small>{item.category} · {item.address}</small></span>
                      {selectedBusinessId === item.id && <strong>현재</strong>}
                    </button>
                  ))}
                  <button className="add-business-option" onClick={() => { setBusinessSwitcherOpen(false); go("business-register"); }}>＋ 사업장 추가</button>
                </div>
              )}
              <button className="header-business-summary" onClick={() => setBusinessSwitcherOpen((prev) => !prev)} aria-expanded={businessSwitcherOpen}>
                <span className="header-business-text">
                  <small>현재 사업장</small>
                  <b>{businesses.find((item) => item.id === selectedBusinessId)?.name || business.name}</b>
                </span>
                <span className={`header-business-chevron ${businessSwitcherOpen ? "open" : ""}`}>⌄</span>
              </button>
            </div>
            <div className="header-profile-wrap">
              <button className="header-profile-button" onClick={() => setProfileMenuOpen((prev) => !prev)} aria-expanded={profileMenuOpen}>
                <span><b>{account.nickname}</b><small>사장님 계정</small></span>
                <em>⌄</em>
              </button>
              {profileMenuOpen && (
                <section className="header-profile-menu">
                  <div className="profile-menu-head">
                    <div><b>{account.nickname}</b><small>{account.email}</small></div>
                  </div>
                  <button onClick={() => go("account-profile")}>개인정보 조회/수정</button>
                  <button className="logout" onClick={logout}>로그아웃</button>
                </section>
              )}
            </div>
          </div>
        </header>

        {page === "diagnosis-start" && (
          <Screen
            className="diagnosis-request-screen compact-one-page"
            title="AI 진단 요청"
            subtitle="분석 기간과 고민 내용을 바탕으로 현재 경영 상태를 진단합니다."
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
                    <b>필수 데이터 입력</b>
                    <button onClick={activeBusinessUsesPos ? goPosUpload : goSalesInput}>{activeBusinessUsesPos ? "POS 매출 파일 업로드" : "매출 입력"}</button>
                    <button onClick={() => go("expense-input")}>지출 입력</button>
                    <button onClick={() => go("product-list")}>상품 원가</button>
                  </div>
                )}
                <button className="primary full-width-button" onClick={() => setDiagnosisReady(true)}>진단 가능 여부 확인</button>
              </section>

              <section className="card diagnosis-condition-card">
                <div className="section-heading-row"><div><small>STEP 2~3</small><h3>진단 요청 조건</h3></div><span className="tag green">{diagnosisPeriod}</span></div>
                <div className="diagnosis-request-block">
                  <label className="label">분석 기간</label>
                  <div className="chip-row diagnosis-period-chips spacious">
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
                  <div className="diagnosis-period-preview compact readable">
                    <span><small>분석 기간</small><b>{diagnosisPeriodPreview.period}</b></span>
                    <span><small>매출</small><b>{diagnosisPeriodPreview.sales}</b></span>
                    <span><small>지출</small><b>{diagnosisPeriodPreview.expense}</b></span>
                    <span><small>거래</small><b>{diagnosisPeriodPreview.transactions}</b></span>
                  </div>
                </div>
                <div className="diagnosis-request-block">
                  <label className="label">진단 목적</label>
                  <div className="chip-row purpose-chip-row spacious selectable-purpose-row">
                    {["전체", "매출 감소", "순이익 저하", "원가 부담", "재고 낭비"].map((purpose) => (
                      <button
                        key={purpose}
                        type="button"
                        className={`chip ${diagnosisPurpose === purpose ? "active" : ""}`}
                        onClick={() => setDiagnosisPurpose(purpose)}
                      >
                        {purpose}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="diagnosis-request-block">
                  <label className="label">추가 고민</label>
                  <textarea
                    className="diagnosis-note-input"
                    value={diagnosisConcern}
                    onChange={(event) => setDiagnosisConcern(event.target.value)}
                    placeholder="현재 고민이나 확인하고 싶은 내용을 입력하세요. 예: 최근 매출이 줄고 원재료비가 올라 걱정됩니다."
                  />
                </div>
                <label className={`market-diagnosis-toggle ${includeMarketData ? "selected" : ""}`}>
                  <input type="checkbox" checked={includeMarketData} onChange={(event) => setIncludeMarketData(event.target.checked)} />
                  <span><b>상권 데이터 함께 보기</b><small>지역·업종 기준 상권 지표를 진단 화면에서 함께 확인합니다.</small></span>
                  <em>{includeMarketData ? "포함" : "제외"}</em>
                </label>
              </section>
            </div>

            <FooterActions>
              <button className="ghost" onClick={() => go("dashboard")}>취소</button>
              <button className="primary" disabled={!diagnosisReady} onClick={() => { setDiagnosisRequested(true); setSelectedHistoryDiagnosis(null); go("diagnosis-result"); }}>AI 진단 요청</button>
            </FooterActions>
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
          >
            <section className="result-hero">
              <div className="score-card">
                <small>종합 점수</small>
                <strong>{activeDiagnosis.score}점</strong>
                <span>{activeDiagnosis.grade}</span>
                <small className="score-note">{activeDiagnosis.scoreDescription}</small>
                <small className="score-note"><b>확인 필요</b>{activeDiagnosis.scoreCheckSummary}</small>
              </div>
              <div className="card grow">
                <h3>한줄평</h3>
                <h2>{activeDiagnosis.oneLine}</h2>
                <p>{activeDiagnosis.mainSummary}</p>
              </div>
            </section>

            <MetricGrid metrics={activeDiagnosis.metrics.slice(0, 4)} />

            <div className="grid two diagnosis-first-stage-grid">
              <section className="card diagnosis-stage-card">
                <h3>종합 진단</h3>
                <div className="diagnosis-preline">{activeDiagnosis.details["2. 종합 진단"]}</div>
              </section>
              <section className="card diagnosis-stage-card">
                <h3>핵심 문제 3개</h3>
                <div className="diagnosis-preline">{activeDiagnosis.details["3. 핵심 문제 3개"]}</div>
              </section>
            </div>

            <section className="card diagnosis-stage-card full-width-stage-card">
              <h3>확인 우선순위</h3>
              <div className="diagnosis-preline">{activeDiagnosis.details["6. 확인 우선순위"]}</div>
            </section>

            <FooterActions>
              <button className="ghost" onClick={() => go("diagnosis-start")}>다시 진단</button>
              <button className="ghost" onClick={saveDiagnosisResult}>{savedDiagnosisIds.includes(activeDiagnosis.id) ? "저장됨" : "결과 저장"}</button>
              <button className="primary" disabled={Boolean(selectedHistoryDiagnosis)} onClick={() => go("plan-generate")} title={selectedHistoryDiagnosis ? "과거 진단 결과에서는 새 실행 계획을 생성할 수 없습니다." : "실행 계획 생성"}>
                {selectedHistoryDiagnosis ? "과거 진단 · 계획 생성 불가" : "실행 계획 만들기"}
              </button>
            </FooterActions>
          </Screen>
        )}

        {page === "plan-generate" && (
          <Screen title="실행 계획 생성" subtitle="AI 진단 결과를 바탕으로 실행 계획의 기간과 방향을 선택합니다.">
            <PlanStepper active={tasksGenerated ? 2 : 1} />

            <div className="grid two">
              <section className="card">
                <h3>계획 생성 조건</h3>
                <label className="label">계획 방식</label>
                <div className="chip-row">
                  {["주간 과제형"].map((format) => (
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
              <>
                <section className="empty-state">
                  <h3>아직 추천 실행 과제가 생성되지 않았습니다.</h3>
                  <p>계획 생성 조건을 확인한 뒤 하단 버튼을 누르면 AI 추천 실행 과제 목록이 생성됩니다.</p>
                </section>
                <FooterActions>
                  <button className="primary" onClick={generatePlanTasks}>실행 계획 생성</button>
                </FooterActions>
              </>
            ) : (
              <>
                <section className="card">
                  <div className="section-heading-row">
                    <div>
                      <h3>AI 추천 실행 과제 목록</h3>
                      <p className="muted">
                        추천 실행 과제를 주차별로 확인하고 실제로 진행할 항목만 선택하세요.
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
                  <h3>선택한 실행 과제 요약</h3>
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
                다음: 주간 계획 다듬기
              </button>
            </FooterActions>

          </Screen>
        )}

        {page === "plan-assign" && (
          <Screen title="주간 계획 다듬기" subtitle="선택한 실행 과제를 날짜에 고정하지 않고 주간 목표, 완료 기준, 확인 지표 중심으로 정리합니다.">
            <PlanStepper active={3} />

            <section className="card weekly-plan-guide">
              <div>
                <span className="tag green">주간 과제형</span>
                <h3>이번 단계에서는 하루 단위 배치를 하지 않습니다.</h3>
                <p>사장님 업무는 하루에 끝나는 일정표보다 한 주 동안 진행할 과제로 관리하는 편이 현실적입니다. 선택한 항목은 각 주차의 목표, 실행 내용, 완료 기준, 확인 지표로 정리됩니다.</p>
              </div>
              <InfoTable rows={[
                ["계획 방식", "날짜 고정 없음"],
                ["관리 단위", "주차별 실행 과제"],
                ["완료 판단", "체크리스트와 지표 변화"],
              ]} />
            </section>

            <section className="card">
              <div className="section-heading-row">
                <div>
                  <h3>주차별 선택 실행 과제</h3>
                  <p className="muted">각 주차 안에서 실제로 진행할 과제와 완료 기준을 확인하세요.</p>
                </div>
                <span className="plan-format-badge">{planConfig.format}</span>
              </div>
              <PlanWeekAccordions
                format={planConfig.format}
                tasks={selectedTasks}
                completedTaskIds={completedTaskIds}
                onToggleComplete={toggleComplete}
                mode="edit"
              />
            </section>

            <section className="card">
              <h3>주간 계획 요약</h3>
              <div className="status-grid">
                <MiniStat label="선택된 실행 과제" value={`${selectedTasks.length}개`} />
                <MiniStat label="계획 기간" value={`${planConfig.periodStart} ~ ${planConfig.periodEnd}`} />
                <MiniStat label="관리 기준" value="주간 목표" />
                <MiniStat label="일정 배치" value="사용자 자율" />
              </div>
            </section>

            <FooterActions>
              <button className="ghost" onClick={() => go("plan-generate")}>이전</button>
              <button className="primary" onClick={() => go("plan-preview")}>다음: 미리보기</button>
            </FooterActions>
          </Screen>
        )}

        {page === "plan-preview" && (
          <Screen title="실행 계획 미리보기" subtitle="저장 전에 주간 목표, 선택 실행 과제, 완료 기준을 최종 확인합니다.">
            <PlanStepper active={4} />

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

            <section className="card">
              <h3>주차별 실행 과제</h3>
              <p className="muted">각 주차를 펼쳐 해당 기간의 실행 과제와 완료 기준을 확인합니다.</p>
              <PlanWeekAccordions format={planConfig.format} tasks={selectedTasks} assignments={assignments} mode="preview" />
            </section>

            <FooterActions>
              <button className="ghost" onClick={() => go("plan-assign")}>이전</button>
              <button
                className="primary"
                onClick={() => {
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
          <Screen title="실행 계획 조회" subtitle="현재 진행 중인 주간 실행 과제와 완료 상태를 관리합니다.">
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
                <h3>이번 주 핵심 과제</h3>
                {selectedTasks.slice(0, 3).map((task) => (
                  <label key={task.id} className="check-row">
                    <input type="checkbox" checked={completedTaskIds.includes(task.id)} onChange={() => toggleComplete(task.id)} />
                    <span>{task.title}</span>
                  </label>
                ))}
              </section>
              <section className="card warning">
                <h3>미완료 항목 안내</h3>
                <p>이번 주 안에 완료하지 못한 실행 과제는 다음 주로 이월할 수 있습니다.</p>
                <b>저수익 메뉴 판매 비중 점검</b>
                <small>진행 중</small>
              </section>
              <section className="card">
                <h3>실행 메모</h3>
                <textarea
                  readOnly
                  value={"이번 주는 폐기 손실 상위 품목과 저마진 메뉴를 함께 확인하는 중입니다. 금요일까지 개선 대상 2개를 정하고 다음 주 적용 여부를 결정합니다."}
                />
              </section>
            </div>

            <section className="card">
              <h3>주차별 실행 항목</h3>
              <p className="muted">주차별 아코디언을 펼쳐 목표, 실행 내용, 완료 기준을 관리합니다.</p>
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
              <div className="section-heading-row"><div><h3>저장된 실행 계획</h3><p className="muted">진행 중인 계획은 실행 계획 조회에서도 관리할 수 있습니다.</p></div><button className="ghost" onClick={() => go("plan-detail")}>현재 계획 보기</button></div>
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
              <section className="card"><small>완료한 실행 과제</small><h3>{Math.round(16 * selectedPlanHistory.progress / 100)}개</h3><p>전체 추천 실행 과제 16개 기준</p></section>
              <section className="card"><small>핵심 실행 영역</small><h3>{selectedPlanHistory.direction.replace(" 중심", "")}</h3><p>진단 결과에서 우선순위가 높았던 영역</p></section>
              <section className="card"><small>기록 상태</small><h3>{selectedPlanHistory.status === "진행 중" ? "계속 업데이트 중" : "수정 불가"}</h3><p>과거 계획은 조회용으로 보관됩니다.</p></section>
            </div>

            <section className="card">
              <h3>계획에 포함된 주요 실행 과제</h3>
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
                ["property", "부동산"],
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
                    <div className="section-heading-row"><div><h3>상권 해석</h3><p className="muted">공공데이터 수치를 기반으로 정리한 설명</p></div><span className="data-source-badge ai">상권 설명</span></div>
                    <div className="market-insight-list">
                      {marketComparisonInsights.slice(0, 3).map((item) => <article className={item.level} key={item.title}><span>{item.level === "positive" ? "강점" : item.level === "attention" ? "확인" : "정보"}</span><div><b>{item.title}</b><p>{item.body}</p></div></article>)}
                    </div>
                  </section>
                </div>

                <section className="card market-compare-preview-card">
                  <div className="section-heading-row"><div><h3>내 가게 비교 미리보기</h3><p className="muted">내 장부와 공공데이터의 동일 기준 지표만 비교합니다.</p></div><div className="source-badge-row"><span className="data-source-badge internal">내 가게</span><span className="data-source-badge external">상권 기준</span></div></div>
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
                    <p>내 장부의 {activeBusinessPerformance.periodLabel} 데이터와 {activeMarketBenchmark.benchmarkLabel} 상권 지표를 같은 단위로 환산해 비교합니다.</p>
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
                    <div className="source-badge-row"><span className="data-source-badge internal">장부</span><span className="data-source-badge external">서울시·소진공</span></div>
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
                  <div className="section-heading-row"><div><h3>비교 결과 해석</h3><p className="muted">내 가게와 상권 지표를 같은 기준으로 확인합니다.</p></div><span className="data-source-badge ai">비교 지표</span></div>
                  <div className="market-insight-list market-comparison-insights">
                    {marketComparisonInsights.map((item) => <article className={item.level} key={item.title}><span>{item.level === "positive" ? "강점" : item.level === "attention" ? "확인" : "정보"}</span><div><b>{item.title}</b><p>{item.body}</p></div></article>)}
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
                  <div><span className="data-source-badge external">한국부동산원</span><h3>임대시장 흐름</h3><p>부동산 통계는 개별 점포의 실제 월세나 보증금을 확정하는 값이 아니라, 지역 단위 시장의 방향을 보여주는 보조 자료로 사용합니다.</p></div>
                  <InfoTable rows={[["적용 지역", "서울 마포구"], ["통계 단위", "시군구 또는 공표 가능 지역"], ["화면 활용", "임대가격·공실·수익률 흐름"], ["제외 항목", "특정 점포의 예상 임대료"]]} />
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
            actions={<button className="ghost dashboard-customize-button" onClick={() => setDashboardCustomizeOpen((prev) => !prev)}>{dashboardCustomizeOpen ? "닫기" : "편집"}</button>}
          >
            {dashboardCustomizeOpen && (
              <section className="card dashboard-customize-panel">
                <div className="dashboard-customize-heading">
                  <div><small>화면 구성 설정</small><h3>사장님이 필요한 정보만 골라 보세요.</h3></div>
                  <p>요약 카드 4개 · 메인 카드 4개까지 설정할 수 있습니다.</p>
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
                  <div className="section-heading-row"><div><small>최근 AI 진단</small><h3>메뉴별 폐기/손해 항목과 정산 기준 확인이 필요합니다.</h3></div><span className="score-pill">78점</span></div>
                  <InfoTable rows={[["진단일", "2026.06.08"], ["진단 목적", "매출 감소"], ["우선 확인", "원가율·손실 금액"]]} />
                  <button className="ghost" onClick={() => { setSelectedHistoryDiagnosis(null); go("diagnosis-result"); }}>진단 결과 보기</button>
                </section>
              )}

              {dashboardWidgets.includes("weeklyPlan") && (
                <section className="card dashboard-widget-card dashboard-today-card">
                  <div className="section-heading-row"><div><small>진행 중인 실행 계획</small><h3>이번 주 실행 계획</h3></div><span className="today-progress">{completedTaskIds.filter((id) => dashboardWeeklyTasks.some((task) => task.id === id)).length}/{dashboardWeeklyTasks.length} 완료</span></div>
                  <div className="dashboard-task-list">
                    {dashboardWeeklyTasks.map((task) => {
                      const completed = completedTaskIds.includes(task.id);
                      return (
                        <article className={completed ? "completed" : ""} key={task.id}>
                          <button className="task-check-button" onClick={() => toggleComplete(task.id)} aria-label={`${task.title} 완료 상태 변경`}>{completed ? "✓" : ""}</button>
                          <time>{task.period}</time>
                          <div><b>{task.title}</b><small>{task.checkpoint}</small></div>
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
                  <div><small>이번 달 손실 현황</small><h3>폐기 손실 3건 · 41,900원</h3><p>장부 손실 기준으로 지난달보다 8.4% 감소했습니다.</p></div>
                  <button className="ghost" onClick={() => { goLedger("ledger-loss", "손실"); }}>손실 내역 보기</button>
                </section>
              )}

              {dashboardWidgets.includes("topProducts") && (
                <section className="card dashboard-widget-card">
                  <div className="section-heading-row"><div><small>판매 상위 상품</small><h3>이번 달 TOP 3</h3></div><span className="tag green">장부 기준</span></div>
                  <div className="ranked-product-list"><span><b>1</b>아메리카노<strong>8,640,000원</strong></span><span><b>2</b>카페라떼<strong>6,320,000원</strong></span><span><b>3</b>바닐라 크림 라떼<strong>4,180,000원</strong></span></div>
                  <button className="ghost" onClick={() => go("product-list")}>상품 관리 보기</button>
                </section>
              )}


              {dashboardWidgets.includes("subscription") && (
                <section className="card dashboard-widget-card compact-dashboard-widget">
                  <div><small>구독 현황</small><h3>{subscription.plan}</h3><p>{subscription.endDate}까지 이용할 수 있습니다.</p></div>
                  <button className="ghost" onClick={() => go("subscription-detail")}>구독 관리</button>
                </section>
              )}
            </div>

          </Screen>
        )}

        {page === "account-profile" && (
          <Screen title="개인정보 조회/수정" subtitle="계정 정보, 비밀번호, 소셜 연동, 약관 확인을 한 화면에서 관리합니다.">
            <div className="grid two account-unified-grid">
              <section className="card">
                <h3>기본 정보</h3>
                <InfoTable rows={[
                  ["이름", account.name],
                  ["닉네임", account.nickname],
                  ["이메일", account.email],
                  ["연락처", account.phone],
                  ["혜택/이벤트 알림", account.marketingConsent ? "수신함" : "수신 안 함"],
                ]} />
              </section>
              <section className="card account-settings-card">
                <h3>정보 수정</h3>
                <label className="label">이름</label>
                <input value={account.name} onChange={(e) => setAccount((prev) => ({ ...prev, name: e.target.value }))} />
                <label className="label">닉네임</label>
                <input value={account.nickname} maxLength={12} onChange={(e) => setAccount((prev) => ({ ...prev, nickname: e.target.value }))} />
                <small className="field-help">대시보드와 커뮤니티에서 표시되는 이름입니다.</small>
                <label className="label">연락처</label>
                <input value={account.phone} onChange={(e) => setAccount((prev) => ({ ...prev, phone: e.target.value }))} />
                <div className="account-setting-row">
                  <div>
                    <b>혜택 및 이벤트 알림</b>
                    <small>신규 기능, 혜택, 이벤트 안내를 선택적으로 받습니다.</small>
                  </div>
                  <label className="switch-label">
                    <input type="checkbox" checked={account.marketingConsent} onChange={(e) => setAccount((prev) => ({ ...prev, marketingConsent: e.target.checked }))} />
                    <span>{account.marketingConsent ? "수신함" : "수신 안 함"}</span>
                  </label>
                </div>
                <button className="primary" onClick={() => { localStorage.setItem("restore-nickname", account.nickname.trim() || "리본사장"); alert("개인정보가 수정되었습니다."); }}>저장</button>
              </section>
            </div>

            <div className="grid two account-unified-grid">
              <section className="card narrow-form account-unified-card">
                <h3>비밀번호 변경</h3>
                <label className="label">현재 비밀번호</label><input type="password" defaultValue="password" />
                <label className="label">새 비밀번호</label><input type="password" defaultValue="newpassword1!" />
                <label className="label">새 비밀번호 확인</label><input type="password" defaultValue="newpassword1!" />
                <button className="primary" onClick={() => alert("비밀번호가 변경되었습니다.")}>비밀번호 변경</button>
              </section>

              <section className="card social-list account-unified-card">
                <h3>소셜 계정 연동</h3>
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
            </div>

            <section className="card account-unified-card">
              <h3>약관 및 개인정보 처리방침</h3>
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
              <button className="danger-button" onClick={() => alert("회원 탈퇴는 본인 확인 후 진행됩니다.")}>회원 탈퇴</button>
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
                    <div className="business-pos-badge-row"><span className={`tag ${item.usesPos ? "green" : ""}`}>{item.usesPos ? "POS 사용" : "POS 미사용"}</span><small>{item.usesPos ? "매출 입력: POS 파일 업로드" : "매출 입력: 직접 입력"}</small></div>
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
                <label className="label">업종</label><select value={newBusinessForm.category} onChange={(event) => setNewBusinessForm((prev) => ({ ...prev, category: event.target.value }))}><option>카페</option><option>음식점</option><option>소매업</option><option>미용업</option></select>
                <label className="label">주소</label><div className="inline-form"><input value={newBusinessForm.address} onChange={(event) => setNewBusinessForm((prev) => ({ ...prev, address: event.target.value }))} /><button className="ghost" onClick={() => showMessage("법정동·행정동 코드가 자동으로 매칭되었습니다.")}>주소 찾기</button></div>
                <div className="address-code-preview"><span><small>법정동 코드</small><b>1120011500</b></span><span><small>행정동 코드</small><b>1120069000</b></span></div>
                <label className="label">운영 방식</label><select><option>오프라인 매장</option><option>온라인 병행</option></select>
                <label className="label">POS 사용 여부</label>
                <select value={newBusinessForm.usesPos ? "yes" : "no"} onChange={(event) => setNewBusinessForm((prev) => ({ ...prev, usesPos: event.target.value === "yes" }))}>
                  <option value="yes">사용함 - 매출은 POS 파일 업로드로 입력</option>
                  <option value="no">사용하지 않음 - 매출은 직접 입력</option>
                </select>
                <small className="field-help">사업장 등록 시 선택한 POS 사용 여부에 따라 매출 입력 방식이 제한됩니다.</small>
                <div className="form-grid"><label>영업 요일<input defaultValue="월~일" /></label><label>영업 시간<input defaultValue="09:00 ~ 22:00" /></label></div>
                <label className="label">홍보용 SNS 링크 <span className="optional-label">선택</span></label><input type="url" value={newBusinessForm.snsUrl} onChange={(event) => setNewBusinessForm((prev) => ({ ...prev, snsUrl: event.target.value }))} placeholder="https://restoreai.store" />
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
              setBusinesses((prev) => [...prev, newBusiness]); setSelectedBusinessId(newBusiness.id); setNewBusinessForm({ name: "새 사업장", registrationNumber: "", representativeName: "", openingDate: "", category: "카페", address: "", usesPos: false, snsUrl: "" }); setBusinessVerification({ status: "idle", result: null }); showMessage("사업장이 등록되었습니다."); go("business-list");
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
                  <InfoTable rows={[["사업장명", selected.name], ["사업자등록번호", selected.registrationNumber], ["업종", selected.category], ["상태", selected.status], ["POS 사용 여부", selected.usesPos ? "사용함 · 매출은 POS 파일 업로드" : "미사용 · 매출은 직접 입력"]]} />
                  <label className="label">주소</label><input value={selected.address} onChange={(event) => setBusinesses((prev) => prev.map((item) => item.id === selected.id ? { ...item, address: event.target.value } : item))} />
                  <label className="label">POS 사용 여부</label>
                  <select value={selected.usesPos ? "yes" : "no"} onChange={(event) => setBusinesses((prev) => prev.map((item) => item.id === selected.id ? { ...item, usesPos: event.target.value === "yes" } : item))}>
                    <option value="yes">사용함 - 매출은 POS 파일 업로드로만 입력</option>
                    <option value="no">사용하지 않음 - 매출은 직접 입력만 허용</option>
                  </select>
                  <small className="field-help">이 설정을 바꾸면 매출 입력 화면과 POS 파일 업로드 접근 권한이 함께 변경됩니다.</small>
                  <label className="label">홍보용 SNS 링크 <span className="optional-label">선택</span></label><input type="url" value={selected.snsUrl || ""} onChange={(event) => setBusinesses((prev) => prev.map((item) => item.id === selected.id ? { ...item, snsUrl: event.target.value } : item))} placeholder="https://" />
                  {selected.snsUrl && <a className="business-sns-link preview" href={selected.snsUrl} target="_blank" rel="noreferrer">등록 링크 미리보기 ↗</a>}
                  <label className="label">영업 시간</label><input defaultValue="09:00 ~ 22:00" />
                  <FooterActions><button className="ghost" onClick={() => { setBusinesses((prev) => prev.map((item) => ({ ...item, representative: item.id === selectedBusinessId }))); showMessage("대표 사업장으로 지정되었습니다."); }}>대표 사업장 지정</button><button className="primary" onClick={() => { showMessage("사업장 정보가 수정되었습니다."); go("business-list"); }}>저장</button></FooterActions>
                </>;
              })()}
            </section>
          </Screen>
        )}

        {page === "ledger-main" && (
          <Screen title="장부 메인" subtitle="기간별 매출, 지출, 손실을 분리해서 조회하고 관리 손익을 확인합니다.">
            <section className="card ledger-filter-bar">
              <input type="date" defaultValue="2026-06-01" />
              <input type="date" defaultValue="2026-06-30" />
              <select><option>전체 거래</option><option>매출</option><option>지출</option></select>
              <select><option>전체 채널</option><option>오프라인</option><option>배달앱</option><option>스마트스토어</option><option>예약 플랫폼</option></select>
              <button className="primary" onClick={() => showMessage("선택한 조건으로 장부를 조회했습니다.")}>조회</button>
            </section>

            <section className="dashboard-kpis">
              <MiniStat label="기간 총 매출" value={`${ledgerPeriodTotals.sales.toLocaleString()}원`} />
              <MiniStat label="기간 총지출" value={`${ledgerPeriodTotals.expense.toLocaleString()}원`} />
              <MiniStat label="기간 총손실" value={`${ledgerPeriodTotals.loss.toLocaleString()}원`} />
              <MiniStat label="관리 손익" value={`${ledgerPeriodTotals.managementProfit.toLocaleString()}원`} />
            </section>

            <div className="grid two">
              <section className="card">
                <div className="section-heading-row simple"><h3>매출 요약</h3></div>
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
              <div className="section-heading-row simple"><h3>최근 장부 내역</h3></div>
              <div className="ledger-separated-preview">
                <LedgerPreviewColumn title="매출" rows={latestSalesTransactions} emptyText="조회된 매출 내역이 없습니다." onClick={() => { goLedger("ledger-sales", "매출"); }} />
                <LedgerPreviewColumn title="지출" rows={latestExpenseTransactions} emptyText="조회된 지출 내역이 없습니다." onClick={() => { goLedger("ledger-expense", "지출"); }} />
                <LedgerPreviewColumn title="손실" rows={latestLossTransactions} emptyText="조회된 손실 내역이 없습니다." onClick={() => { goLedger("ledger-loss", "손실"); }} />
              </div>
            </section>
          </Screen>
        )}

        {["ledger-entry", "ledger-sales", "ledger-expense", "ledger-loss"].includes(page) && (
          <Screen title={`${ledgerTab} 입력·내역`} subtitle={`${ledgerTab} 내역만 따로 입력하고 확인합니다. 장부 메인에서는 매출·지출·손실 요약을 함께 볼 수 있습니다.`}>
            {ledgerTab === "매출" && (
              <section className={`card sales-entry-rule-card ${activeBusinessUsesPos ? "pos" : "manual"}`}>
                <div><b>{activeBusiness?.name}</b><p>{activeBusinessUsesPos ? "POS 사용 사업장입니다. 매출 직접 입력은 막고 POS 매출 파일 업로드만 허용합니다." : "POS 미사용 사업장입니다. POS 파일 업로드는 막고 매출 직접 입력만 허용합니다."}</p></div>
                <button className="primary" onClick={activeBusinessUsesPos ? goPosUpload : goSalesInput}>{activeBusinessUsesPos ? "POS 파일 업로드" : "매출 직접 입력"}</button>
              </section>
            )}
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
                {ledgerTab === "매출" && (
                  <button className="primary" onClick={activeBusinessUsesPos ? goPosUpload : goSalesInput}>{activeBusinessUsesPos ? "POS 매출 파일 업로드" : "매출 입력"}</button>
                )}
                {ledgerTab === "지출" && (
                  <button className="primary" onClick={() => go("expense-input")}>지출 입력</button>
                )}
                {ledgerTab === "손실" && (
                  <button className="primary" onClick={() => setWasteModal({ open: true, mode: "create", wasteId: null })}>손실 입력</button>
                )}
              </div>
            </section>

            <section className="dashboard-kpis">
              <MiniStat label="조회 매출" value={`${ledgerPeriodTotals.sales.toLocaleString()}원`} />
              <MiniStat label="조회 지출" value={`${ledgerPeriodTotals.expense.toLocaleString()}원`} />
              <MiniStat label="조회 손실" value={`${ledgerPeriodTotals.loss.toLocaleString()}원`} />
              <MiniStat label="관리 손익" value={`${ledgerPeriodTotals.managementProfit.toLocaleString()}원`} />
            </section>

            <section className="card ledger-entry-card">
              <div className="section-heading-row ledger-list-heading">
                <div>
                  <h3>{ledgerTab} 내역</h3>
                  <p>{ledgerTab} 항목만 조회됩니다.</p>
                </div>
              </div>
              <div className="responsive-data-table">
                <div className="data-row ledger-transaction-row data-head"><span>날짜</span><span>구분</span><span>항목</span><span>금액</span><span>메모</span><span>입력 방식</span><span></span></div>
                {filteredLedgerTransactions.length === 0 ? <div className="empty-management-state">선택한 기간에 조회되는 장부 내역이 없습니다.</div> : filteredLedgerTransactions.map((item) => (
                  <div className="data-row ledger-transaction-row" key={item.id}>
                    <span>{item.date}</span><span><b className={`ledger-type ${item.type === "매출" ? "sales" : item.type === "손실" ? "loss" : "expense"}`}>{item.type}</b></span><span>{item.category}</span><span className={item.type === "매출" ? "positive-text" : "negative-text"}>{item.type === "매출" ? "+" : "-"}{item.amount.toLocaleString()}원</span><span>{item.memo}</span><span className={`source-tag ${item.source?.includes("파일") ? "pos" : "manual"}`}>{item.source}</span><span className="ledger-row-actions">{item.type === "손실" ? <><button className="ghost small" onClick={() => setWasteModal({ open: true, mode: "edit", wasteId: item.entryId })}>수정</button><button className="danger" onClick={() => { if (window.confirm("선택한 손실 내역을 삭제하시겠습니까?")) setWasteHistory((prev) => prev.filter((waste) => waste.id !== item.entryId)); }}>삭제</button></> : <button className="ghost small" onClick={() => { setSelectedLedgerId(item.entryId); go("ledger-detail"); }}>상세</button>}</span>
                  </div>
                ))}
              </div>
            </section>
          </Screen>
        )}

        {page === "sales-input" && (
          activeBusinessUsesPos ? (
            <Screen title="매출 직접 입력 제한" subtitle={`${activeBusiness?.name || "현재 사업장"}은 POS 사용 사업장으로 설정되어 있습니다.`}>
              <section className="card route-block-card">
                <span className="tag green">POS 사용</span>
                <h3>이 사업장은 매출을 POS 파일 업로드로만 입력합니다.</h3>
                <p>사업장 정보에서 POS 사용 여부가 "사용함"으로 설정되어 있어 직접 매출 입력은 비활성화됩니다. POS에서 내려받은 매출 파일을 업로드해 장부에 반영해 주세요.</p>
                <div className="button-row"><button className="ghost" onClick={() => goLedger("ledger-sales", "매출")}>매출 내역으로</button><button className="primary" onClick={goPosUpload}>POS 매출 파일 업로드</button></div>
              </section>
            </Screen>
          ) : (
            <Screen title="매출 입력" subtitle="POS 미사용 사업장은 판매채널과 결제수단을 선택하고 일일 매출을 직접 입력합니다.">
              <SalesInputForm
                onCancel={() => goLedger("ledger-sales", "매출")}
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
                  goLedger("ledger-sales", "매출");
                }}
              />
            </Screen>
          )
        )}

        {page === "expense-input" && (
          <Screen title="지출 입력" subtitle="지출 카테고리와 고정·변동 유형을 선택하고 반복 지출을 설정합니다.">
            <ExpenseInputForm
              onCancel={() => goLedger("ledger-expense", "지출")}
              onNoExpense={() => goLedger("ledger-expense", "지출")}
              onSave={(data)=>{
                setLedgerEntries((prev)=>prev.map((item)=>item.id===selectedLedgerId?{...item,expense:Number(data.amount)}:item));
                goLedger("ledger-expense", "지출");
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
                <div><small>총 매출</small><b>{(entry?.sales || 0).toLocaleString()}원</b></div>
                <div><small>총지출</small><b>{(entry?.expense || 0).toLocaleString()}원</b></div>
                <div><small>순이익</small><b>{((entry?.sales || 0)-(entry?.expense || 0)).toLocaleString()}원</b></div>
              </section>

              <section className="card">
                <div className="section-heading-row"><h3>매출 상세</h3><div className="button-row"><button className="ghost" onClick={goSalesInput}>수정</button><button className="danger-outline" onClick={()=>showMessage("삭제 사유 입력 후 선택 매출이 삭제됩니다.")}>선택 삭제</button></div></div>
                <div className="ledger-detail-filters"><select><option>전체 판매채널</option><option>오프라인</option><option>배달앱</option></select><select><option>전체 결제수단</option><option>카드</option><option>현금</option></select><input placeholder="상품 또는 카테고리 검색"/></div>
                <AdminSimpleTable rows={[["오프라인","아메리카노","커피","카드","765,000원"],["배달앱","카페라떼","커피","플랫폼 정산","580,000원"],["스마트스토어","원두 500g","상품","카드","500,000원"]]}/>
              </section>

              <section className="card">
                <div className="section-heading-row"><h3>지출 상세</h3><div className="button-row"><button className="ghost" onClick={()=>go("expense-input")}>수정</button><button className="danger-outline" onClick={()=>showMessage("삭제 사유 입력 후 선택 지출이 삭제됩니다.")}>선택 삭제</button></div></div>
                <div className="ledger-detail-filters"><select><option>전체 카테고리</option><option>재료비</option><option>광고비</option></select><select><option>전체 유형</option><option>고정비</option><option>변동비</option></select></div>
                <AdminSimpleTable rows={[["재료비","변동비","원두 및 우유 입고","486,000원"],["광고비","변동비","배달앱 프로모션","150,000원"],["인건비","고정비","일일 인건비","150,000원"]]}/>
              </section>
              <FooterActions><button className="ghost" onClick={()=>goLedger("ledger-sales", "매출")}>매출 입력·내역으로</button><button className="danger-button" onClick={()=>{if(window.confirm("장부 전체를 삭제하면 AI 진단에 혼선이 생길 수 있습니다. 삭제하시겠습니까?")){showMessage("삭제 사유 입력 후 삭제됩니다.")}}}>장부 전체 삭제</button></FooterActions>
            </Screen>
          );
        })()}

        {page === "integration-main" && (
          <Screen title="POS 매출 파일 업로드" subtitle="사업장 POS 사용 여부에 따라 매출 입력 방식을 제한합니다.">
            {activeBusinessUsesPos ? (
              <>
                <section className="card policy-notice">
                  <b>현재 사업장: POS 사용</b>
                  <p>{activeBusiness?.name}은 POS 사용 사업장입니다. 매출 직접 입력은 막고, POS에서 내려받은 엑셀·CSV 파일 업로드만 허용합니다. 업로드 후 컬럼 매핑, 미리보기, 오류 행 검증을 거쳐 장부에 반영합니다.</p>
                </section>
                <div className="integration-card-grid">
                  <article className="integration-card featured"><span>허용</span><h3>POS 매출 파일 업로드</h3><p>날짜, 상품명, 수량, 판매금액, 결제수단이 포함된 POS CSV·엑셀 파일을 장부와 연결합니다.</p><ul><li>직접 매출 입력 비활성화</li><li>업로드 전 컬럼 매핑</li></ul><button className="primary" onClick={goPosUpload}>POS 파일 업로드</button></article>
                  <article className="integration-card"><span>보완</span><h3>배달앱 정산 파일 업로드</h3><p>배달앱에서 내려받은 정산 파일의 매출, 수수료, 광고비를 지출·매출 항목으로 분리합니다.</p><ul><li>수수료와 광고비 구분</li><li>중복 기간 검증</li></ul><button className="primary" onClick={goPosUpload}>정산 파일 업로드</button></article>
                  <article className="integration-card"><span>이력</span><h3>업로드 이력</h3><p>파일명, 반영 기간, 오류 행, 장부 반영 상태를 확인합니다.</p><button className="ghost" onClick={()=>go("integration-history")}>이력 확인</button></article>
                </div>
              </>
            ) : (
              <section className="card route-block-card">
                <span className="tag">POS 미사용</span>
                <h3>이 사업장은 POS 파일 업로드를 사용할 수 없습니다.</h3>
                <p>{activeBusiness?.name}은 POS 미사용 사업장으로 설정되어 있어 POS 매출 파일 업로드가 비활성화됩니다. 매출은 직접 입력 화면에서 등록해 주세요.</p>
                <div className="button-row"><button className="ghost" onClick={() => goLedger("ledger-sales", "매출")}>매출 내역으로</button><button className="primary" onClick={goSalesInput}>매출 직접 입력</button></div>
              </section>
            )}
          </Screen>
        )}

        {page === "delivery-link" && (
          <Screen title="POS 표준 양식 안내" subtitle="POS 사용 사업장에서만 업로드 파일의 컬럼을 장부 항목과 연결합니다.">
            {activeBusinessUsesPos ? (
              <>
                <section className="card">
                  <h3>필수 컬럼</h3>
                  <InfoTable rows={[["판매일시", "판매일시·거래일시·영업일자"], ["상품명", "상품명·메뉴명·품목명"], ["수량", "수량·판매수량"], ["판매금액", "실판매금액·매출금액"], ["주문번호", "영수증번호·거래번호"]]} />
                </section>
                <section className="card">
                  <h3>업로드 처리 흐름</h3>
                  <div className="flow-step done"><b>1</b><span>파일 선택</span></div><div className="flow-step done"><b>2</b><span>컬럼 매핑</span></div><div className="flow-step active"><b>3</b><span>미리보기·오류 행 확인</span></div><div className="flow-step"><b>4</b><span>장부 반영</span></div>
                  <button className="primary" onClick={goPosUpload}>POS 파일 업로드로 이동</button>
                </section>
              </>
            ) : (
              <section className="card route-block-card"><span className="tag">POS 미사용</span><h3>POS 표준 양식 안내가 필요하지 않습니다.</h3><p>현재 사업장은 POS 미사용으로 설정되어 있어 POS 파일 업로드 기능을 사용할 수 없습니다.</p><button className="primary" onClick={goSalesInput}>매출 직접 입력</button></section>
            )}
          </Screen>
        )}

        {page === "delivery-upload" && (
          <Screen title="POS 매출 파일 업로드" subtitle="POS 사용 사업장만 엑셀·CSV 파일을 업로드해 매출을 장부에 반영합니다.">
            {activeBusinessUsesPos ? (
              <>
                <section className="card upload-dropzone"><div className="upload-icon">⇧</div><h3>POS 매출 또는 정산 파일을 올려주세요.</h3><p>CSV 또는 XLSX 파일을 선택해 주세요.</p><button className="ghost" onClick={()=>showMessage("POS 매출 파일이 선택되었습니다.")}>파일 선택</button></section>
                <section className="card"><div className="section-heading-row"><h3>추출 데이터 검증</h3><span className="tag green">컬럼 매핑 완료</span></div><AdminSimpleTable rows={[["반영 기간","2025.05.01 ~ 2025.05.07"],["매출액","4,850,000원"],["수수료","582,000원"],["광고비","310,000원"],["오류 행","0건"]]}/><div className="policy-notice"><b>POS 사용 사업장 매출 입력 기준</b><p>이 사업장은 직접 매출 입력을 사용할 수 없습니다. 동일 기간의 파일은 다시 업로드할 수 없고, 오류 행은 제외한 정상 데이터만 장부에 반영합니다.</p></div><button className="primary" onClick={()=>{setIntegrationHistory(prev=>[{id:`SYNC-${prev.length+1}`,type:"POS 매출 파일",source:"POS CSV 업로드",period:"2025.05.01 ~ 2025.05.07",status:"장부 반영 완료",createdAt:"방금 전"},...prev]);showMessage("검증된 POS 매출 데이터가 장부에 반영되었습니다.");go("integration-history")}}>검증 완료 및 장부 반영</button></section>
              </>
            ) : (
              <section className="card route-block-card"><span className="tag">POS 미사용</span><h3>POS 파일 업로드가 비활성화되어 있습니다.</h3><p>{activeBusiness?.name}은 POS를 사용하지 않는 사업장으로 설정되어 있습니다. 매출은 직접 입력 화면에서 등록해 주세요.</p><div className="button-row"><button className="ghost" onClick={() => goLedger("ledger-sales", "매출")}>매출 내역으로</button><button className="primary" onClick={goSalesInput}>매출 직접 입력</button></div></section>
            )}
          </Screen>
        )}

        {page === "integration-history" && (
          <Screen title="업로드 이력" subtitle="파일 업로드 이력과 장부 반영 상태를 확인합니다.">
            <section className="card responsive-data-table"><div className="data-row integration-row data-head"><span>업로드 유형</span><span>파일 출처</span><span>반영 기간</span><span>상태</span><span>처리 시각</span></div>{integrationHistory.map(item=><div className="data-row integration-row" key={item.id}><span>{item.type}</span><span>{item.source}</span><span>{item.period}</span><span className="positive-text">{item.status}</span><span>{item.createdAt}</span></div>)}</section>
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
            <div className="grid two"><section className="card"><h3>주문 상품</h3><InfoTable rows={[["상품명",subscription.plan],["사업장 수","2개"],["사업장 추가 할인","-10,000원"],["최종 결제 금액",`${subscription.amount.toLocaleString()}원`]]}/></section><section className="card"><h3>결제 수단</h3><label className="check-row"><input type="radio" defaultChecked name="pay"/>신용·체크카드</label><label className="check-row"><input type="radio" name="pay"/>간편결제</label><label className="check-row"><input type="radio" name="pay"/>계좌이체</label><div className="policy-notice"><b>결제 수단 확인</b><p>결제가 완료되면 구독이 시작됩니다.</p></div><button className="primary" onClick={()=>{setSubscription(prev=>({...prev,status:"구독중",startDate:"2025.05.11",endDate:"2025.08.10"}));go("subscription-complete")}}>결제하기</button></section></div>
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
            <section className="card narrow-form"><div className="analysis-alert"><b>예상 환불 금액</b><p>결제 후 5일 이내 서비스 이용이 없는 경우 전액 환불 대상입니다.</p><strong>{subscription.amount.toLocaleString()}원</strong></div><label className="label">취소 사유</label><select><option>서비스를 사용하지 않음</option><option>기능이 부족함</option><option>다른 서비스를 사용함</option><option>기타</option></select><label className="label">상세 사유</label><textarea placeholder="취소 사유를 입력하세요."/><div className="button-row"><button className="ghost" onClick={()=>go("subscription-detail")}>돌아가기</button><button className="danger-button" onClick={()=>{if(window.confirm("구독을 취소하시겠습니까?")){setSubscription(prev=>({...prev,status:"구독취소"}));showMessage("구독이 취소되고 환불 요청이 접수되었습니다.");go("subscription-detail")}}}>구독 취소 및 환불 요청</button></div></section>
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
              <MiniStat label="판매 중인 상품" value={`${products.filter((p) => p.status === "판매 중").length}개`} />
              <MiniStat label="중단 상품" value={`${products.filter((p) => p.status === "판매 중지").length}개`} />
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
                <option>전체</option><option>판매 중</option><option>판매 중지</option>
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
                  <span><button className={`status-toggle ${product.status === "판매 중" ? "on" : ""}`} onClick={() => setProducts((prev) => prev.map((item) => item.id === product.id ? { ...item, status: item.status === "판매 중" ? "판매 중지" : "판매 중" } : item))}>{product.status}</button></span>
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
                {[["샷 추가","500원"],["디카페인 변경","700원"],["두유 변경","800원"]].map(([n,p]) => <div className="management-row" key={n}><div><b>{n}</b><small>추가 금액 {p}</small></div><button className="ghost small" onClick={() => showMessage("옵션 수정 입력창을 엽니다.")}>수정</button></div>)}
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
          <Screen title="장부 손실 관리" subtitle="폐기 등 운영 손실을 장부의 손실 내역으로 관리합니다.">
            <div className="page-action-header">
              <div />
              <div className="button-row">
                <button className="ghost" onClick={() => setWasteReasonModalOpen(true)}>폐기 사유 관리</button>
                <button className="primary" onClick={() => setWasteModal({ open: true, mode: "create", wasteId: null })}>손실 등록</button>
              </div>
            </div>

            <section className="summary-card-grid three-cards">
              <MiniStat label="총 폐기 건수" value={`${wasteHistory.length}건`} />
              <MiniStat label="총 폐기 수량" value={`${wasteHistory.reduce((sum, waste) => sum + Number(waste.quantity || 0), 0).toLocaleString()}`} />
              <MiniStat label="총 손실 금액" value={`${wasteHistory.reduce((sum, waste) => sum + Number(waste.cost || 0), 0).toLocaleString()}원`} />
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
                <span>일자</span><span>품목명</span><span>수량</span><span>단위 원가</span><span>손실 금액</span><span>사유</span><span>관리</span>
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
          <Screen title="손실 등록" subtitle="폐기 수량과 원가를 입력하면 손실 금액을 계산합니다.">
            <WasteEditor onCancel={() => go("waste-list")} onSave={(item) => { setWasteHistory(prev => [{...item, id:`WASTE-${prev.length+1}`}, ...prev]); go("waste-list"); }} />
          </Screen>
        )}

        {page === "waste-stats" && (
          <Screen title="손실 통계 및 분석" subtitle="반복 폐기 품목과 기간별 추이를 확인합니다.">
            <div className="grid two">
              <section className="card">
                <h3>품목별 폐기 현황</h3>
                {[["우유","52,200원","72%"],["딸기","60,000원","85%"],["케이크","23,400원","45%"]].map(([n,c,w]) => <div className="stat-bar-row" key={n}><span>{n}</span><div><i style={{width:w}}/></div><b>{c}</b></div>)}
              </section>
              <section className="card">
                <h3>AI 손실 분석</h3>
                <div className="analysis-alert high"><b>고위험 품목: 딸기</b><p>최근 4주 연속 폐기되었으며 판매량 대비 발주량이 높습니다.</p></div>
                <div className="analysis-alert"><b>재고 거래 추천</b><p>폐기 가능성이 높은 바닐라 시럽을 거래 게시글로 등록해 보세요.</p><button className="ghost" onClick={() => { window.location.href = "/community"; }}>재고 거래 커뮤니티로 이동</button></div>
              </section>
            </div>
          </Screen>
        )}

        {page === "trade-list" && (
          <Screen title="재고 거래 게시글" subtitle="요청·제공 글을 검색하고 가까운 사업장 순으로 확인합니다.">
            <section className="card trade-toolbar"><input placeholder="품목명 검색"/><select><option>전체 유형</option><option>요청</option><option>제공</option></select><select><option>전체 상태</option><option>모집 중</option><option>예약 중</option></select><button className="primary" onClick={() => go("trade-register")}>게시글 등록</button></section>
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
                ["매출 파일T-101", "광고성 게시글 신고", "검토 필요"],
                ["COMMENT-77", "욕설 포함 댓글", "처리 대기"],
                ["매출 파일T-98", "중복 게시글", "처리 완료"],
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
              <p>필요하면 이후 장부, 상품 관리 화면까지 같은 방식으로 확장할 수 있습니다.</p>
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
            <div className="crud-modal-header"><div><small>장부 손실</small><h2>{wasteModal.mode === "create" ? "손실 등록" : "손실 수정"}</h2></div><button onClick={() => setWasteModal({ open: false, mode: "create", wasteId: null })}>×</button></div>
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
                <small>실행 과제 배치</small>
                <h2>{assignmentModal.date}</h2>
                <p>
                  {assignmentTaskGroup.title} 추천 항목 중 이 구간에 포함할 실행 과제를 선택하세요.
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
  return <div className="grid two"><section className="card"><h3>일일 매출</h3><label className="label">날짜</label><input type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})}/><label className="label">총 매출</label><input type="number" value={form.totalSales} onChange={e=>setForm({...form,totalSales:e.target.value})}/><label className="label">판매채널</label><div className="chip-row">{["오프라인","배달앱","스마트스토어","예약 플랫폼"].map(channel=><button type="button" className={`chip ${form.channel===channel?"active":""}`} key={channel} onClick={()=>setForm({...form,channel})}>{channel}</button>)}</div><label className="label">결제수단</label><select value={form.payment} onChange={e=>setForm({...form,payment:e.target.value})}><option>카드</option><option>현금</option><option>계좌이체</option><option>플랫폼 정산</option></select><label className="label">메모</label><textarea value={form.memo} onChange={e=>setForm({...form,memo:e.target.value})}/></section><section className="card"><div className="section-heading-row"><h3>상품별 상세 매출</h3><button className="ghost" onClick={()=>window.alert("상품 입력 행을 추가합니다.")}>상품 추가</button></div><label className="label">상품 카테고리</label><select value={form.category} onChange={e=>setForm({...form,category:e.target.value})}><option>커피</option><option>디저트</option><option>상품</option><option>직접 추가</option></select><label className="label">상품명</label><input value={form.product} onChange={e=>setForm({...form,product:e.target.value})}/><label className="label">상품 판매액</label><input type="number" value={form.productSales} onChange={e=>setForm({...form,productSales:e.target.value})}/>{Number(form.totalSales)!==Number(form.productSales)&&<div className="analysis-alert high"><b>총 매출과 상품 판매 합계가 일치하지 않습니다.</b><p>진단 결과에 반영되는 매출 기준이 달라질 수 있으니 다시 확인하세요.</p></div>}<FooterActions><button className="ghost" onClick={onCancel}>취소</button><button className="ghost" onClick={()=>{if(Number(form.totalSales)<=0)return window.alert("총 매출을 입력하세요.");onSaveOnly(form)}}>매출만 저장하고 완료</button><button className="primary" onClick={()=>{if(Number(form.totalSales)<=0)return window.alert("총 매출을 입력하세요.");onNext(form)}}>저장 후 지출 입력</button></FooterActions></section></div>;
}

function ExpenseInputForm({ onCancel, onSave, onNoExpense }) {
  const [form,setForm]=useState({date:"2025-05-11",amount:620000,category:"재료비",costType:"변동비",memo:"",recurring:false,recurringName:"우유 정기 발주",frequency:2,startDate:"2025-05-11",endDate:"2025-06-30"});
  return <div className="grid two"><section className="card"><h3>지출 기본 정보</h3><label className="label">날짜</label><input type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})}/><label className="label">지출 금액</label><input type="number" value={form.amount} onChange={e=>setForm({...form,amount:e.target.value})}/><label className="label">지출 카테고리</label><select value={form.category} onChange={e=>setForm({...form,category:e.target.value})}><option>임대료</option><option>인건비</option><option>재료비</option><option>광고비</option><option>수수료</option><option>직접 추가</option></select><label className="label">비용 유형</label><div className="chip-row">{["고정비","변동비"].map(type=><button type="button" className={`chip ${form.costType===type?"active":""}`} key={type} onClick={()=>setForm({...form,costType:type})}>{type}</button>)}</div><label className="label">메모</label><textarea value={form.memo} onChange={e=>setForm({...form,memo:e.target.value})}/></section><section className="card"><label className="check-row"><input type="checkbox" checked={form.recurring} onChange={e=>setForm({...form,recurring:e.target.checked})}/>반복 지출로 등록</label>{form.recurring&&<div className="recurring-box"><label className="label">추가 지출명</label><input value={form.recurringName} onChange={e=>setForm({...form,recurringName:e.target.value})}/><label className="label">일주일 반복 횟수</label><input type="number" value={form.frequency} onChange={e=>setForm({...form,frequency:e.target.value})}/><div className="form-grid"><label>시작일<input type="date" value={form.startDate} onChange={e=>setForm({...form,startDate:e.target.value})}/></label><label>종료일<input type="date" value={form.endDate} onChange={e=>setForm({...form,endDate:e.target.value})}/></label></div></div>}<FooterActions><button className="ghost" onClick={onCancel}>취소</button><button className="ghost" onClick={onNoExpense}>오늘 지출 없음</button><button className="primary" onClick={()=>{if(Number(form.amount)<=0)return window.alert("지출 금액을 입력하세요.");onSave(form)}}>지출 저장</button></FooterActions></section></div>;
}

function LedgerPreviewColumn({ title, rows, emptyText, onClick }) {
  return (
    <article className="ledger-preview-column">
      <div className="ledger-preview-head">
        <b>{title}</b>
        <button className="ghost small" onClick={onClick}>전체 보기</button>
      </div>
      <div className="ledger-preview-list">
        {rows.length === 0 ? <p className="muted">{emptyText}</p> : rows.map((row) => (
          <div key={row.id}>
            <span>{row.date}</span>
            <b className={row.type === "매출" ? "positive-text" : "negative-text"}>{row.type === "매출" ? "+" : "-"}{row.amount.toLocaleString()}원</b>
            <small>{row.memo}</small>
          </div>
        ))}
      </div>
    </article>
  );
}

function LedgerActionTable({ rows, onEdit }) {
  return (
    <div className="ledger-action-table">
      {rows.map((row, index) => (
        <div className="ledger-action-row" key={`${row.join("-")}-${index}`}>
          <div className="ledger-action-values">{row.map((cell, i) => <span key={i}>{cell}</span>)}</div>
          <div className="ledger-row-actions">
            <button onClick={() => window.alert("상세 내역을 확인합니다.")}>상세</button>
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
      <div className="crud-modal-header"><div><small>장부 손실</small><h2>손실 사유 관리</h2></div><button onClick={onClose}>×</button></div>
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
    status: initialProduct?.status || "판매 중",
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
          <option>판매 중</option><option>판매 중지</option>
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
  return <div className="grid two"><section className="card"><label className="label">손실일</label><input type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})}/><label className="label">품목</label><input value={form.item} onChange={e=>setForm({...form,item:e.target.value})}/><div className="form-grid"><label>수량<input type="number" value={form.quantity} onChange={e=>setForm({...form,quantity:e.target.value})}/></label><label>단위<select value={form.unit} onChange={e=>setForm({...form,unit:e.target.value})}><option>L</option><option>개</option><option>팩</option><option>병</option></select></label></div><label className="label">단위 원가</label><input type="number" value={form.unitCost} onChange={e=>setForm({...form,unitCost:e.target.value})}/><label className="label">사유</label><select value={form.reason} onChange={e=>setForm({...form,reason:e.target.value})}>{reasons.map((reason) => <option key={reason}>{reason}</option>)}</select></section><section className="card"><h3>손실 금액</h3><div className="waste-cost-result"><small>{form.quantity}{form.unit} × {Number(form.unitCost).toLocaleString()}원</small><strong>{cost.toLocaleString()}원</strong></div><FooterActions><button className="ghost" onClick={onCancel}>취소</button><button className="primary" onClick={()=>onSave({...form,quantity:Number(form.quantity),cost})}>등록</button></FooterActions></section></div>;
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
      <button className="primary" onClick={() => window.alert("검색 조건을 적용했습니다.")}>검색</button>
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
    ["생성 조건", "기간과 방향 선택"],
    ["추천 과제 선택", "실제로 수행할 항목 선택"],
    ["주간 계획 다듬기", "목표·완료 기준 확인"],
    ["미리보기·저장", "주간 과제 저장"],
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
  const weekTasks = [tasks[0], tasks[1], tasks[2], tasks[3]].filter(Boolean);
  if (format === "2주차 단위") {
    return [
      {
        key: "recommend-period1",
        title: "1~2주차",
        period: "2026.06.03 ~ 2026.06.16",
        goal: "메뉴별 기록 기준과 확인 대상 항목을 정리합니다.",
        tasks: weekTasks.slice(0, 2),
      },
      {
        key: "recommend-period2",
        title: "3~4주차",
        period: "2026.06.17 ~ 2026.06.30",
        goal: "채널별 정산 항목과 다음 달 확인 기준을 정리합니다.",
        tasks: weekTasks.slice(2, 4),
      },
    ];
  }

  return [
    {
      key: "recommend-week1",
      title: "1주차",
      period: "2026.06.03 ~ 2026.06.09",
      goal: "메뉴별 기록 기준을 맞춥니다.",
      tasks: weekTasks.slice(0, 1),
    },
    {
      key: "recommend-week2",
      title: "2주차",
      period: "2026.06.10 ~ 2026.06.16",
      goal: "진단에서 확인된 메뉴별 항목과 손실/취소/미사용 항목을 구분합니다.",
      tasks: weekTasks.slice(1, 2),
    },
    {
      key: "recommend-week3",
      title: "3주차",
      period: "2026.06.17 ~ 2026.06.23",
      goal: "채널별 정산 항목과 내부 기록의 처리 상태를 같은 기준으로 봅니다.",
      tasks: weekTasks.slice(2, 3),
    },
    {
      key: "recommend-week4",
      title: "4주차",
      period: "2026.06.24 ~ 2026.06.30",
      goal: "이번 달에 확인된 항목과 미확인 항목을 나누고 다음 달 확인 기준을 정합니다.",
      tasks: weekTasks.slice(3, 4),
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
          {emptyGroups.map((group) => group.title).join(", ")}에 선택한 실행 과제가 없습니다.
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
    "06.03 (수)", "06.04 (목)", "06.05 (금)", "06.06 (토)", "06.07 (일)", "06.08 (월)", "06.09 (화)",
    "06.10 (수)", "06.11 (목)", "06.12 (금)", "06.13 (토)", "06.14 (일)", "06.15 (월)", "06.16 (화)",
    "06.17 (수)", "06.18 (목)", "06.19 (금)", "06.20 (토)", "06.21 (일)", "06.22 (월)", "06.23 (화)",
    "06.24 (수)", "06.25 (목)", "06.26 (금)", "06.27 (토)", "06.28 (일)", "06.29 (월)", "06.30 (화)",
  ];
  if (format === "2주차 단위") {
    return [
      { key: "period1", title: "1~2주차", period: "2026.06.03 ~ 2026.06.16", days: allDays.slice(0, 14) },
      { key: "period2", title: "3~4주차", period: "2026.06.17 ~ 2026.06.30", days: allDays.slice(14, 28) },
    ];
  }
  return [0, 1, 2, 3].map((index) => ({
    key: `week${index + 1}`,
    title: `${index + 1}주차`,
    period: [
      "2026.06.03 ~ 2026.06.09",
      "2026.06.10 ~ 2026.06.16",
      "2026.06.17 ~ 2026.06.23",
      "2026.06.24 ~ 2026.06.30",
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
                        + 실행 과제 선택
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

function getWeeklyCompletionCriteria(task) {
  if (task.completion) return task.completion;
  if (task.title.includes("폐기") || task.category.includes("재고")) return "폐기 손실 상위 품목과 처리 상태를 정리";
  if (task.title.includes("원가") || task.title.includes("저수익")) return "확인 대상 상품과 기준 수치를 기록";
  if (task.category.includes("분석")) return "확인 지표를 장부에 기록";
  return "이번 주 안에 실행 여부와 다음 확인 항목을 기록";
}

function getWeeklyCheckMetric(task) {
  if (task.metric) return task.metric;
  if (task.title.includes("폐기") || task.category.includes("재고")) return "폐기 손실액 · 폐기 수량";
  if (task.title.includes("원가") || task.title.includes("저수익")) return "상품별 판매액";
  return task.expected;
}

function PlanWeekAccordions({ format, tasks, completedTaskIds = [], onToggleComplete, mode }) {
  const [opened, setOpened] = useState(() => new Set(["recommend-week1", "recommend-period1"]));
  const groups = getRecommendedTaskGroups(format, recommendedTasksSeed);
  const selectedIds = new Set(tasks.map((task) => task.id));
  const toggle = (key) => setOpened((prev) => {
    const next = new Set(prev);
    next.has(key) ? next.delete(key) : next.add(key);
    return next;
  });

  return (
    <div className="week-accordion-list weekly-plan-list">
      {groups.map((group) => {
        const displayTasks = group.tasks.filter((task) => selectedIds.has(task.id));
        const isOpen = opened.has(group.key);
        const completedCount = displayTasks.filter((task) => completedTaskIds.includes(task.id)).length;
        return (
          <section className="week-accordion" key={group.key}>
            <button className="week-accordion-header" onClick={() => toggle(group.key)}>
              <span>
                <b>{group.title}</b>
                <small>{group.period}</small>
                <em className="week-goal">목표: {group.goal}</em>
              </span>
              <span className="week-count">선택 {displayTasks.length}개 · 완료 {completedCount}개 · {isOpen ? "접기 ▲" : "펼치기 ▼"}</span>
            </button>
            {isOpen && (
              <div className="week-task-table weekly-task-table">
                <div className="week-task-row head">
                  <span>주간 실행 과제</span><span>완료 기준</span><span>확인 지표</span><span>{mode === "preview" ? "예상 효과" : "상태"}</span>
                </div>
                {displayTasks.length === 0 ? (
                  <div className="week-empty">이 주차에 선택된 실행 과제가 없습니다.</div>
                ) : displayTasks.map((task) => (
                  <div className="week-task-row" key={task.id}>
                    <span><b>{task.title}</b><small>{task.description}</small></span>
                    <span>{getWeeklyCompletionCriteria(task)}</span>
                    <span>{getWeeklyCheckMetric(task)}</span>
                    {mode === "preview" ? (
                      <span>{task.expected}</span>
                    ) : (
                      <label className="complete-control">
                        <input type="checkbox" checked={completedTaskIds.includes(task.id)} onChange={() => onToggleComplete?.(task.id)} />
                        {completedTaskIds.includes(task.id) ? "완료" : "진행 중"}
                      </label>
                    )}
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
