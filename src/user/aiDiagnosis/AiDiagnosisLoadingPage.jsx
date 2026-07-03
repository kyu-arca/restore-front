import { useEffect, useMemo, useRef, useState } from "react";
import { readJsonStorage, writeJsonStorage, writeStorage } from "../../common/storage";
import { getDiagnosisStatus } from "./aiDiagnosisApi";
import { DIAGNOSIS_JOB_STORAGE_KEY, LAST_DIAGNOSIS_ID_STORAGE_KEY } from "./diagnosisStorage";

const STEP_LABELS = {
  REQUESTED: "진단 요청 접수",
  COLLECTING_DATA: "장부 데이터 수집",
  BUILDING_PROMPT: "AI 입력 정리",
  PROCESSING: "AI 분석 중",
  ANALYZING: "AI 분석 중",
  CALLING_LLM: "AI 진단/계획 생성",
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
    description: "데이터 근거를 바탕으로 핵심 문제와 4주 실행계획을 생성합니다.",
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

const PREVIEW_STEPS = STEP_FLOW.filter((item) => item.key !== "COMPLETED");

function getStepLabel(step) {
  return STEP_LABELS[String(step || "").toUpperCase()] || step || "진행 중";
}

function normalizeStep(step, status) {
  const rawStep = String(step || "").toUpperCase();
  const rawStatus = String(status || "").toUpperCase();

  if (rawStatus === "COMPLETED" || rawStep === "COMPLETED") return "COMPLETED";
  if (rawStatus === "FAILED" || rawStep === "FAILED") return "FAILED";
  if (rawStep === "PROCESSING" || rawStep === "ANALYZING") return "CALLING_LLM";
  if (STEP_FLOW.some((item) => item.key === rawStep)) return rawStep;
  if (rawStatus === "PROCESSING") return "CALLING_LLM";
  return "REQUESTED";
}

function getStepState(itemKey, activeStep, status) {
  const activeIndex = STEP_FLOW.findIndex((item) => item.key === activeStep);
  const itemIndex = STEP_FLOW.findIndex((item) => item.key === itemKey);
  const isFailed = String(status || "").toUpperCase() === "FAILED" || activeStep === "FAILED";

  if (isFailed && itemIndex === Math.max(activeIndex, 0)) return "failed";
  if (activeStep === "COMPLETED") return "done";
  if (itemIndex < activeIndex) return "done";
  if (itemIndex === activeIndex) return "active";
  return "pending";
}

function StepIcon({ state, index }) {
  if (state === "done") return <span className="ai-job-step-icon">✓</span>;
  if (state === "active") return <span className="ai-job-step-icon"><span className="ai-loading-spinner" aria-hidden="true" /></span>;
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
  if (request.startDate && request.endDate) return `${request.startDate} ~ ${request.endDate}`;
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

  const storedJob = useMemo(() => readJsonStorage(DIAGNOSIS_JOB_STORAGE_KEY, null), []);
  const initialJob = currentDiagnosisJob || storedJob;
  const initialJobRef = useRef(initialJob || null);
  const requestInfoRef = useRef(initialJob?.request || {});
  const pollingRef = useRef(false);
  const goRef = useRef(go);
  const diagnosisId = initialJob?.diagnosisId || initialJob?.diagnosis_id;

  const [statusInfo, setStatusInfo] = useState(initialJob || null);
  const [errorMessage, setErrorMessage] = useState("");
  const requestInfo = statusInfo?.request || initialJob?.request || {};
  const isPreviewMode = Boolean(statusInfo?.previewMode || initialJob?.previewMode);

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
    if (page !== "diagnosis-loading" || !diagnosisId || !isPreviewMode) return undefined;

    const intervalId = window.setInterval(() => {
      setStatusInfo((prevStatusInfo) => {
        const currentStep = normalizeStep(prevStatusInfo?.step, prevStatusInfo?.status);
        const currentIndex = PREVIEW_STEPS.findIndex((item) => item.key === currentStep);
        const nextStep = PREVIEW_STEPS[(currentIndex + 1) % PREVIEW_STEPS.length] || PREVIEW_STEPS[0];
        const nextStatusInfo = {
          ...(prevStatusInfo || initialJobRef.current || {}),
          diagnosisId,
          status: "PROCESSING",
          step: nextStep.key,
          message: `${nextStep.label} 단계 미리보기 중입니다.`,
          previewMode: true,
          request: requestInfoRef.current,
        };

        setCurrentDiagnosisJob?.(nextStatusInfo);
        writeJsonStorage(DIAGNOSIS_JOB_STORAGE_KEY, nextStatusInfo);
        return nextStatusInfo;
      });
    }, 1800);

    return () => window.clearInterval(intervalId);
  }, [diagnosisId, isPreviewMode, page, setCurrentDiagnosisJob]);

  useEffect(() => {
    if (page !== "diagnosis-loading" || !diagnosisId || isPreviewMode) return undefined;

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
          diagnosisId: response?.diagnosisId ?? response?.diagnosis_id ?? diagnosisId,
          status: response?.status || "PROCESSING",
          step: response?.step || "PROCESSING",
          message: response?.message || "AI 진단을 진행하고 있습니다.",
          request: requestInfoRef.current,
        };

        setStatusInfo(nextStatusInfo);
        setCurrentDiagnosisJob?.(nextStatusInfo);
        writeJsonStorage(DIAGNOSIS_JOB_STORAGE_KEY, nextStatusInfo);
        writeStorage(LAST_DIAGNOSIS_ID_STORAGE_KEY, String(nextStatusInfo.diagnosisId));

        const status = String(nextStatusInfo.status || "").toUpperCase();
        const step = String(nextStatusInfo.step || "").toUpperCase();

        if (status === "COMPLETED" || step === "COMPLETED") {
          goRef.current?.("diagnosis-result", { replace: true });
          return;
        }

        if (status === "FAILED" || step === "FAILED") {
          setErrorMessage(nextStatusInfo.message || "AI 진단 처리에 실패했습니다.");
          return;
        }

        timerId = window.setTimeout(poll, 3000);
      } catch (error) {
        if (stopped) return;
        console.error("[re:store] diagnosis status polling failed", error);
        setErrorMessage("AI 진단 진행 상태를 확인하지 못했습니다. 백엔드 status endpoint를 확인하세요.");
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
  }, [diagnosisId, isPreviewMode, page, setCurrentDiagnosisJob]);

  if (page !== "diagnosis-loading") return null;

  if (!diagnosisId) {
    return (
      <Screen className="diagnosis-loading-screen ai-job-loading-screen compact-one-page" title="AI 진단 진행" subtitle="진단 요청 정보를 찾지 못했습니다.">
        <section className="empty-state">
          <h3>진단 요청 정보가 없습니다.</h3>
          <p>AI 진단 요청 화면에서 다시 시작해 주세요.</p>
          <FooterActions>
            <button className="primary" type="button" onClick={() => go("diagnosis-start", { replace: true })}>진단 요청으로 이동</button>
          </FooterActions>
        </section>
      </Screen>
    );
  }

  const status = String(statusInfo?.status || "PROCESSING").toUpperCase();
  const step = String(statusInfo?.step || "PROCESSING").toUpperCase();
  const activeStep = normalizeStep(step, status);
  const isCompleted = status === "COMPLETED" || step === "COMPLETED";
  const isFailed = status === "FAILED" || step === "FAILED" || Boolean(errorMessage);
  const currentMessage = statusInfo?.message || "장부 데이터와 사업장 정보를 기준으로 AI 진단을 생성하고 있습니다.";

  return (
    <Screen
      className="diagnosis-loading-screen ai-job-loading-screen compact-one-page"
      title={isPreviewMode ? "AI 진단 로딩 미리보기" : "AI 진단 진행 중"}
      subtitle={isPreviewMode ? "실제 진단 요청 없이 로딩 UI 흐름을 확인합니다." : `${requestInfo.businessName || "선택한 사업장"}의 AI 진단 결과를 생성하고 있습니다.`}
    >
      <section className="card ai-job-loading-card enhanced">
        <div className="ai-job-loading-hero">
          <div className={`ai-job-loading-orb ${isFailed ? "failed" : ""}`}>
            {isFailed ? "!" : <span className="ai-loading-spinner large" aria-hidden="true" />}
          </div>
          <div>
            <span className={`tag ${isFailed ? "danger" : "green"}`}>{isPreviewMode ? "PREVIEW" : status}</span>
            <h3>{isFailed ? "진행 상태 확인 필요" : getStepLabel(step)}</h3>
            <p className="muted">{isFailed ? errorMessage : currentMessage}</p>
          </div>
        </div>

        <div className="ai-job-loading-layout">
          <section className="ai-job-status-panel">
            <div className="section-heading-row compact">
              <div>
                <small>진행 단계</small>
                <h3>AI가 처리 중인 작업</h3>
              </div>
              <span className="tag green">{isPreviewMode ? "미리보기" : "3초마다 확인"}</span>
            </div>

            <div className="ai-job-step-list">
              {STEP_FLOW.map((item, index) => {
                const state = getStepState(item.key, activeStep, status);
                return (
                  <article key={item.key} className={`ai-job-step-item ${state}`}>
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
                <div><dt>분석 기간</dt><dd>{formatPeriod(requestInfo)}</dd></div>
                <div><dt>진단 목적</dt><dd>{requestInfo.purpose || "전체 진단"}</dd></div>
                <div><dt>사업장</dt><dd>{requestInfo.businessName || "확인 중"}</dd></div>
              </dl>
              {requestInfo.concern && <p className="ai-job-concern">“{requestInfo.concern}”</p>}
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
                <li>성과추적에 사용할 기준 지표</li>
              </ul>
            </LoadingInfoCard>

            <div className="ai-job-loading-note compact">
              <b>{isPreviewMode ? "미리보기 모드입니다." : "완료되면 자동 이동합니다."}</b>
              <p>{isPreviewMode ? "단계가 자동으로 반복되며 실제 API 호출이나 결과 저장은 발생하지 않습니다." : "AI 응답 속도와 데이터 양에 따라 시간이 조금 더 걸릴 수 있습니다. 이 화면을 닫지 말고 기다려 주세요."}</p>
            </div>
          </aside>
        </div>
      </section>

      <FooterActions>
        <button className="ghost" type="button" onClick={() => go("diagnosis-start")}>진단 요청으로 돌아가기</button>
        <button
          className="primary"
          type="button"
          disabled={!isCompleted || isPreviewMode}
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
