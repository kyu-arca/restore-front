import { getLedgerPeriodRanges } from "../../common/dateRangeUtils";

export const ownerWorkspaceNavItems = [
  ["dashboard", "대시보드", "grid_view"],
  ["ledger", "장부", "▣"],
  ["market", "상권 분석", "▥"],
];

export const ledgerPeriodRanges = getLedgerPeriodRanges();

export const defaultProductCategories = ["커피", "논커피", "디저트", "시즌 메뉴"];
export const defaultProductIngredients = ["원두", "우유", "시럽", "생크림", "딸기"];
export const defaultExpenseCategories = ["임대료", "인건비", "재료비", "광고비", "플랫폼 수수료", "공과금"];
export const defaultWasteReasons = ["유통기한 만료", "파손", "품질 저하", "판매 부진", "보관 오류"];
