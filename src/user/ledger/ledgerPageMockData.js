export const ledgerTypeMeta = {
  "매출": { tone: "sales", label: "매출", unit: "원", icon: "payments", amountLabel: "총 매출", countLabel: "매출 건수", avgLabel: "평균 매출", topLabel: "최고 매출일", ratioLabel: "입력 방식" },
  "지출": { tone: "expense", label: "지출", unit: "원", icon: "receipt_long", amountLabel: "총 지출", countLabel: "지출 건수", avgLabel: "평균 지출", topLabel: "가장 큰 지출", ratioLabel: "매출 대비" },
  "손실": { tone: "loss", label: "손실", unit: "원", icon: "inventory", amountLabel: "총 손실", countLabel: "손실 건수", avgLabel: "평균 손실", topLabel: "가장 큰 손실", ratioLabel: "매출 대비" },
};

export const ledgerMainPageMockData = {
  ledgerTypeMeta,
};
