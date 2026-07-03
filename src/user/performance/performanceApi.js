import apiClient from "../../common/apiClient";
import { canUseResourceApi, createResourceApi } from "../../common/resourceApi";
import {
  performancePlanCandidates,
  performanceResults,
} from "./performanceMockData";

const BASE_PATH = "/performance";
const PERFORMANCE_TRACKING_REQUEST_PATH = "/performance-trackings";

const MOCK_STEPS = [
  "COLLECTING_DATA",
  "BUILDING_PROMPT",
  "CALLING_LLM",
  "PARSING_RESULT",
  "SAVING_RESULT",
];

function sleep(ms) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

function getMockElapsedMs(id) {
  const timestamp = Number(String(id || "").replace(/\D/g, "").slice(-13));
  if (!Number.isFinite(timestamp) || timestamp <= 0) return 0;
  return Date.now() - timestamp;
}

function createMockPerformanceResponse() {
  return {
    performanceTrackingId: `MOCK-TRK-${Date.now()}`,
    status: "PROCESSING",
    step: "COLLECTING_DATA",
    message: "성과추적 요청이 접수되었습니다. 실제 API 연결 전 임시 로딩으로 동작합니다.",
  };
}

function getMockPerformanceStatus(id) {
  const elapsedMs = getMockElapsedMs(id);
  const stepIndex = Math.min(MOCK_STEPS.length - 1, Math.floor(elapsedMs / 3000));

  if (elapsedMs >= 15000) {
    return {
      performanceTrackingId: id,
      status: "COMPLETED",
      step: "SAVING_RESULT",
      message: "성과추적 결과 생성이 완료되었습니다.",
    };
  }

  return {
    performanceTrackingId: id,
    status: "PROCESSING",
    step: MOCK_STEPS[stepIndex],
    message: "성과추적 결과를 생성하고 있습니다.",
  };
}

export function canUsePerformanceApi() {
  return canUseResourceApi();
}

export async function createPerformanceTrackingRequest(payload) {
  if (!canUsePerformanceApi()) {
    await sleep(400);
    return createMockPerformanceResponse(payload);
  }

  return apiClient.post(PERFORMANCE_TRACKING_REQUEST_PATH, payload);
}

export async function getPerformanceTrackingStatus(performanceTrackingId) {
  if (!canUsePerformanceApi()) {
    await sleep(250);
    return getMockPerformanceStatus(performanceTrackingId);
  }

  return apiClient.get(`${PERFORMANCE_TRACKING_REQUEST_PATH}/${performanceTrackingId}/status`);
}

export async function getAvailablePerformancePlans(businessId) {
  if (!canUsePerformanceApi()) {
    await sleep(250);
    return performancePlanCandidates;
  }

  return apiClient.get(`${PERFORMANCE_TRACKING_REQUEST_PATH}/available-plans`, {
    params: { businessId },
  });
}

export async function getPerformanceTrackingHistory(businessId) {
  if (!canUsePerformanceApi()) {
    await sleep(250);
    return performanceResults;
  }

  return apiClient.get(PERFORMANCE_TRACKING_REQUEST_PATH, {
    params: { businessId },
  });
}

export async function getPerformanceTrackingResult(performanceTrackingId) {
  if (!canUsePerformanceApi()) {
    await sleep(200);
    return performanceResults.find((item) => String(item.performance_tracking_id) === String(performanceTrackingId));
  }

  return apiClient.get(`${PERFORMANCE_TRACKING_REQUEST_PATH}/${performanceTrackingId}`);
}

export const performanceApi = createResourceApi(BASE_PATH);

export const performanceApiPaths = {
  planCandidates: `${PERFORMANCE_TRACKING_REQUEST_PATH}/available-plans?businessId={businessId}`,
  requestPreview: "/user/performance/preview",
  requestTracking: "/user/performance/request",
  requestTrackingJob: PERFORMANCE_TRACKING_REQUEST_PATH,
  trackingStatus: `${PERFORMANCE_TRACKING_REQUEST_PATH}/{performanceTrackingId}/status`,
  results: `${PERFORMANCE_TRACKING_REQUEST_PATH}?businessId={businessId}`,
  resultDetail: `${PERFORMANCE_TRACKING_REQUEST_PATH}/{trackingId}`,
};

export default performanceApi;
