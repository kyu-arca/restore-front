export const pointSummary = {
  totalCharged: 48620000,
  usedForDiagnosis: 12450000,
  diagnosisCount: 2490,
  refundAmount: 1840000,
};

export const pointRows = [
  { at: "2026.06.18 10:20", member: "리본사장", business:"-", type: "충전", point: "+30,000P", feature: "포인트 충전", reason: "카드 결제", balance: "42,000P" },
  { at: "2026.06.17 16:40", member: "리본사장", business:"리본카페 연남점", type: "사용", point: "-5,000P", feature: "AI 진단", reason: "리본카페 연남점 6월 진단", balance: "12,000P" },
  { at: "2026.06.16 14:05", member: "드듬준", business:"리본카페 연남점", type: "사용", point: "-5,000P", feature: "AI 진단", reason: "6월 AI 진단 요청", balance: "12,000P" },
  { at: "2026.06.12 09:30", member: "꽃길대표", business:"-", type: "충전", point: "+20,000P", feature: "포인트 충전", reason: "카드 결제", balance: "15,000P" },
  { at: "2026.06.02 09:30", member: "꽃길대표", business:"-", type: "관리자 조정", point: "+2,000P", feature: "운영 보정", reason: "테스트 보정", balance: "17,000P" },
  { at: "2026.05.29 18:20", member: "살롱봄", business:"-", type: "환불", point: "-10,000P", feature: "포인트 환불", reason: "사용자 요청", balance: "15,000P" },
  { at: "2026.05.22 11:11", member: "살롱봄", business:"헤어살롱 마포점", type: "사용", point: "-5,000P", feature: "AI 진단", reason: "매출 감소 진단", balance: "25,000P" },
  { at: "2026.05.18 13:05", member: "리본사장", business:"리본베이커리 건대점", type: "사용", point: "-5,000P", feature: "AI 진단", reason: "리본베이커리 건대점 메뉴 진단", balance: "17,000P" },
];

export const monthlyPointUsage = [
  ["1월", 184],
  ["2월", 238],
  ["3월", 259],
  ["4월", 276],
  ["5월", 301],
  ["6월", 318],
];

export const adminPaymentRows = [
  { at: "2026.06.18 10:20", member: "리본사장", business: "-", method: "신한카드", amount: "30,000원", points: "+30,000P", status: "결제 완료", orderId: "ADM-ORD-001" },
  { at: "2026.06.14 12:37", member: "드듬준", business: "리본카페 연남점", method: "카카오페이", amount: "50,000원", points: "+50,000P", status: "결제 완료", orderId: "ADM-ORD-002" },
  { at: "2026.06.11 09:22", member: "꽃길대표", business: "-", method: "무통장입금", amount: "10,000원", points: "+10,000P", status: "입금 확인중", orderId: "ADM-ORD-003" },
  { at: "2026.05.29 18:20", member: "살롱봄", business: "헤어살롱 마포점", method: "신한카드", amount: "20,000원", points: "+20,000P", status: "결제 취소", orderId: "ADM-ORD-004" },
];

export const paymentSummary = {
  totalPaymentAmount: 11000000,
  totalChargedPoints: 11000000,
  completedCount: 2,
  refundCount: 1,
  cancelledCount: 1,
  averagePaymentAmount: 2750000,
};
