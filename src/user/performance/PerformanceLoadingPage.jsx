import { useEffect, useMemo, useRef, useState } from "react";
import AiJobLoadingChecklist from "../common/AiJobLoadingChecklist";
import { getPerformanceTrackingStatus } from "./performanceApi";
import {
  readJsonStorage,
  removeStorage,
  writeJsonStorage,
} from "../../common/storage";
import { PERFORMANCE_JOB_STORAGE_KEY } from "./performanceConstants";

const PERFORMANCE_STEPS = [
  {
    key: "COLLECTING_DATA",
    label: "실행계획 데이터 확인",
    description: "선택한 실행계획과 주차별 실행 기록을 확인합니다.",
  },
  {
    key: "BUILDING_PROMPT",
    label: "성과 지표 구성",
    description: "매출·지출·손실 데이터에서 확인 가능한 지표를 정리합니다.",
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

const COMPLETED_STATUSES = new Set(["SUCCESS", "DONE", "COMPLETED"]);
const FAILED_STATUSES = new Set(["FAIL", "FAILED", "ERROR"]);

function normalizeStatus(value) {
  return String(value || "PROCESSING").trim().toUpperCase();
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
    status: normalizeStatus(response.status || fallback.status),
    step: String(response.step || fallback.step || "COLLECTING_DATA")
      .trim()
      .toUpperCase(),
    message:
      response.message ||
      fallback.message ||
      "성과 확인 요청을 처리하고 있습니다.",
    createdAt:
      fallback.createdAt || response.createdAt || new Date().toISOString(),
    completedAt: response.completedAt || fallback.completedAt || null,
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
  const [job, setJob] = useState(() =>
    normalizePerformanceJob(currentPerformanceJob || storedJob || {}),
  );
  const [errorMessage, setErrorMessage] = useState("");
  const latestJobRef = useRef(job);
  const goRef = useRef(go);
  const showMessageRef = useRef(showMessage);
  const completionScheduledRef = useRef(false);

  useEffect(() => {
    latestJobRef.current = job;
  }, [job]);

  useEffect(() => {
    goRef.current = go;
  }, [go]);

  useEffect(() => {
    showMessageRef.current = showMessage;
  }, [showMessage]);

  useEffect(() => {
    if (!currentPerformanceJob?.performanceTrackingId) return;
    const nextJob = normalizePerformanceJob(
      currentPerformanceJob,
      latestJobRef.current,
    );
    latestJobRef.current = nextJob;
    setJob(nextJob);
  }, [currentPerformanceJob]);

  const trackingId = job?.performanceTrackingId;
  const normalizedStatus = normalizeStatus(job?.status);
  const isCompleted = COMPLETED_STATUSES.has(normalizedStatus);
  const isFailed = FAILED_STATUSES.has(normalizedStatus);

  useEffect(() => {
    completionScheduledRef.current = false;
  }, [trackingId]);

  useEffect(() => {
    if (page !== "performance-loading" || !trackingId) return undefined;
    if (isCompleted || isFailed) return undefined;

    let stopped = false;
    let intervalId = null;

    const poll = async () => {
      try {
        const response = await getPerformanceTrackingStatus(trackingId);
        if (stopped) return;

        const nextJob = normalizePerformanceJob(response, latestJobRef.current);
        latestJobRef.current = nextJob;
        setJob(nextJob);
        setCurrentPerformanceJob(nextJob);
        writeJsonStorage(PERFORMANCE_JOB_STORAGE_KEY, nextJob);

        if (
          COMPLETED_STATUSES.has(nextJob.status) ||
          FAILED_STATUSES.has(nextJob.status)
        ) {
          if (intervalId) window.clearInterval(intervalId);
        }

        if (FAILED_STATUSES.has(nextJob.status)) {
          setErrorMessage(
            nextJob.message || "성과 확인 결과 생성에 실패했습니다.",
          );
        }
      } catch (error) {
        if (stopped) return;
        console.error("[re:store] performance status polling failed", error);
        if (intervalId) window.clearInterval(intervalId);
        setErrorMessage(
          "성과 확인 상태를 조회하지 못했습니다. 잠시 후 다시 시도해 주세요.",
        );
      }
    };

    void poll();
    intervalId = window.setInterval(poll, 3000);

    return () => {
      stopped = true;
      if (intervalId) window.clearInterval(intervalId);
    };
  }, [
    isCompleted,
    isFailed,
    page,
    setCurrentPerformanceJob,
    trackingId,
  ]);

  useEffect(() => {
    if (page !== "performance-loading" || !trackingId || !isCompleted) {
      return undefined;
    }
    if (completionScheduledRef.current) return undefined;

    completionScheduledRef.current = true;
    setSelectedPerformanceResultId(trackingId);
    removeStorage(PERFORMANCE_JOB_STORAGE_KEY);

    const redirectTimer = window.setTimeout(() => {
      goRef.current("performance-result", { replace: true });
      setCurrentPerformanceJob(null);
      showMessageRef.current("성과 확인 결과 생성이 완료되었습니다.");
    }, 500);

    return () => window.clearTimeout(redirectTimer);
  }, [
    isCompleted,
    page,
    setCurrentPerformanceJob,
    setSelectedPerformanceResultId,
    trackingId,
  ]);

  if (page !== "performance-loading") return null;

  if (!trackingId) {
    return (
      <Screen
        className="ai-job-loading-screen"
        title="성과 확인 요청"
        subtitle="진행 중인 성과 확인 요청을 찾을 수 없습니다."
      >
        <section className="empty-state">
          <h3>성과 확인 요청 정보가 없습니다.</h3>
          <p>성과 확인 화면에서 다시 요청해 주세요.</p>
          <button
            className="primary"
            type="button"
            onClick={() => goRef.current("performance", { replace: true })}
          >
            성과 확인하기로 이동
          </button>
        </section>
      </Screen>
    );
  }

  return (
    <AiJobLoadingChecklist
      Screen={Screen}
      title="성과 확인 결과 생성 중"
      subtitle="요청한 기간의 장부와 실행 기록을 바탕으로 AI가 성과를 해석합니다."
      guide="보통 1~2분 정도 걸릴 수 있습니다. 완료되면 자동으로 결과 화면으로 이동합니다."
      status={errorMessage ? "FAILED" : job.status}
      step={job.step}
      message={job.message}
      steps={PERFORMANCE_STEPS}
      errorMessage={errorMessage}
      onBack={() => goRef.current("performance")}
      onRetry={() => {
        removeStorage(PERFORMANCE_JOB_STORAGE_KEY);
        setCurrentPerformanceJob(null);
        goRef.current("performance", { replace: true });
      }}
    />
  );
}
