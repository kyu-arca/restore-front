const STEP_STATE = {
  DONE: "done",
  ACTIVE: "active",
  WAITING: "waiting",
  FAILED: "failed",
};

function getCurrentStepIndex(steps, currentStep, status) {
  if (status === "COMPLETED") return steps.length;
  if (status === "FAILED") return Math.max(0, steps.findIndex((item) => item.key === currentStep));
  const index = steps.findIndex((item) => item.key === currentStep);
  return index < 0 ? 0 : index;
}

function getVisualState(index, currentIndex, status) {
  if (status === "FAILED" && index === currentIndex) return STEP_STATE.FAILED;
  if (status === "COMPLETED" || index < currentIndex) return STEP_STATE.DONE;
  if (index === currentIndex) return STEP_STATE.ACTIVE;
  return STEP_STATE.WAITING;
}

function StepIcon({ state }) {
  if (state === STEP_STATE.DONE) return <span aria-hidden="true">✓</span>;
  if (state === STEP_STATE.FAILED) return <span aria-hidden="true">!</span>;
  if (state === STEP_STATE.ACTIVE) return <span className="ai-loading-spinner" aria-hidden="true" />;
  return <span aria-hidden="true">·</span>;
}

export default function AiJobLoadingChecklist({
  Screen,
  title,
  subtitle,
  guide,
  status = "PROCESSING",
  step,
  message,
  steps = [],
  errorMessage,
  onBack,
  onRetry,
}) {
  const currentIndex = getCurrentStepIndex(steps, step, status);
  const currentStep = steps[currentIndex] || steps[steps.length - 1];
  const isFailed = status === "FAILED" || Boolean(errorMessage);

  return (
    <Screen className="ai-job-loading-screen" title={title} subtitle={subtitle}>
      <section className="card ai-job-loading-card">
        <div className="ai-job-loading-hero">
          <div className={`ai-job-loading-orb ${isFailed ? "failed" : ""}`}>
            {isFailed ? "!" : <span className="ai-loading-spinner large" aria-hidden="true" />}
          </div>
          <div>
            <span className={`tag ${isFailed ? "danger" : "green"}`}>{isFailed ? "처리 실패" : "AI 처리 중"}</span>
            <h3>{isFailed ? "요청 처리에 실패했습니다." : message || currentStep?.label || "AI가 요청을 처리하고 있습니다."}</h3>
            <p className="muted">{isFailed ? errorMessage || "일시적인 오류가 발생했습니다." : guide}</p>
          </div>
        </div>

        <div className="ai-job-step-list" aria-label="AI 처리 단계">
          {steps.map((item, index) => {
            const state = getVisualState(index, currentIndex, status);
            return (
              <article className={`ai-job-step-item ${state}`} key={item.key}>
                <div className="ai-job-step-icon"><StepIcon state={state} /></div>
                <div>
                  <b>{item.label}</b>
                  <p>{item.description}</p>
                </div>
              </article>
            );
          })}
        </div>

        <div className="ai-job-loading-note">
          <b>정확한 % 진행률은 표시하지 않습니다.</b>
          <p>LLM 응답 대기 구간은 내부 진행률을 알 수 없어, 실제 백엔드 step 기준으로 완료 여부만 표시합니다.</p>
        </div>

        <div className="ai-job-loading-actions">
          <button className="ghost" type="button" onClick={onBack}>요청 화면으로 돌아가기</button>
          {isFailed && <button className="primary" type="button" onClick={onRetry}>다시 요청하기</button>}
        </div>
      </section>
    </Screen>
  );
}
