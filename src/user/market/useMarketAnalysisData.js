import { useMemo } from "react";
import { businessPerformancePreview, marketBenchmarkPreview, marketQuarterOptions } from "../common/publicApiCatalog";
import { businessPerformanceByBusinessId } from "../performance/performanceMockData";
import { formatKoreanCurrency, signedPercent, signedPoint } from "../ledger/ledgerMockData";
import { comparisonStatus, marketData } from "./marketMockData";

export default function useMarketAnalysisData({ activeBusiness, marketLastQuery, marketPeriod }) {
  const marketSelectedPeriodOption = marketQuarterOptions.find((item) => item.label === marketLastQuery.period) || marketQuarterOptions[1];
  const marketCurrentPeriodOption = marketQuarterOptions.find((item) => item.label === marketPeriod) || marketQuarterOptions[1];
  const marketAnalysisPeriodLabel = marketSelectedPeriodOption?.periodLabel || "최신 제공 분기 기준";
  const marketLatestQuarterLabel = marketSelectedPeriodOption?.latestQuarter || "2025년 4분기";
  const activeBusinessPerformance = businessPerformanceByBusinessId[activeBusiness?.id]?.[marketLastQuery.period]
    || businessPerformanceByBusinessId[activeBusiness?.id]?.["최근 6개월"]
    || businessPerformanceByBusinessId[activeBusiness?.id]?.["최근 3개월"]
    || businessPerformancePreview[marketLastQuery.period]
    || businessPerformancePreview["최근 2분기"]
    || businessPerformancePreview["최근 6개월"]
    || businessPerformancePreview["최근 3개월"];
  const activeMarketGroup = marketBenchmarkPreview["행정동"];
  const activeMarketBenchmark = activeMarketGroup.periods[marketLastQuery.period]
    || activeMarketGroup.periods["최근 2분기"]
    || activeMarketGroup.periods["최근 1분기"];
  const marketPeriodMonths = (marketSelectedPeriodOption?.quarters || 2) * 3;

  const marketComparisonRows = useMemo(() => {
    const salesDiff = (activeBusinessPerformance.monthlySales - activeMarketBenchmark.monthlySalesPerStore) / activeMarketBenchmark.monthlySalesPerStore * 100;
    const ticketDiff = (activeBusinessPerformance.averageTicket - activeMarketBenchmark.averageTicket) / activeMarketBenchmark.averageTicket * 100;
    const weekdayDiff = activeBusinessPerformance.weekdaySalesShare - activeMarketBenchmark.weekdaySalesShare;
    const weekendDiff = activeBusinessPerformance.weekendSalesShare - activeMarketBenchmark.weekendSalesShare;
    const lunchDiff = activeBusinessPerformance.lunchSalesShare - activeMarketBenchmark.lunchSalesShare;
    const eveningDiff = activeBusinessPerformance.eveningSalesShare - activeMarketBenchmark.eveningSalesShare;

    return [
      { label: "점포당 월매출", mine: formatKoreanCurrency(activeBusinessPerformance.monthlySales), area: formatKoreanCurrency(activeMarketBenchmark.monthlySalesPerStore), diff: signedPercent(salesDiff), status: comparisonStatus(salesDiff, 3), basis: "분기 추정매출 ÷ 영업점포" },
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
      { label: "손실률", value: `${wasteRate.toFixed(2)}%`, note: "손실 금액 ÷ 매출", source: "내 손실·장부" },
      { label: "임차료 부담률", value: `${rentRatio.toFixed(1)}%`, note: "월 임차료 ÷ 월매출", source: "내 지출·장부" },
    ];
  }, [activeBusinessPerformance, marketPeriodMonths]);

  const marketComparisonInsights = useMemo(() => {
    const sales = marketComparisonRows.find((item) => item.label === "점포당 월매출");
    const weekday = marketComparisonRows.find((item) => item.label === "평일 매출 비중");
    const lunch = marketComparisonRows.find((item) => item.label === "점심 매출 비중");
    return [
      { level: sales?.status === "good" ? "positive" : "attention", title: sales?.status === "good" ? "매출 규모는 업종 점포당 추정치보다 높습니다." : "매출 규모가 업종 점포당 추정치보다 낮습니다.", body: `분석 기준 기간은 ${marketAnalysisPeriodLabel}입니다. 내 가게 월평균 매출은 ${sales?.mine}, 동일 업종 점포당 추정치는 ${sales?.area}입니다.` },
      { level: weekday?.status === "warning" ? "attention" : "positive", title: weekday?.status === "warning" ? "평일 수요 활용이 상대적으로 약합니다." : "평일 매출 구성이 상권 흐름과 비슷합니다.", body: `평일 매출 비중 차이는 ${weekday?.diff}입니다. 직장인구가 많은 지역이므로 평일 점심·퇴근 시간대 상품 구성을 우선 확인할 수 있습니다.` },
      { level: lunch?.status === "warning" ? "attention" : "info", title: lunch?.status === "warning" ? "점심 생활인구 대비 매출 전환 여지가 있습니다." : "점심 시간대 매출 비중이 상권 기준과 유사합니다.", body: `11~14시 내 가게 매출 비중은 ${lunch?.mine}, 상권 업종 기준은 ${lunch?.area}입니다.` },
      { level: "info", title: `공공 API 제공 지역 단위 기준으로 동일·유사 업종 ${activeMarketGroup.sameCategoryStores}개가 확인됩니다.`, body: `최근 기준 개업 ${activeMarketGroup.openingStores}개, 폐업 ${activeMarketGroup.closingStores}개입니다.` },
    ];
  }, [marketComparisonRows, activeMarketGroup, marketAnalysisPeriodLabel]);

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

  return {
    activeBusinessPerformance,
    activeMarketBenchmark,
    activeMarketGroup,
    marketAnalysisPeriodLabel,
    marketComparisonInsights,
    marketComparisonRows,
    marketComparisonSummary,
    marketCurrentPeriodOption,
    marketDayComparison,
    marketInternalMetrics,
    marketLatestQuarterLabel,
    marketPeriodMonths,
    marketSelectedPeriodOption,
    marketStoreStats,
    marketSummaryCards,
    marketTimeOpportunity,
  };
}
