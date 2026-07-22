import {
  canRetryAiJob,
  getRetryProgressText,
  isRetryingAiJob,
} from "./aiJobErrorUtils";

const STEP_STATE = {
  DONE: "done",
  ACTIVE: "active",
  WAITING: "waiting",
  FAILED: "failed",
};

const SUCCESS_STATUSES = new Set(["SUCCESS", "DONE", "COMPLETED"]);
const FAILURE_STATUSES = new Set(["FAIL", "FAILED", "ERROR"]);

function normalizeStatus(value) {
  return String(value || "PROCESSING")
    .trim()
    .toUpperCase();
}

function formatPoint(value) {
  if (
    value === null ||
    value === undefined ||
    !Number.isFinite(Number(value))
  ) {
    return "-";
  }
  return `${Number(value).toLocaleString("ko-KR")}P`;
}

function getCurrentStepIndex(steps, currentStep, status) {
  const normalizedStatus = normalizeStatus(status);
  if (SUCCESS_STATUSES.has(normalizedStatus)) return steps.length;
  if (FAILURE_STATUSES.has(normalizedStatus)) {
    const failedIndex = steps.findIndex((item) => item.key === currentStep);
    return Math.max(0, failedIndex);
  }
  const index = steps.findIndex((item) => item.key === currentStep);
  return index < 0 ? 0 : index;
}

function getVisualState(index, currentIndex, status) {
  const normalizedStatus = normalizeStatus(status);
  if (FAILURE_STATUSES.has(normalizedStatus) && index === currentIndex) {
    return STEP_STATE.FAILED;
  }
  if (SUCCESS_STATUSES.has(normalizedStatus) || index < currentIndex) {
    return STEP_STATE.DONE;
  }
  if (index === currentIndex) return STEP_STATE.ACTIVE;
  return STEP_STATE.WAITING;
}

function StepIcon({ state }) {
  if (state === STEP_STATE.DONE) return <span aria-hidden="true">✓</span>;
  if (state === STEP_STATE.FAILED) return <span aria-hidden="true">!</span>;
  if (state === STEP_STATE.ACTIVE) {
    return <span className="ai-loading-spinner" aria-hidden="true" />;
  }
  return <span aria-hidden="true">·</span>;
}

function RefundSummary({ details }) {
  if (!details) return null;

  const pointRefunded = Boolean(details.pointRefunded);

  return (
    <section className="ai-job-refund-card" aria-label="Point 환불 내역">
      <div className="ai-job-refund-heading">
        <div>
          <small>결제 보호</small>
          <h4>Point 환불 내역</h4>
        </div>
        <span className={`tag ${pointRefunded ? "green" : "danger"}`}>
          {pointRefunded ? "자동 환불 완료" : "환불 확인 필요"}
        </span>
      </div>

      <div className="ai-job-refund-grid">
        <div>
          <small>차감 Point</small>
          <b>{formatPoint(details.chargedPoints)}</b>
        </div>
        <div>
          <small>환불 상태</small>
          <b>{pointRefunded ? "자동 환불 완료" : "처리 상태 확인 필요"}</b>
        </div>
        <div>
          <small>환불 Point</small>
          <b>{formatPoint(details.refundedPoints)}</b>
        </div>
      </div>

      <p>
        {pointRefunded
          ? "실패한 요청에 차감된 Point가 자동으로 복구되었습니다. Point 내역에서도 환불 기록을 확인할 수 있습니다."
          : "환불 처리가 완료되지 않았다면 잠시 후 상태를 다시 확인하거나 Point 내역을 확인해 주세요."}
      </p>
    </section>
  );
}

export default function AiJobLoadingChecklist({
  Screen,
  className = "",
  featureName = "AI 요청",
  title,
  subtitle,
  guide,
  noteTitle = "정확한 % 진행률은 표시하지 않습니다.",
  noteDescription = "실제 처리 단계에 따라 완료 여부를 표시합니다.",
  status = "PROCESSING",
  step,
  message,
  steps = [],
  errorMessage,
  refundDetails,
  retryCount,
  maxRetries,
  retryable = true,
  onBack,
  onPointHistory,
  onRetry,
}) {
  const normalizedStatus = normalizeStatus(status);
  const currentIndex = getCurrentStepIndex(steps, step, normalizedStatus);
  const currentStep = steps[currentIndex] || steps[steps.length - 1];
  const isFailed =
    FAILURE_STATUSES.has(normalizedStatus) || Boolean(errorMessage);
  const isCompleted = SUCCESS_STATUSES.has(normalizedStatus) && !isFailed;
  const isRetrying = isRetryingAiJob(step, normalizedStatus) && !isFailed;
  const retryProgressText = getRetryProgressText(retryCount, maxRetries);
  const showRetryButton = Boolean(onRetry) && canRetryAiJob(retryable);
  const screenClassName = ["ai-job-loading-screen", className]
    .filter(Boolean)
    .join(" ");

  const resolvedNoteTitle = isFailed
    ? "요청은 안전하게 종료되었습니다."
    : isRetrying
      ? retryProgressText
      : noteTitle;
  const resolvedNoteDescription = isFailed
    ? refundDetails?.pointRefunded
      ? "차감된 Point는 자동으로 환불되었습니다. 아래 내역을 확인한 뒤 다시 요청할 수 있습니다."
      : "처리 실패 내역과 Point 환불 상태를 확인해 주세요."
    : isRetrying
      ? "같은 요청으로 내부 재시도 중이며 Point는 추가로 차감되지 않습니다. 화면을 닫아도 서버 처리는 계속됩니다."
      : noteDescription;

  return (
    <Screen className={screenClassName} title={title} subtitle={subtitle}>
      <section className="card ai-job-loading-card">
        <div className="ai-job-loading-hero">
          <div
            className={`ai-job-loading-orb ${isFailed ? "failed" : ""} ${isCompleted ? "completed" : ""}`}
          >
            {isFailed ? (
              "!"
            ) : isCompleted ? (
              <span aria-hidden="true">✓</span>
            ) : (
              <span className="ai-loading-spinner large" aria-hidden="true" />
            )}
          </div>
          <div className="ai-job-loading-hero-copy">
            <span className={`tag ${isFailed ? "danger" : "green"}`}>
              {isFailed
                ? "처리 실패"
                : isCompleted
                  ? "처리 완료"
                  : isRetrying
                    ? retryProgressText
                    : "AI 분석 중"}
            </span>
            <h3>
              {isFailed
                ? `${featureName} 처리에 실패했습니다.`
                : isCompleted
                  ? message || `${featureName} 결과 생성이 완료되었습니다.`
                  : isRetrying
                    ? message || "AI 응답을 다시 요청하고 있습니다."
                    : message ||
                      currentStep?.label ||
                      `${featureName} 요청을 처리하고 있습니다.`}
            </h3>
            <p className="muted">
              {isFailed
                ? errorMessage || "일시적인 오류가 발생했습니다."
                : isCompleted
                  ? "잠시 후 결과 화면으로 자동 이동합니다."
                  : guide}
            </p>
          </div>
        </div>

        <div className="ai-job-step-list" aria-label="처리 단계">
          {steps.map((item, index) => {
            const state = getVisualState(index, currentIndex, normalizedStatus);
            return (
              <article className={`ai-job-step-item ${state}`} key={item.key}>
                <div className="ai-job-step-icon">
                  <StepIcon state={state} />
                </div>
                <div>
                  <b>{item.label}</b>
                  <p>{item.description}</p>
                </div>
              </article>
            );
          })}
        </div>

        <div className={`ai-job-loading-note ${isFailed ? "failed" : ""}`}>
          <b>{resolvedNoteTitle}</b>
          <p>{resolvedNoteDescription}</p>
        </div>

        {isFailed && <RefundSummary details={refundDetails} />}


        <div className="ai-job-loading-actions">
          {isFailed ? (
            <>
              {onPointHistory && (
                <button
                  className="ghost"
                  type="button"
                  onClick={onPointHistory}
                >
                  Point 내역 확인
                </button>
              )}
              {showRetryButton && (
                <button className="primary" type="button" onClick={onRetry}>
                  다시 요청하기
                </button>
              )}
            </>
          ) : (
            onBack && (
              <button className="ghost" type="button" onClick={onBack}>
                요청 화면으로 돌아가기
              </button>
            )
          )}
        </div>
      </section>
    </Screen>
  );
}
