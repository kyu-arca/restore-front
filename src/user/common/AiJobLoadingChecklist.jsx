const STEP_STATE = {
  DONE: "done",
  ACTIVE: "active",
  WAITING: "waiting",
  FAILED: "failed",
};

const SUCCESS_STATUSES = new Set(["SUCCESS", "DONE", "COMPLETED"]);
const FAILURE_STATUSES = new Set(["FAIL", "FAILED", "ERROR"]);

function normalizeStatus(value) {
  return String(value || "PROCESSING").trim().toUpperCase();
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

export default function AiJobLoadingChecklist({
  Screen,
  className = "",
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
  onBack,
  onRetry,
}) {
  const normalizedStatus = normalizeStatus(status);
  const currentIndex = getCurrentStepIndex(steps, step, normalizedStatus);
  const currentStep = steps[currentIndex] || steps[steps.length - 1];
  const isFailed =
    FAILURE_STATUSES.has(normalizedStatus) || Boolean(errorMessage);
  const isCompleted = SUCCESS_STATUSES.has(normalizedStatus) && !isFailed;
  const screenClassName = ["ai-job-loading-screen", className]
    .filter(Boolean)
    .join(" ");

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
              <span
                className="ai-loading-spinner large"
                aria-hidden="true"
              />
            )}
          </div>
          <div className="ai-job-loading-hero-copy">
            <span
              className={`tag ${isFailed ? "danger" : "green"}`}
            >
              {isFailed
                ? "처리 실패"
                : isCompleted
                  ? "처리 완료"
                  : "AI 분석 중"}
            </span>
            <h3>
              {isFailed
                ? "요청 처리에 실패했습니다."
                : isCompleted
                  ? message || "성과 확인 결과 생성이 완료되었습니다."
                  : message ||
                    currentStep?.label ||
                    "성과 확인 요청을 처리하고 있습니다."}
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

        <div className="ai-job-loading-note">
          <b>{noteTitle}</b>
          <p>{noteDescription}</p>
        </div>

        <div className="ai-job-loading-actions">
          <button className="ghost" type="button" onClick={onBack}>
            요청 화면으로 돌아가기
          </button>
          {isFailed && (
            <button className="primary" type="button" onClick={onRetry}>
              다시 요청하기
            </button>
          )}
        </div>
      </section>
    </Screen>
  );
}
