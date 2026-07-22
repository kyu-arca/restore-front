import { useEffect, useMemo, useRef, useState } from "react";
import {
  readJsonStorage,
  removeStorage,
  writeJsonStorage,
  writeStorage,
} from "../../common/storage";
import AiJobLoadingChecklist from "../common/AiJobLoadingChecklist";
import {
  getRetryProgressText,
  isRetryingAiJob,
  sanitizeAiJobMessage,
} from "../common/aiJobErrorUtils";
import { getDiagnosisStatus } from "./aiDiagnosisApi";
import {
  DIAGNOSIS_JOB_STORAGE_KEY,
  LAST_DIAGNOSIS_ID_STORAGE_KEY,
} from "./diagnosisStorage";

const STEP_LABELS = {
  REQUESTED: "진단 요청 접수",
  COLLECTING_DATA: "장부 데이터 수집",
  BUILDING_PROMPT: "AI 입력 정리",
  PROCESSING: "AI 분석 중",
  ANALYZING: "AI 분석 중",
  CALLING_LLM: "AI 진단/계획 생성",
  RETRYING_LLM: "AI 응답 자동 재시도",
  SAVING_RESULT: "결과 저장",
  COMPLETED: "완료",
  FAILED: "실패",
};

const STEP_FLOW = [
  {
    key: "REQUESTED",
    label: "진단 요청 접수",
    description: "사장님이 선택한 기간과 고민 내용을 진단 요청으로 등록합니다.",
  },
  {
    key: "COLLECTING_DATA",
    label: "장부 데이터 수집",
    description: "매출, 지출, 손실, 상품 데이터를 사업장 기준으로 모읍니다.",
  },
  {
    key: "BUILDING_PROMPT",
    label: "AI 입력 정리",
    description: "AI가 볼 수 있도록 월별 흐름과 핵심 지표를 정리합니다.",
  },
  {
    key: "CALLING_LLM",
    label: "AI 진단/계획 생성",
    description:
      "데이터 근거를 바탕으로 핵심 문제와 4주 실행계획을 생성합니다.",
  },
  {
    key: "SAVING_RESULT",
    label: "결과 저장",
    description: "진단 결과, 실행계획, 체크리스트, 추적 지표를 저장합니다.",
  },
  {
    key: "COMPLETED",
    label: "결과 준비 완료",
    description: "완료되면 자동으로 결과 화면으로 이동합니다.",
  },
];

function getStepLabel(step) {
  return STEP_LABELS[String(step || "").toUpperCase()] || step || "진행 중";
}

function getStatusLabel(status, isFailed) {
  const normalized = String(status || "").toUpperCase();
  if (isFailed || normalized === "FAILED") return "확인 필요";
  if (normalized === "COMPLETED") return "완료";
  return "진행 중";
}

function normalizeStep(step, status) {
  const rawStep = String(step || "").toUpperCase();
  const rawStatus = String(status || "").toUpperCase();

  if (rawStatus === "COMPLETED" || rawStep === "COMPLETED") return "COMPLETED";
  if (rawStatus === "FAILED" || rawStep === "FAILED") return "FAILED";
  if (rawStep === "RETRYING_LLM") return "CALLING_LLM";
  if (rawStep === "PROCESSING" || rawStep === "ANALYZING") return "CALLING_LLM";
  if (STEP_FLOW.some((item) => item.key === rawStep)) return rawStep;
  if (rawStatus === "PROCESSING") return "CALLING_LLM";
  return "REQUESTED";
}

function getStepState(itemKey, activeStep, status) {
  const activeIndex = STEP_FLOW.findIndex((item) => item.key === activeStep);
  const itemIndex = STEP_FLOW.findIndex((item) => item.key === itemKey);
  const isFailed =
    String(status || "").toUpperCase() === "FAILED" || activeStep === "FAILED";

  if (isFailed && itemIndex === Math.max(activeIndex, 0)) return "failed";
  if (activeStep === "COMPLETED") return "done";
  if (itemIndex < activeIndex) return "done";
  if (itemIndex === activeIndex) return "active";
  return "pending";
}

function StepIcon({ state, index }) {
  if (state === "done") return <span className="ai-job-step-icon">✓</span>;
  if (state === "active")
    return (
      <span className="ai-job-step-icon">
        <span className="ai-loading-spinner" aria-hidden="true" />
      </span>
    );
  if (state === "failed") return <span className="ai-job-step-icon">!</span>;
  return <span className="ai-job-step-icon">{index + 1}</span>;
}

function LoadingInfoCard({ title, children }) {
  return (
    <section className="ai-job-info-card">
      <h4>{title}</h4>
      {children}
    </section>
  );
}

function formatPeriod(request = {}) {
  if (request.periodDisplay) return request.periodDisplay;
  if (request.startDate && request.endDate)
    return `${request.startDate} ~ ${request.endDate}`;
  return "분석 기간 확인 중";
}

export default function AiDiagnosisLoadingPage({ ctx }) {
  const {
    Screen,
    FooterActions,
    currentDiagnosisJob,
    go,
    page,
    setCurrentDiagnosisJob,
    showMessage,
  } = ctx;

  const storedJob = useMemo(
    () => readJsonStorage(DIAGNOSIS_JOB_STORAGE_KEY, null),
    [],
  );
  const initialJob = currentDiagnosisJob || storedJob;
  const initialJobRef = useRef(initialJob || null);
  const requestInfoRef = useRef(initialJob?.request || {});
  const pollingRef = useRef(false);
  const goRef = useRef(go);
  const diagnosisId = initialJob?.diagnosisId || initialJob?.diagnosis_id || "";

  const [statusInfo, setStatusInfo] = useState(initialJob || null);
  const [errorMessage, setErrorMessage] = useState("");
  const requestInfo = statusInfo?.request || initialJob?.request || {};

  useEffect(() => {
    goRef.current = go;
  }, [go]);

  useEffect(() => {
    if (initialJob?.request) {
      requestInfoRef.current = initialJob.request;
    }

    if (initialJob && !initialJobRef.current) {
      initialJobRef.current = initialJob;
    }
  }, [initialJob]);

  useEffect(() => {
    if (page !== "diagnosis-loading" || !diagnosisId) return undefined;

    let stopped = false;
    let timerId = null;

    const poll = async () => {
      if (pollingRef.current) return;
      pollingRef.current = true;

      try {
        const response = await getDiagnosisStatus(diagnosisId);
        if (stopped) return;

        const baseJob = initialJobRef.current || {};
        const nextStatusInfo = {
          ...baseJob,
          diagnosisId:
            response?.diagnosisId ?? response?.diagnosis_id ?? diagnosisId,
          status: response?.status || "PROCESSING",
          step: response?.step || "PROCESSING",
          chargedPoints:
            response?.chargedPoints ??
            response?.charged_points ??
            baseJob.chargedPoints ??
            requestInfoRef.current?.chargedPoints ??
            null,
          pointRefunded: Boolean(
            response?.pointRefunded ??
            response?.point_refunded ??
            baseJob.pointRefunded,
          ),
          refundedPoints:
            response?.refundedPoints ??
            response?.refunded_points ??
            baseJob.refundedPoints ??
            0,
          failureCode:
            response?.failureCode ??
            response?.failure_code ??
            baseJob.failureCode ??
            null,
          failedStep:
            response?.failedStep ??
            response?.failed_step ??
            baseJob.failedStep ??
            null,
          retryCount: Number(
            response?.retryCount ??
              response?.retry_count ??
              baseJob.retryCount ??
              0,
          ),
          maxRetries: Number(
            response?.maxRetries ??
              response?.max_retries ??
              baseJob.maxRetries ??
              0,
          ),
          retryable:
            response?.retryable ??
            baseJob.retryable ??
            true,
          message: sanitizeAiJobMessage({
            message: response?.message,
            failureCode:
              response?.failureCode ?? response?.failure_code ?? baseJob.failureCode,
            fallback: "AI 진단을 진행하고 있습니다.",
          }),
          request: requestInfoRef.current,
        };

        setErrorMessage("");
        setStatusInfo(nextStatusInfo);
        setCurrentDiagnosisJob?.(nextStatusInfo);
        writeJsonStorage(DIAGNOSIS_JOB_STORAGE_KEY, nextStatusInfo);
        writeStorage(
          LAST_DIAGNOSIS_ID_STORAGE_KEY,
          String(nextStatusInfo.diagnosisId),
        );

        const status = String(nextStatusInfo.status || "").toUpperCase();
        const step = String(nextStatusInfo.step || "").toUpperCase();

        if (status === "COMPLETED" || step === "COMPLETED") {
          goRef.current?.("diagnosis-result", { replace: true });
          return;
        }

        if (status === "FAILED" || step === "FAILED") {
          setErrorMessage(
            nextStatusInfo.message || "AI 진단 처리에 실패했습니다.",
          );
          return;
        }

        timerId = window.setTimeout(poll, 3000);
      } catch (error) {
        if (stopped) return;
        console.error("[re:store] diagnosis status polling failed", error);
        setErrorMessage(
          "AI 진단 진행 상태를 확인하지 못했습니다. 잠시 후 다시 시도해 주세요.",
        );
        timerId = window.setTimeout(poll, 3000);
      } finally {
        pollingRef.current = false;
      }
    };

    poll();

    return () => {
      stopped = true;
      pollingRef.current = false;
      if (timerId) window.clearTimeout(timerId);
    };
  }, [diagnosisId, page, setCurrentDiagnosisJob]);

  if (page !== "diagnosis-loading") return null;

  if (!diagnosisId) {
    return (
      <Screen
        className="diagnosis-loading-screen ai-job-loading-screen compact-one-page"
        title="AI 진단 진행"
        subtitle="진단 요청 정보를 찾지 못했습니다."
      >
        <section className="empty-state">
          <h3>진단 요청 정보가 없습니다.</h3>
          <p>AI 진단 요청 화면에서 다시 시작해 주세요.</p>
          <FooterActions>
            <button
              className="primary"
              type="button"
              onClick={() => go("diagnosis-start", { replace: true })}
            >
              진단 요청으로 이동
            </button>
          </FooterActions>
        </section>
      </Screen>
    );
  }

  const status = String(statusInfo?.status || "PROCESSING").toUpperCase();
  const step = String(statusInfo?.step || "PROCESSING").toUpperCase();
  const activeStep = normalizeStep(step, status);
  const isCompleted = status === "COMPLETED" || step === "COMPLETED";
  const processingFailed = status === "FAILED" || step === "FAILED";
  const hasStatusWarning = Boolean(errorMessage) && !processingFailed;
  const isFailed = processingFailed;
  const retrying = isRetryingAiJob(step, status);
  const currentMessage = sanitizeAiJobMessage({
    message: statusInfo?.message,
    failureCode: statusInfo?.failureCode,
    fallback: retrying
      ? "AI 응답을 다시 요청하고 있습니다."
      : "장부 데이터와 사업장 정보를 기준으로 AI 진단을 생성하고 있습니다.",
  });

  if (processingFailed) {
    return (
      <AiJobLoadingChecklist
        Screen={Screen}
        className="diagnosis-loading-screen compact-one-page"
        featureName="AI 진단"
        title="AI 진단 처리 결과"
        subtitle={`${requestInfo.businessName || "선택한 사업장"}의 진단 요청 처리 결과입니다.`}
        guide="보통 1~2분 정도 걸릴 수 있습니다. 완료되면 자동으로 결과 화면으로 이동합니다."
        status={status}
        step={activeStep}
        message={currentMessage}
        steps={STEP_FLOW.filter((item) => item.key !== "COMPLETED")}
        errorMessage={currentMessage}
        refundDetails={{
          chargedPoints: statusInfo?.chargedPoints,
          pointRefunded: statusInfo?.pointRefunded,
          refundedPoints: statusInfo?.refundedPoints,
        }}
        retryCount={statusInfo?.retryCount}
        maxRetries={statusInfo?.maxRetries}
        retryable={statusInfo?.retryable}
        onPointHistory={() => go("points")}
        onRetry={() => {
          removeStorage(DIAGNOSIS_JOB_STORAGE_KEY);
          setCurrentDiagnosisJob?.(null);
          go("diagnosis-start", { replace: true });
        }}
      />
    );
  }

  return (
    <Screen
      className="diagnosis-loading-screen ai-job-loading-screen compact-one-page"
      title="AI 진단 진행 중"
      subtitle={`${requestInfo.businessName || "선택한 사업장"}의 AI 진단 결과를 생성하고 있습니다.`}
    >
      <section className="card ai-job-loading-card enhanced">
        <div className="ai-job-loading-hero">
          <div className={`ai-job-loading-orb ${isFailed ? "failed" : ""}`}>
            {isFailed ? (
              "!"
            ) : (
              <span className="ai-loading-spinner large" aria-hidden="true" />
            )}
          </div>
          <div>
            <span
              className={`tag ${isFailed ? "danger" : hasStatusWarning ? "" : "green"}`}
            >
              {hasStatusWarning
                ? "상태 확인 지연"
                : retrying
                  ? getRetryProgressText(
                      statusInfo?.retryCount,
                      statusInfo?.maxRetries,
                    )
                  : getStatusLabel(status, isFailed)}
            </span>
            <h3>
              {isFailed
                ? "AI 진단 처리 실패"
                : hasStatusWarning
                  ? "진행 상태를 다시 확인하고 있습니다."
                  : retrying
                    ? "동일 요청으로 자동 재시도 중입니다."
                    : getStepLabel(step)}
            </h3>
            <p className="muted">
              {isFailed
                ? currentMessage
                : hasStatusWarning
                  ? errorMessage
                  : currentMessage}
            </p>
          </div>
        </div>

        <div className="ai-job-loading-layout">
          <section className="ai-job-status-panel">
            <div className="section-heading-row compact">
              <div>
                <small>진행 단계</small>
                <h3>AI가 처리 중인 작업</h3>
              </div>
              <span className="tag green">3초마다 확인</span>
            </div>

            <div className="ai-job-step-list">
              {STEP_FLOW.map((item, index) => {
                const state = getStepState(item.key, activeStep, status);
                return (
                  <article
                    key={item.key}
                    className={`ai-job-step-item ${state}`}
                  >
                    <StepIcon state={state} index={index} />
                    <div>
                      <b>{item.label}</b>
                      <p>{item.description}</p>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          <aside className="ai-job-side-grid">
            <LoadingInfoCard title="진단 기준">
              <dl className="ai-job-info-list">
                <div>
                  <dt>분석 기간</dt>
                  <dd>{formatPeriod(requestInfo)}</dd>
                </div>
                <div>
                  <dt>진단 목적</dt>
                  <dd>{requestInfo.purpose || "전체 진단"}</dd>
                </div>
                <div>
                  <dt>사업장</dt>
                  <dd>{requestInfo.businessName || "확인 중"}</dd>
                </div>
              </dl>
              {requestInfo.concern && (
                <p className="ai-job-concern">“{requestInfo.concern}”</p>
              )}
            </LoadingInfoCard>

            <LoadingInfoCard title="AI가 확인 중인 항목">
              <ul className="ai-job-bullet-list">
                <li>월별 매출·지출·손실 흐름</li>
                <li>손실이 발생한 상품과 금액</li>
                <li>상품별 판매량과 마진 정보</li>
                <li>실행계획에 연결할 추적 지표</li>
              </ul>
            </LoadingInfoCard>

            <LoadingInfoCard title="완료 후 제공되는 내용">
              <ul className="ai-job-bullet-list">
                <li>데이터로 확인된 핵심 문제</li>
                <li>우선 해결할 문제 후보와 선정 이유</li>
                <li>4주 실행계획과 요일별 체크리스트</li>
                <li>성과 확인에 사용할 기준 지표</li>
              </ul>
            </LoadingInfoCard>

            <div className="ai-job-loading-note compact">
              <b>완료되면 자동 이동합니다.</b>
              <p>
                AI 응답 속도와 데이터 양에 따라 시간이 조금 더 걸릴 수 있습니다.
                다른 화면으로 이동해도 서버 처리는 계속됩니다.
              </p>
            </div>
          </aside>
        </div>
      </section>

      <FooterActions>
        <button
          className="ghost"
          type="button"
          onClick={() => go("diagnosis-start")}
        >
          진단 요청으로 돌아가기
        </button>
        <button
          className="primary"
          type="button"
          disabled={!isCompleted}
          onClick={() => {
            writeStorage(LAST_DIAGNOSIS_ID_STORAGE_KEY, String(diagnosisId));
            showMessage?.("완료된 진단이면 결과 화면에서 조회됩니다.");
            go("diagnosis-result");
          }}
        >
          {isCompleted ? "결과 화면으로 이동" : "완료 후 결과 보기"}
        </button>
      </FooterActions>
    </Screen>
  );
}
