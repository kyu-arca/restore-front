import { useEffect, useState } from "react";
import { getPerformanceTrackingResult } from "./performanceApi";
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
  const [result, setResult] = useState(performanceTrackingResultDummy);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (page !== "performance-result" || !selectedPerformanceResultId) return undefined;

    let stopped = false;
    const timer = window.setTimeout(() => {
      if (stopped) return;
      setErrorMessage("");

      getPerformanceTrackingResult(selectedPerformanceResultId)
        .then((response) => {
          if (stopped) return;
          setResult(response || performanceResults.find((item) => String(item.performance_tracking_id) === String(selectedPerformanceResultId)) || performanceTrackingResultDummy);
        })
        .catch((error) => {
          if (stopped) return;
          console.error("[re:store] performance result fetch failed", error);
          setResult(performanceResults.find((item) => String(item.performance_tracking_id) === String(selectedPerformanceResultId)) || performanceTrackingResultDummy);
          setErrorMessage("성과 확인 결과를 불러오지 못해 임시 데이터를 표시합니다.");
        });
    }, 0);

    return () => {
      stopped = true;
      window.clearTimeout(timer);
    };
  }, [page, selectedPerformanceResultId]);

  if (page !== "performance-result") return null;

  return (
    <Screen
      className="performance-screen performance-result-screen"
      title="성과 확인 결과"
      subtitle="선택한 실행계획의 목표와 연결된 지표가 실행 이후 어떻게 변했는지 확인합니다. 단독 효과로 단정하지 않습니다."
    >
      {errorMessage && <section className="card"><p className="form-error-message">{errorMessage}</p></section>}
      <PerformanceResultView
        result={result}
        footerActions={(
          <FooterActions>
            <button className="ghost" type="button" onClick={() => go("performance")}>성과 확인 목록으로</button>
            <button className="ghost" type="button" onClick={() => go("performance-history")}>성과 확인 이력 보기</button>
            <button className="primary" type="button" onClick={() => go("performance")}>다른 계획 확인하기</button>
          </FooterActions>
        )}
      />
    </Screen>
  );
}
