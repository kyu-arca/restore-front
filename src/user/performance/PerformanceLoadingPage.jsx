import { useEffect, useMemo, useState } from "react";
import AiJobLoadingChecklist from "../common/AiJobLoadingChecklist";
import { getPerformanceTrackingStatus } from "./performanceApi";
import {
  readJsonStorage,
  removeStorage,
  writeJsonStorage,
} from "../../common/storage";

const PERFORMANCE_JOB_STORAGE_KEY = "restore-current-performance-job";

const PERFORMANCE_STEPS = [
  {
    key: "COLLECTING_DATA",
    label: "실행계획 데이터 확인",
    description: "선택한 실행계획과 주차별 실행 기록을 확인합니다.",
  },
  {
    key: "BUILDING_PROMPT",
    label: "성과 지표 구성",
    description: "매출·지출·손실 데이터에서 추적 가능한 지표만 정리합니다.",
  },
  {
    key: "CALLING_LLM",
    label: "AI 성과 해석",
    description: "AI가 실행계획 이후 관찰된 지표 변화를 해석합니다.",
  },
  {
    key: "PARSING_RESULT",
    label: "응답 정리",
    description: "AI 응답을 성과 확인 화면에서 볼 수 있게 정리합니다.",
  },
  {
    key: "SAVING_RESULT",
    label: "성과 확인 결과 저장",
    description: "결과를 나중에 다시 볼 수 있도록 저장합니다.",
  },
];

const PERFORMANCE_PREVIEW_MESSAGES = {
  COLLECTING_DATA: "실행계획 데이터를 확인하고 있습니다.",
  BUILDING_PROMPT: "성과 확인 지표와 필요한 장부 데이터를 정리하고 있습니다.",
  CALLING_LLM: "AI가 실행계획 이후 지표 변화를 해석하고 있습니다.",
  PARSING_RESULT: "AI 응답을 성과 확인 화면에 맞게 정리하고 있습니다.",
  SAVING_RESULT: "성과 확인 결과를 저장하고 있습니다.",
};

function getNextPreviewStep(currentStep) {
  const currentIndex = PERFORMANCE_STEPS.findIndex(
    (item) => item.key === currentStep,
  );
  const nextIndex =
    currentIndex < 0 ? 0 : (currentIndex + 1) % PERFORMANCE_STEPS.length;
  return PERFORMANCE_STEPS[nextIndex];
}

function normalizePerformanceJob(response = {}, fallback = {}) {
  const performanceTrackingId =
    response.performanceTrackingId ??
    response.trackingId ??
    response.performance_tracking_id ??
    response.id ??
    fallback.performanceTrackingId;

  return {
    performanceTrackingId,
    status: response.status || fallback.status || "PROCESSING",
    step: response.step || fallback.step || "COLLECTING_DATA",
    message:
      response.message ||
      fallback.message ||
      "성과 확인 요청을 처리하고 있습니다.",
    createdAt:
      fallback.createdAt || response.createdAt || new Date().toISOString(),
  };
}

export default function PerformanceLoadingPage({ ctx }) {
  const {
    Screen,
    currentPerformanceJob,
    go,
    page,
    setCurrentPerformanceJob,
    setSelectedPerformanceResultId,
    showMessage,
  } = ctx;

  const storedJob = useMemo(
    () => readJsonStorage(PERFORMANCE_JOB_STORAGE_KEY, null),
    [],
  );
  const [job, setJob] = useState(() => currentPerformanceJob || storedJob);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (!currentPerformanceJob) return undefined;

    const timerId = window.setTimeout(() => setJob(currentPerformanceJob), 0);
    return () => window.clearTimeout(timerId);
  }, [currentPerformanceJob]);

  useEffect(() => {
    if (
      page !== "performance-loading" ||
      !job?.performanceTrackingId ||
      !job?.previewMode ||
      errorMessage
    )
      return undefined;

    const intervalId = window.setInterval(() => {
      setJob((prevJob) => {
        const nextStep = getNextPreviewStep(prevJob?.step);
        const nextJob = {
          ...prevJob,
          status: "PROCESSING",
          step: nextStep.key,
          message: PERFORMANCE_PREVIEW_MESSAGES[nextStep.key] || nextStep.label,
          previewMode: true,
        };
        setCurrentPerformanceJob(nextJob);
        writeJsonStorage(PERFORMANCE_JOB_STORAGE_KEY, nextJob);
        return nextJob;
      });
    }, 1800);

    return () => window.clearInterval(intervalId);
  }, [
    errorMessage,
    job?.performanceTrackingId,
    job?.previewMode,
    page,
    setCurrentPerformanceJob,
  ]);

  useEffect(() => {
    if (
      page !== "performance-loading" ||
      !job?.performanceTrackingId ||
      job?.previewMode ||
      errorMessage
    )
      return undefined;

    let stopped = false;
    let completedTimer = null;

    const poll = async () => {
      try {
        const response = await getPerformanceTrackingStatus(
          job.performanceTrackingId,
        );
        if (stopped) return;

        const nextJob = normalizePerformanceJob(response, job);
        setJob(nextJob);
        setCurrentPerformanceJob(nextJob);
        writeJsonStorage(PERFORMANCE_JOB_STORAGE_KEY, nextJob);

        if (nextJob.status === "COMPLETED") {
          setSelectedPerformanceResultId(nextJob.performanceTrackingId);
          removeStorage(PERFORMANCE_JOB_STORAGE_KEY);
          showMessage("성과 확인 결과 생성이 완료되었습니다.");
          completedTimer = window.setTimeout(
            () => go("performance-result", { replace: true }),
            700,
          );
        }

        if (nextJob.status === "FAILED") {
          setErrorMessage(
            nextJob.message || "성과 확인 결과 생성에 실패했습니다.",
          );
        }
      } catch (error) {
        if (stopped) return;
        console.error("[re:store] performance status polling failed", error);
        setErrorMessage(
          "성과 확인 상태를 조회하지 못했습니다. 잠시 후 다시 시도해 주세요.",
        );
      }
    };

    poll();
    const intervalId = window.setInterval(poll, 3000);

    return () => {
      stopped = true;
      window.clearInterval(intervalId);
      if (completedTimer) window.clearTimeout(completedTimer);
    };
  }, [
    errorMessage,
    go,
    job,
    page,
    setCurrentPerformanceJob,
    setSelectedPerformanceResultId,
    showMessage,
  ]);

  if (page !== "performance-loading") return null;

  if (!job?.performanceTrackingId) {
    return (
      <Screen
        className="ai-job-loading-screen"
        title="성과 확인 요청"
        subtitle="진행 중인 성과 확인 요청을 찾을 수 없습니다."
      >
        <section className="empty-state">
          <h3>성과 확인 요청 정보가 없습니다.</h3>
          <p>성과 확인 요청 화면에서 다시 요청해 주세요.</p>
          <button
            className="primary"
            type="button"
            onClick={() => go("performance", { replace: true })}
          >
            성과 확인 요청으로 이동
          </button>
        </section>
      </Screen>
    );
  }

  return (
    <AiJobLoadingChecklist
      Screen={Screen}
      title="성과 확인 결과 생성 중"
      subtitle={
        job.previewMode
          ? "분석 준비 화면을 확인하는 미리보기입니다."
          : "요청이 저장되면 AI가 실행 이후 지표 변화를 해석합니다."
      }
      guide={
        job.previewMode
          ? "미리보기 모드에서는 단계가 자동으로 반복됩니다. 실제 요청은 발생하지 않습니다."
          : "보통 1~2분 정도 걸릴 수 있습니다. 완료되면 자동으로 결과 화면으로 이동합니다."
      }
      status={errorMessage ? "FAILED" : job.status}
      step={job.step}
      message={job.message}
      steps={PERFORMANCE_STEPS}
      errorMessage={errorMessage}
      onBack={() => go("performance")}
      onRetry={() => {
        removeStorage(PERFORMANCE_JOB_STORAGE_KEY);
        setCurrentPerformanceJob(null);
        go("performance", { replace: true });
      }}
    />
  );
}
