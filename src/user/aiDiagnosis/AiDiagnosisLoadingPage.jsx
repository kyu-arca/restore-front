import { useEffect, useMemo, useRef, useState } from "react";
import AiJobLoadingChecklist from "../common/AiJobLoadingChecklist";
import { getDiagnosisRequestStatus } from "./aiDiagnosisApi";
import { readJsonStorage, removeStorage, writeJsonStorage } from "../../common/storage";

const DIAGNOSIS_JOB_STORAGE_KEY = "restore-current-diagnosis-job";

const DIAGNOSIS_STEPS = [
  {
    key: "COLLECTING_DATA",
    label: "사업장 데이터 확인",
    description: "선택한 사업장과 분석 기간의 장부 데이터를 확인합니다.",
  },
  {
    key: "BUILDING_PROMPT",
    label: "AI 입력 데이터 구성",
    description: "매출·지출·손실·상품 데이터를 LLM 입력용으로 정리합니다.",
  },
  {
    key: "CALLING_LLM",
    label: "AI 진단 및 계획 생성",
    description: "LLM이 진단 결과와 실행계획 초안을 생성합니다.",
  },
  {
    key: "PARSING_RESULT",
    label: "응답 정리",
    description: "AI 응답을 결과 화면에서 사용할 JSON 구조로 정리합니다.",
  },
  {
    key: "SAVING_RESULT",
    label: "결과 저장",
    description: "진단 결과와 실행계획을 이력 조회가 가능하도록 저장합니다.",
  },
];

const DIAGNOSIS_PREVIEW_MESSAGES = {
  COLLECTING_DATA: "사업장 데이터를 확인하고 있습니다.",
  BUILDING_PROMPT: "AI 입력 데이터를 구성하고 있습니다.",
  CALLING_LLM: "AI가 진단 및 실행계획을 생성하고 있습니다.",
  PARSING_RESULT: "AI 응답을 결과 화면 구조로 정리하고 있습니다.",
  SAVING_RESULT: "진단 결과와 실행계획을 저장하고 있습니다.",
};

function getNextPreviewStep(currentStep) {
  const currentIndex = DIAGNOSIS_STEPS.findIndex((item) => item.key === currentStep);
  const nextIndex = currentIndex < 0 ? 0 : (currentIndex + 1) % DIAGNOSIS_STEPS.length;
  return DIAGNOSIS_STEPS[nextIndex];
}

function normalizeDiagnosisJob(response = {}, fallback = {}) {
  return {
    diagnosisId: response.diagnosisId ?? response.id ?? fallback.diagnosisId,
    status: response.status || fallback.status || "PROCESSING",
    step: response.step || fallback.step || "COLLECTING_DATA",
    message: response.message || fallback.message || "AI 진단 요청을 처리하고 있습니다.",
    createdAt: fallback.createdAt || response.createdAt || new Date().toISOString(),
  };
}

export default function AiDiagnosisLoadingPage({ ctx }) {
  const {
    Screen,
    currentDiagnosisJob,
    go,
    page,
    setCurrentDiagnosisJob,
    setDiagnosisRequested,
    setSelectedHistoryDiagnosis,
    showMessage,
  } = ctx;

  const storedJob = useMemo(() => readJsonStorage(DIAGNOSIS_JOB_STORAGE_KEY, null), []);
  const [job, setJob] = useState(() => currentDiagnosisJob || storedJob);
  const [errorMessage, setErrorMessage] = useState("");
  const jobRef = useRef(job);

  useEffect(() => {
    jobRef.current = job;
  }, [job]);

  useEffect(() => {
    if (currentDiagnosisJob) setJob(currentDiagnosisJob);
  }, [currentDiagnosisJob]);

  useEffect(() => {
    if (page !== "diagnosis-loading" || !job?.diagnosisId || !job?.previewMode || errorMessage) return undefined;

    const intervalId = window.setInterval(() => {
      setJob((prevJob) => {
        const nextStep = getNextPreviewStep(prevJob?.step);
        const nextJob = {
          ...prevJob,
          status: "PROCESSING",
          step: nextStep.key,
          message: DIAGNOSIS_PREVIEW_MESSAGES[nextStep.key] || nextStep.label,
          previewMode: true,
        };
        setCurrentDiagnosisJob(nextJob);
        writeJsonStorage(DIAGNOSIS_JOB_STORAGE_KEY, nextJob);
        return nextJob;
      });
    }, 1800);

    return () => window.clearInterval(intervalId);
  }, [errorMessage, job?.diagnosisId, job?.previewMode, page, setCurrentDiagnosisJob]);

  useEffect(() => {
    const diagnosisId = job?.diagnosisId;
    const isPreviewMode = job?.previewMode;

    if (page !== "diagnosis-loading" || !diagnosisId || isPreviewMode || errorMessage) {
      return undefined;
    }

    let stopped = false;
    let isPolling = false;
    let completedTimer = null;

    const poll = async () => {
      if (stopped || isPolling) return;

      isPolling = true;

      try {
        const response = await getDiagnosisRequestStatus(diagnosisId);

        if (stopped) return;

        const fallbackJob = jobRef.current || { diagnosisId };
        const nextJob = normalizeDiagnosisJob(response, fallbackJob);

        setJob(nextJob);
        setCurrentDiagnosisJob(nextJob);
        writeJsonStorage(DIAGNOSIS_JOB_STORAGE_KEY, nextJob);

        if (nextJob.status === "COMPLETED") {
          stopped = true;

          setDiagnosisRequested(true);
          setSelectedHistoryDiagnosis(null);
          removeStorage(DIAGNOSIS_JOB_STORAGE_KEY);
          showMessage("AI 진단 및 계획 생성이 완료되었습니다.");

          completedTimer = window.setTimeout(() => {
            go("diagnosis-result", { replace: true });
          }, 700);
        }

        if (nextJob.status === "FAILED") {
          stopped = true;
          setErrorMessage(nextJob.message || "AI 진단 생성에 실패했습니다.");
        }
      } catch (error) {
        if (stopped) return;

        stopped = true;
        console.error("[re:store] diagnosis status polling failed", error);
        setErrorMessage("AI 진단 상태를 조회하지 못했습니다. 백엔드 API 연결과 status endpoint를 확인하세요.");
      } finally {
        isPolling = false;
      }
    };

    poll();

    const intervalId = window.setInterval(poll, 3000);

    return () => {
      stopped = true;
      window.clearInterval(intervalId);

      if (completedTimer) {
        window.clearTimeout(completedTimer);
      }
    };
  }, [
    page,
    job?.diagnosisId,
    job?.previewMode,
    errorMessage,
    go,
    setCurrentDiagnosisJob,
    setDiagnosisRequested,
    setSelectedHistoryDiagnosis,
    showMessage,
  ]);

  if (page !== "diagnosis-loading") return null;

  if (!job?.diagnosisId) {
    return (
      <Screen className="ai-job-loading-screen" title="AI 진단 요청" subtitle="진행 중인 진단 요청을 찾을 수 없습니다.">
        <section className="empty-state">
          <h3>진단 요청 정보가 없습니다.</h3>
          <p>진단 요청 화면에서 다시 요청해 주세요.</p>
          <button className="primary" type="button" onClick={() => go("diagnosis-start", { replace: true })}>진단 요청으로 이동</button>
        </section>
      </Screen>
    );
  }

  return (
    <AiJobLoadingChecklist
      Screen={Screen}
      title="AI 진단 및 계획 생성 중"
      subtitle={job.previewMode ? "백엔드 API 호출 없이 로딩 화면 디자인을 확인하는 미리보기입니다." : "요청 데이터 저장 후 백엔드에서 LLM 진단과 실행계획 생성을 진행합니다."}
      guide={job.previewMode ? "미리보기 모드에서는 단계가 자동으로 반복됩니다. 실제 요청이나 LLM 호출은 발생하지 않습니다." : "보통 1~2분 정도 걸릴 수 있습니다. 완료되면 자동으로 결과 화면으로 이동합니다."}
      status={errorMessage ? "FAILED" : job.status}
      step={job.step}
      message={job.message}
      steps={DIAGNOSIS_STEPS}
      errorMessage={errorMessage}
      onBack={() => go("diagnosis-start")}
      onRetry={() => {
        removeStorage(DIAGNOSIS_JOB_STORAGE_KEY);
        setCurrentDiagnosisJob(null);
        go("diagnosis-start", { replace: true });
      }}
    />
  );
}
