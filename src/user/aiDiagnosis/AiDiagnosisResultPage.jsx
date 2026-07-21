import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
  readStorage,
  writeJsonStorage,
  writeStorage,
} from "../../common/storage";
import { getDiagnosisResult } from "./aiDiagnosisApi";
import {
  LAST_ACTION_PLAN_STORAGE_KEY,
  LAST_DIAGNOSIS_ID_STORAGE_KEY,
  LAST_DIAGNOSIS_RESULT_STORAGE_KEY,
} from "./diagnosisStorage";
import { mapDiagnosisResultResponse } from "./diagnosisResultMapper";
import {
  upsertActionPlanHistory,
  writeSelectedActionPlanHistory,
} from "../actionPlan/actionPlanExecutionStorage";
import DiagnosisMonthlyTrendChart from "./DiagnosisMonthlyTrendChart";

function DiagnosisDetailCard({
  title,
  content,
  onOpen,
  wide = false,
  detail = true,
}) {
  const preview = String(content || "").trim() || "표시할 내용이 없습니다.";
  const interactive = detail && typeof onOpen === "function";
  const handleOpen = () => {
    if (interactive) onOpen(title, preview);
  };

  return (
    <section
      className={`card diagnosis-stage-card ${interactive ? "diagnosis-click-card" : "diagnosis-static-card"} ${wide ? "wide" : ""}`.trim()}
      role={interactive ? "button" : undefined}
      tabIndex={interactive ? 0 : undefined}
      onClick={handleOpen}
      onKeyDown={(event) => {
        if (!interactive) return;
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          handleOpen();
        }
      }}
      aria-label={interactive ? `${title} 상세 내용 보기` : undefined}
    >
      <div className="diagnosis-card-head">
        <h3>{title}</h3>
        {interactive && <span>자세히 보기</span>}
      </div>
      <div className="diagnosis-preline diagnosis-clamped-text">{preview}</div>
    </section>
  );
}

function OwnerModalPortal({ children }) {
  if (typeof document === "undefined") return children;

  const modalRoot = document.getElementById("owner-modal-root");
  return modalRoot ? createPortal(children, modalRoot) : children;
}

function DiagnosisDetailModal({ detail, onClose }) {
  if (!detail) return null;

  return (
    <OwnerModalPortal>
      <div
        className="diagnosis-detail-overlay"
        role="dialog"
        aria-modal="true"
        aria-label={`${detail.title} 상세 내용`}
        onClick={onClose}
      >
        <section
          className="diagnosis-detail-modal"
          onClick={(event) => event.stopPropagation()}
        >
          <div className="diagnosis-detail-head">
            <div>
              <small>AI 진단 상세</small>
              <h3>{detail.title}</h3>
            </div>
            <button type="button" onClick={onClose} aria-label="상세 내용 닫기">
              ×
            </button>
          </div>
          <div className="diagnosis-detail-body diagnosis-preline">
            {detail.content}
          </div>
        </section>
      </div>
    </OwnerModalPortal>
  );
}

function buildLatestActionPlanPayload(diagnosis = {}) {
  const firstPlan = Array.isArray(diagnosis.plans) ? diagnosis.plans[0] : null;
  if (!firstPlan) return null;

  return {
    diagnosisId: diagnosis.diagnosisId,
    businessId: diagnosis.businessId || diagnosis.business_id || "",
    diagnosisName:
      diagnosis.diagnosisName || diagnosis.diagnosis_name || "AI 진단 결과",
    startDate: diagnosis.startDate || diagnosis.start_date || "",
    endDate: diagnosis.endDate || diagnosis.end_date || "",
    oneLine: diagnosis.oneLine || diagnosis.one_line || "",
    summary: diagnosis.summary || diagnosis.mainSummary || "",
    metricJson: diagnosis.metricJson || diagnosis.metric_json || null,
    detailJson: diagnosis.detailJson || diagnosis.raw_detail_json || null,
    plan: firstPlan,
  };
}

function persistLatestDiagnosisAndPlan(diagnosis = {}) {
  writeJsonStorage(LAST_DIAGNOSIS_RESULT_STORAGE_KEY, diagnosis);
  const actionPlanPayload = buildLatestActionPlanPayload(diagnosis);
  if (actionPlanPayload) {
    const storedPlan = upsertActionPlanHistory(actionPlanPayload);
    writeJsonStorage(LAST_ACTION_PLAN_STORAGE_KEY, storedPlan);
    return storedPlan;
  }
  return actionPlanPayload;
}

export default function DiagnosisResultScreen({ ctx }) {
  const {
    FooterActions,
    MetricGrid,
    Screen,
    currentDiagnosisJob,
    go,
    page,
    planConfig,
    savedDiagnosisIds,
    selectedHistoryDiagnosis,
    setCompletedTaskIds,
    setGeneratedPlanConfig,
    setPlanConfig,
    setSavedDiagnosisIds,
    setSavedPlan,
    setSelectedHistoryDiagnosis,
    setSelectedPlanHistoryId,
    setSelectedTaskIds,
    setTasksGenerated,
  } = ctx;

  const [openDetail, setOpenDetail] = useState(null);
  const [apiDiagnosis, setApiDiagnosis] = useState(null);
  const [resultLoading, setResultLoading] = useState(false);
  const [resultError, setResultError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const openDiagnosisDetail = (title, content) =>
    setOpenDetail({ title, content });

  const storedDiagnosisId = useMemo(
    () => readStorage(LAST_DIAGNOSIS_ID_STORAGE_KEY, ""),
    [],
  );
  const selectedHistoryDiagnosisId =
    selectedHistoryDiagnosis?.diagnosisId ||
    selectedHistoryDiagnosis?.diagnosis_id ||
    selectedHistoryDiagnosis?.id;
  const resultDiagnosisId =
    selectedHistoryDiagnosisId ||
    currentDiagnosisJob?.diagnosisId ||
    storedDiagnosisId;
  const isDiagnosisHistoryDetailPage = page === "diagnosis-history-detail";
  const isDiagnosisResultPage =
    page === "diagnosis-result" || isDiagnosisHistoryDetailPage;
  const resultScreenTitle = isDiagnosisHistoryDetailPage
    ? "진단 이력 상세"
    : "AI 진단 결과";
  const resultEmptySubtitle = isDiagnosisHistoryDetailPage
    ? "저장된 AI 진단 결과를 다시 확인합니다."
    : "조회할 진단 결과가 없습니다.";
  const emptyResultHeading = isDiagnosisHistoryDetailPage
    ? "표시할 진단 이력이 없습니다."
    : "표시할 진단 결과가 없습니다.";
  const emptyResultDescription = isDiagnosisHistoryDetailPage
    ? "진단 이력 목록에서 상세 항목을 선택해 주세요."
    : "AI 진단 요청을 먼저 진행해 주세요.";
  const fallbackNavigationPage = isDiagnosisHistoryDetailPage
    ? "diagnosis-history"
    : "diagnosis-start";
  const fallbackNavigationLabel = isDiagnosisHistoryDetailPage
    ? "진단 이력 목록으로"
    : "진단 요청으로 이동";
  const shouldFetchApiResult =
    isDiagnosisResultPage && Boolean(resultDiagnosisId);

  useEffect(() => {
    if (!shouldFetchApiResult) return undefined;

    let stopped = false;
    let loadingTimer;
    const requestTimer = window.setTimeout(() => {
      if (stopped) return;
      setApiDiagnosis(null);
      setResultError("");
      loadingTimer = window.setTimeout(() => {
        if (stopped) return;
        setResultLoading(true);
      }, 350);

      getDiagnosisResult(resultDiagnosisId)
        .then((response) => {
          if (stopped) return;
          const mapped = mapDiagnosisResultResponse(response);
          if (!mapped) {
            console.error(
              "[re:store] invalid diagnosis result response",
              response,
            );
            setApiDiagnosis(null);
            setResultError(
              "AI 진단 결과를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.",
            );
            return;
          }

          setApiDiagnosis(mapped);
          if (mapped.diagnosisId) {
            writeStorage(
              LAST_DIAGNOSIS_ID_STORAGE_KEY,
              String(mapped.diagnosisId),
            );
          }
          persistLatestDiagnosisAndPlan(mapped);
        })
        .catch((error) => {
          if (stopped) return;
          console.error("[re:store] diagnosis result fetch failed", error);
          setResultError(
            "AI 진단 결과를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.",
          );
        })
        .finally(() => {
          if (!stopped) setResultLoading(false);
        });
    }, 0);

    return () => {
      stopped = true;
      window.clearTimeout(requestTimer);
      if (loadingTimer) window.clearTimeout(loadingTimer);
    };
  }, [resultDiagnosisId, shouldFetchApiResult, reloadKey]);

  const displayDiagnosis = apiDiagnosis || {};
  const diagnosisMetricCards = (
    displayDiagnosis.metric_json ||
    displayDiagnosis.metrics ||
    []
  ).slice(0, 4);
  const detailItems =
    displayDiagnosis.detail_json ||
    Object.entries(displayDiagnosis.details || {}).map(([title, content]) => ({
      title: title.replace(/^\d+\.\s*/, ""),
      content,
    }));
  const findDetail = (keyword) =>
    detailItems.find((item) => item.title.includes(keyword))?.content || "";
  const oneLine = displayDiagnosis.one_line || displayDiagnosis.oneLine;
  const mainSummary = displayDiagnosis.summary || displayDiagnosis.mainSummary;
  const moveToLinkedPlan = () => {
    const linkedPlan = Array.isArray(displayDiagnosis.plans)
      ? displayDiagnosis.plans[0]
      : null;

    if (!linkedPlan?.planId) {
      go("plan-history");
      return;
    }

    writeSelectedActionPlanHistory({
      source: "backend",
      planId: linkedPlan.planId,
      diagnosisId: displayDiagnosis.diagnosisId,
      businessId: displayDiagnosis.businessId,
      diagnosisName:
        displayDiagnosis.diagnosisName || displayDiagnosis.diagnosis_name,
    });
    setSelectedPlanHistoryId(linkedPlan.planId);
    go("plan-history-detail");
  };

  const moveToWeeklyPlan = () => {
    if (!savedDiagnosisIds.includes(displayDiagnosis.id)) {
      setSavedDiagnosisIds((prev) => [...prev, displayDiagnosis.id]);
    }

    const actionPlanPayload = persistLatestDiagnosisAndPlan(displayDiagnosis);

    if (actionPlanPayload?.plan) {
      setGeneratedPlanConfig({
        ...planConfig,
        format: "4주 실행 체크리스트형",
        periodStart: actionPlanPayload.plan.startDate || planConfig.periodStart,
        periodEnd: actionPlanPayload.plan.endDate || planConfig.periodEnd,
        direction:
          actionPlanPayload.plan.trackingSeedJson?.selectedProblem ||
          actionPlanPayload.plan.planGoal ||
          planConfig.direction,
      });
      setPlanConfig((prev) => ({
        ...prev,
        format: "4주 실행 체크리스트형",
        periodStart: actionPlanPayload.plan.startDate || prev.periodStart,
        periodEnd: actionPlanPayload.plan.endDate || prev.periodEnd,
        direction:
          actionPlanPayload.plan.trackingSeedJson?.selectedProblem ||
          actionPlanPayload.plan.planGoal ||
          prev.direction,
      }));
      setTasksGenerated(true);
      setSavedPlan(true);
      setSelectedTaskIds(
        (actionPlanPayload.plan.tasks || []).map((task) => String(task.taskId)),
      );
      setCompletedTaskIds([]);
      setSelectedHistoryDiagnosis(null);
      go("plan-detail");
      return;
    }

    console.error(
      "[re:store] diagnosis result has no linked action plan",
      displayDiagnosis,
    );
    setResultError(
      "실행계획을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.",
    );
  };

  if (!isDiagnosisResultPage) return null;

  if (!resultDiagnosisId) {
    return (
      <Screen
        className="diagnosis-result-screen compact-one-page"
        title={resultScreenTitle}
        subtitle={resultEmptySubtitle}
      >
        <section className="empty-state">
          <h3>{emptyResultHeading}</h3>
          <p>{emptyResultDescription}</p>
          <FooterActions>
            <button
              className="primary"
              type="button"
              onClick={() => go(fallbackNavigationPage, { replace: true })}
            >
              {fallbackNavigationLabel}
            </button>
          </FooterActions>
        </section>
      </Screen>
    );
  }

  if (shouldFetchApiResult && resultLoading && !apiDiagnosis) {
    return (
      <Screen
        className="diagnosis-result-screen compact-one-page"
        title={resultScreenTitle}
        subtitle="완료된 진단 결과를 불러오는 중입니다."
      >
        <section className="card ai-job-loading-card">
          <div className="ai-job-loading-hero">
            <div className="ai-job-loading-orb">
              <span className="ai-loading-spinner large" aria-hidden="true" />
            </div>
            <div>
              <span className="tag green">결과 조회 중</span>
              <h3>진단 결과를 불러오고 있습니다.</h3>
              <p className="muted">
                저장된 진단 결과를 화면 구조로 매핑합니다.
              </p>
            </div>
          </div>
        </section>
      </Screen>
    );
  }

  if (shouldFetchApiResult && resultError && !apiDiagnosis) {
    return (
      <Screen
        className="diagnosis-result-screen compact-one-page"
        title={resultScreenTitle}
        subtitle="결과 조회 중 오류가 발생했습니다."
      >
        <section className="empty-state">
          <h3>진단 결과를 불러오지 못했습니다.</h3>
          <p>{resultError}</p>
          <div className="ai-job-loading-actions">
            <button
              className="ghost"
              type="button"
              onClick={() => go(fallbackNavigationPage, { replace: true })}
            >
              {fallbackNavigationLabel}
            </button>
            <button
              className="primary"
              type="button"
              onClick={() => setReloadKey((prev) => prev + 1)}
            >
              다시 불러오기
            </button>
          </div>
        </section>
      </Screen>
    );
  }

  if (!apiDiagnosis) {
    return (
      <Screen
        className="diagnosis-result-screen compact-one-page"
        title={resultScreenTitle}
        subtitle="진단 결과를 확인하는 중입니다."
      >
        <section className="empty-state">
          <h3>{emptyResultHeading}</h3>
          <p>
            {isDiagnosisHistoryDetailPage
              ? emptyResultDescription
              : "완료된 진단 결과가 있으면 다시 불러와 주세요."}
          </p>
          <div className="ai-job-loading-actions">
            <button
              className="ghost"
              type="button"
              onClick={() => go(fallbackNavigationPage, { replace: true })}
            >
              {fallbackNavigationLabel}
            </button>
            <button
              className="primary"
              type="button"
              onClick={() => setReloadKey((prev) => prev + 1)}
            >
              다시 불러오기
            </button>
          </div>
        </section>
      </Screen>
    );
  }

  return (
    <>
      <Screen
        className="diagnosis-result-screen compact-one-page"
        title={resultScreenTitle}
        subtitle={`${displayDiagnosis.diagnosisName || displayDiagnosis.diagnosis_name || "진단 결과"} · ${displayDiagnosis.period || `${displayDiagnosis.start_date} ~ ${displayDiagnosis.end_date}`} 데이터를 바탕으로 현재 장부에서 확인 가능한 항목만 정리했습니다.`}
      >
        <section className="result-hero">
          <div className="score-card diagnosis-hero-summary-card diagnosis-score-preview-card diagnosis-static-score-card">
            <div className="diagnosis-hero-card-head">
              <small>종합 점수</small>
            </div>
            <strong>{displayDiagnosis.score}점</strong>
            <small className="score-card-more-hint">
              자세한 근거는 아래 핵심 확인 포인트에서 확인합니다.
            </small>
          </div>
          <div
            className="card grow diagnosis-hero-summary-card diagnosis-click-card diagnosis-one-line-card"
            role="button"
            tabIndex={0}
            onClick={() =>
              openDiagnosisDetail(
                "한줄평",
                [oneLine, mainSummary].filter(Boolean).join("\n\n"),
              )
            }
          >
            <div className="diagnosis-hero-card-head">
              <h3>한줄평</h3>
              <span className="detail-more-badge">상세 내용 있음</span>
            </div>
            <h2>{oneLine}</h2>
          </div>
        </section>

        <MetricGrid metrics={diagnosisMetricCards} />

        <div className="grid two diagnosis-first-stage-grid">
          <DiagnosisDetailCard
            title="데이터로 확인된 내용"
            content={findDetail("데이터로 확인된 내용")}
            onOpen={openDiagnosisDetail}
          />
          <DiagnosisDetailCard
            title="핵심 확인 포인트"
            content={findDetail("핵심 확인 포인트")}
            onOpen={openDiagnosisDetail}
          />
        </div>

        <DiagnosisMonthlyTrendChart
          data={
            displayDiagnosis.monthlyFlowData ||
            displayDiagnosis.monthly_flow_data ||
            []
          }
          summary={findDetail("월별 흐름")}
          onOpen={openDiagnosisDetail}
        />

        <div className="grid two diagnosis-action-grid">
          <DiagnosisDetailCard
            title="우선 해결할 문제"
            content={findDetail("우선 해결할 문제")}
            onOpen={openDiagnosisDetail}
          />
          <DiagnosisDetailCard
            title="AI 추천 1순위 실행"
            content={findDetail("AI 추천 1순위 실행")}
            onOpen={openDiagnosisDetail}
          />
        </div>

        {resultError && <p className="form-error-message">{resultError}</p>}

        <FooterActions>
          {selectedHistoryDiagnosis || isDiagnosisHistoryDetailPage ? (
            <>
              <button
                className="ghost"
                onClick={() => {
                  setSelectedHistoryDiagnosis(null);
                  go("diagnosis-history");
                }}
              >
                진단 이력 목록으로
              </button>
              <button className="primary" onClick={moveToLinkedPlan}>
                {displayDiagnosis.plans?.length
                  ? "연결된 계획 보기"
                  : "계획 이력 조회로 이동"}
              </button>
            </>
          ) : (
            <>
              <button className="ghost" onClick={() => go("diagnosis-start")}>
                다시 진단
              </button>
              <button className="primary" onClick={moveToWeeklyPlan}>
                {displayDiagnosis.plans?.length
                  ? "실행 계획 보기"
                  : "실행계획 다시 확인"}
              </button>
            </>
          )}
        </FooterActions>
        <DiagnosisDetailModal
          detail={openDetail}
          onClose={() => setOpenDetail(null)}
        />
      </Screen>
    </>
  );
}
