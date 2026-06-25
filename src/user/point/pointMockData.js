export { formatKoreanCurrency } from "../ledger/ledgerMockData";

export const pointHistoryRows = [
  { at: "2026.06.18 10:20", user: " ", type: "충전", amount: "+30,000P", feature: "포인트 충전", reason: "카드 결제", balance: "42,000P" },
  { at: "2026.06.16 14:05", user: "리본카페 연남점", type: "사용", amount: "-5,000P", feature: "AI 진단", reason: "운영 손실 확인", balance: "12,000P" },
  { at: "2026.06.02 09:30", user: " ", type: "관리자 조정", amount: "+2,000P", feature: "운영 보정", reason: "테스트 보정 지급", balance: "17,000P" },
  { at: "2026.05.29 18:20", user: " ", type: "환불", amount: "-10,000P", feature: "포인트 환불", reason: "사용자 요청 환불", balance: "15,000P" },
  { at: "2026.05.28 13:00", user: "리본베이커리 건대점", type: "사용", amount: "-5,000P", feature: "AI 진단", reason: "광고비와 예약채널 비교", balance: "25,000P" },
  { at: "2026.05.03 11:30", user: "리본카페 연남점", type: "사용", amount: "-5,000P", feature: "AI 진단", reason: "정산 항목 누락 확인", balance: "30,000P" },
];

export const diagnosisPointUses = [
  { at: "2026.06.16", purpose: "운영 손실 확인", point: "5,000P", status: "진단 완료" },
  { at: "2026.05.28", purpose: "광고비와 예약채널 비교", point: "5,000P", status: "진단 완료" },
  { at: "2026.05.03", purpose: "정산 항목 누락 확인", point: "5,000P", status: "진단 완료" },
];
