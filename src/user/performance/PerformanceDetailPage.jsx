import { useEffect, useState } from "react";
import { getPerformanceTrackingResult } from "./performanceApi";
import { writeSelectedActionPlanHistory } from "../actionPlan/actionPlanExecutionStorage";
import { hasValidPerformanceResult, valueOf } from "./performanceApiMapper";
import PerformanceResultView from "./PerformanceResultView";

export default function PerformanceDetailPage({ ctx }) {
  const {
    page,
    Screen,
    FooterActions,
    go,
    selectedBusinessId,
    selectedPerformanceResultId,
    setSelectedHistoryDiagnosis,
    setSelectedPlanHistoryId,
    showMessage,
  } = ctx;
  const [result, setResult] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const isPerformanceDetailPage =
      page === "performance-detail" || page === "performance-history-detail";
    if (!isPerformanceDetailPage || !selectedPerformanceResultId)
      return undefined;

    let stopped = false;
    const timer = window.setTimeout(() => {
      if (stopped) return;
      setErrorMessage("");

      getPerformanceTrackingResult(selectedPerformanceResultId)
        .then((response) => {
          if (stopped) return;
          if (!hasValidPerformanceResult(response)) {
            setResult(null);
            setErrorMessage(
              "성과 확인 상세를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.",
            );
            return;
          }
          setResult(response);
        })
        .catch((error) => {
          if (stopped) return;
          console.error("[re:store] performance detail fetch failed", error);
          setResult(null);
          setErrorMessage(
            "성과 확인 상세를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.",
          );
        });
    }, 0);

    return () => {
      stopped = true;
      window.clearTimeout(timer);
    };
  }, [page, selectedPerformanceResultId]);

  const isPerformanceDetailPage =
    page === "performance-detail" || page === "performance-history-detail";
  if (!isPerformanceDetailPage) return null;

  const plan = result?.plan || result?.actionPlan || result?.action_plan || {};
  const linkedPlanId =
    valueOf(
      result || {},
      "actionPlanId",
      "action_plan_id",
      "planId",
      "plan_id",
    ) ||
    valueOf(plan, "planId", "plan_id", "actionPlanId", "action_plan_id", "id");
  const linkedDiagnosisId =
    valueOf(result || {}, "diagnosisId", "diagnosis_id") ||
    valueOf(plan, "diagnosisId", "diagnosis_id");

  const openLinkedPlan = () => {
    if (!linkedPlanId) {
      showMessage?.("연결된 실행계획 정보를 찾지 못했습니다.");
      return;
    }

    setSelectedPlanHistoryId?.(linkedPlanId);
    writeSelectedActionPlanHistory({
      planId: linkedPlanId,
      diagnosisId: linkedDiagnosisId,
      diagnosisName:
        valueOf(result || {}, "diagnosisName", "diagnosis_name") ||
        valueOf(plan, "diagnosisName", "diagnosis_name"),
      businessId:
        valueOf(result || {}, "businessId", "business_id") ||
        selectedBusinessId,
    });
    go("plan-history-detail");
  };

  const openLinkedDiagnosis = () => {
    if (!linkedDiagnosisId) {
      showMessage?.("연결된 진단 정보를 찾지 못했습니다.");
      return;
    }

    setSelectedHistoryDiagnosis?.({
      diagnosisId: linkedDiagnosisId,
      businessId:
        valueOf(result || {}, "businessId", "business_id") ||
        selectedBusinessId,
      diagnosisName:
        valueOf(result || {}, "diagnosisName", "diagnosis_name") ||
        valueOf(plan, "diagnosisName", "diagnosis_name"),
      status: "COMPLETED",
    });
    go("diagnosis-history-detail");
  };

  return (
    <Screen
      className="performance-screen performance-detail-screen"
      title="성과 확인 상세"
      subtitle="저장된 성과 확인 결과를 실행계획 목표 지표와 장부 흐름 기준으로 다시 확인합니다."
    >
      {errorMessage && (
        <section className="card">
          <p className="form-error-message">{errorMessage}</p>
        </section>
      )}
      {result ? (
        <PerformanceResultView
          result={result}
          footerActions={
            <FooterActions>
              <button
                className="ghost"
                type="button"
                onClick={() => go("performance-history")}
              >
                성과 확인 이력으로
              </button>
              <button
                className="ghost"
                type="button"
                disabled={!linkedPlanId}
                onClick={openLinkedPlan}
              >
                연결 실행계획 보기
              </button>
              <button
                className="primary"
                type="button"
                disabled={!linkedDiagnosisId}
                onClick={openLinkedDiagnosis}
              >
                연결 진단 보기
              </button>
            </FooterActions>
          }
        />
      ) : (
        <section className="empty-state">
          <h3>표시할 성과 확인 결과가 없습니다.</h3>
          <p>{errorMessage || "성과 확인 이력에서 다시 선택해 주세요."}</p>
          <FooterActions>
            <button
              className="primary"
              type="button"
              onClick={() => go("performance-history")}
            >
              성과 확인 이력으로
            </button>
          </FooterActions>
        </section>
      )}
    </Screen>
  );
}
