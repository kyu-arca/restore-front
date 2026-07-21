export const MARGIN_GUIDE_ITEMS = [
  {
    title: "마진율 계산 기준",
    description: "(판매가 - 현재 원가) ÷ 판매가 × 100으로 계산합니다.",
  },
  {
    title: "권장 판매가 계산",
    description:
      "현재 원가를 기준으로 목표 마진율을 충족하도록 계산한 뒤 100원 단위로 올림합니다.",
  },
  {
    title: "실제 저장 시점",
    description:
      "STEP 1은 미리보기이며, STEP 2에서 조정 목록에 추가한 상품만 저장할 때 판매가가 변경됩니다.",
  },
];

export const calculateMargin = (costPrice, targetRate) => {
  const cost = Number(costPrice) || 0;
  const rate = Number(targetRate) || 0;
  const price = Math.ceil(cost / (1 - rate / 100) / 100) * 100;
  const marginAmount = price - cost;
  const actualMarginRate =
    price > 0 ? Number(((marginAmount / price) * 100).toFixed(2)) : 0;

  return { price, marginAmount, actualMarginRate };
};
