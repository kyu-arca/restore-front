import { useMemo } from "react";
import { marketQuarterOptions } from "../common/publicApiCatalog";

export default function useMarketAnalysisData({ marketLastQuery, marketPeriod }) {
  const marketSelectedPeriodOption = marketQuarterOptions.find((item) => item.label === marketLastQuery.period)
    || marketQuarterOptions[0];
  const marketCurrentPeriodOption = marketQuarterOptions.find((item) => item.label === marketPeriod)
    || marketQuarterOptions[0];

  const marketComparisonRows = useMemo(() => [], []);
  const marketComparisonSummary = useMemo(() => ({ good: 0, warning: 0, different: 0 }), []);

  return {
    activeBusinessPerformance: null,
    activeMarketBenchmark: null,
    activeMarketGroup: null,
    marketAnalysisPeriodLabel: marketSelectedPeriodOption?.periodLabel || "최신 제공 분기 기준",
    marketComparisonInsights: [],
    marketComparisonRows,
    marketComparisonSummary,
    marketCurrentPeriodOption,
    marketDayComparison: [],
    marketInternalMetrics: [],
    marketLatestQuarterLabel: marketSelectedPeriodOption?.latestQuarter || "최신 제공 분기",
    marketPeriodMonths: (marketSelectedPeriodOption?.quarters || 1) * 3,
    marketSelectedPeriodOption,
    marketStoreStats: [],
    marketSummaryCards: [],
    marketTimeOpportunity: [],
  };
}
