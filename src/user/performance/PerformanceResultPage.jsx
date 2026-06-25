import { performanceResults, performanceTrackingResultDummy } from "./performanceMockData";
import PerformanceResultView from "./PerformanceResultView";

export default function PerformanceResultPage({ ctx }) {
  const {
    page,
    Screen,
    FooterActions,
    go,
    selectedPerformanceResultId,
  } = ctx;

  if (page !== "performance-result") return null;

  const result = performanceResults.find((item) => item.performance_tracking_id === selectedPerformanceResultId) || performanceTrackingResultDummy;

  return (
    <Screen
      className="performance-screen performance-result-screen"
      title="성과추적 결과"
      subtitle="선택한 실행계획의 목표와 연결된 지표가 실행 이후 어떻게 변했는지 확인합니다. 단독 효과로 단정하지 않습니다."
    >
      <PerformanceResultView
        result={result}
        footerActions={(
          <FooterActions>
            <button className="ghost" type="button" onClick={() => go("performance")}>성과추적 목록으로</button>
            <button className="ghost" type="button" onClick={() => go("performance-history")}>성과추적 이력 보기</button>
            <button className="primary" type="button" onClick={() => go("performance")}>다른 계획 추적하기</button>
          </FooterActions>
        )}
      />
    </Screen>
  );
}
