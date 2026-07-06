import { useEffect, useState } from "react";
import { getPerformanceTrackingResult } from "./performanceApi";
import PerformanceResultView from "./PerformanceResultView";

export default function PerformanceDetailPage({ ctx }) {
  const {
    page,
    Screen,
    FooterActions,
    go,
    selectedPerformanceResultId,
  } = ctx;
  const [result, setResult] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (page !== "performance-detail" || !selectedPerformanceResultId) return undefined;

    let stopped = false;
    const timer = window.setTimeout(() => {
      if (stopped) return;
      setErrorMessage("");

      getPerformanceTrackingResult(selectedPerformanceResultId)
        .then((response) => {
          if (stopped) return;
          setResult(response || null);
        })
        .catch((error) => {
          if (stopped) return;
          console.error("[re:store] performance detail fetch failed", error);
          setResult(null);
          setErrorMessage("성과 확인 상세를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.");
        });
    }, 0);

    return () => {
      stopped = true;
      window.clearTimeout(timer);
    };
  }, [page, selectedPerformanceResultId]);

  if (page !== "performance-detail") return null;

  return (
    <Screen
      className="performance-screen performance-detail-screen"
      title="성과 확인 상세"
      subtitle="저장된 성과 확인 결과를 실행계획 목표 지표와 장부 흐름 기준으로 다시 확인합니다."
    >
      {errorMessage && <section className="card"><p className="form-error-message">{errorMessage}</p></section>}
      {result ? (
        <PerformanceResultView
          result={result}
          footerActions={(
            <FooterActions>
              <button className="ghost" type="button" onClick={() => go("performance-history")}>성과 확인 이력으로</button>
              <button className="ghost" type="button" onClick={() => go("plan-history-detail")}>연결 실행계획 보기</button>
              <button className="primary" type="button" onClick={() => go("diagnosis-result")}>연결 진단 보기</button>
            </FooterActions>
          )}
        />
      ) : (
        <section className="empty-state">
          <h3>표시할 성과 확인 결과가 없습니다.</h3>
          <p>{errorMessage || "성과 확인 이력에서 다시 선택해 주세요."}</p>
          <FooterActions>
            <button className="primary" type="button" onClick={() => go("performance-history")}>성과 확인 이력으로</button>
          </FooterActions>
        </section>
      )}
    </Screen>
  );
}
