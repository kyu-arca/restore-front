import { performanceResults, performanceTrackingResultDummy } from "./performanceMockData";
import PerformanceResultView from "./PerformanceResultView";

export default function PerformanceDetailPage({ ctx }) {
  const {
    page,
    Screen,
    FooterActions,
    go,
    selectedPerformanceResultId,
  } = ctx;

  if (page !== "performance-detail") return null;

  const result = performanceResults.find((item) => item.performance_tracking_id === selectedPerformanceResultId) || performanceTrackingResultDummy;

  return (
    <Screen
      className="performance-screen performance-detail-screen"
      title="성과추적 상세"
      subtitle="저장된 성과추적 결과를 실행계획 목표 지표, AI 판단, 화면용 JSON 기준으로 다시 확인합니다."
    >
      <PerformanceResultView
        result={result}
        footerActions={(
          <FooterActions>
            <button className="ghost" type="button" onClick={() => go("performance-history")}>성과추적 이력 목록으로</button>
            <button className="ghost" type="button" onClick={() => go("plan-history-detail")}>연결 실행계획 보기</button>
            <button className="primary" type="button" onClick={() => go("diagnosis-result")}>연결 진단 보기</button>
          </FooterActions>
        )}
      />
    </Screen>
  );
}
