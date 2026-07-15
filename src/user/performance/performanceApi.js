import apiClient from "../../common/apiClient";
import { canUseResourceApi, createResourceApi } from "../../common/resourceApi";

const BASE_PATH = "/performance";
const PERFORMANCE_TRACKING_REQUEST_PATH = "/performance-trackings";

export function canUsePerformanceApi() {
  return canUseResourceApi();
}

function assertPerformanceApiAvailable() {
  if (!canUsePerformanceApi()) {
    throw new Error("PERFORMANCE_API_UNAVAILABLE");
  }
}

export async function getPerformanceTrackingRequestOptions() {
  assertPerformanceApiAvailable();
  return apiClient.get(`${PERFORMANCE_TRACKING_REQUEST_PATH}/request-options`);
}

export async function createPerformanceTrackingRequest(payload) {
  assertPerformanceApiAvailable();
  return apiClient.post(PERFORMANCE_TRACKING_REQUEST_PATH, payload);
}

export async function getPerformanceTrackingStatus(performanceTrackingId) {
  assertPerformanceApiAvailable();
  return apiClient.get(
    `${PERFORMANCE_TRACKING_REQUEST_PATH}/${performanceTrackingId}/status`,
  );
}

export async function getAvailablePerformancePlans(businessId) {
  assertPerformanceApiAvailable();
  return apiClient.get(`${PERFORMANCE_TRACKING_REQUEST_PATH}/available-plans`, {
    params: { businessId },
  });
}

export async function getPerformanceTrackingHistory(businessId) {
  assertPerformanceApiAvailable();
  return apiClient.get(PERFORMANCE_TRACKING_REQUEST_PATH, {
    params: { businessId },
  });
}

export async function getPerformanceTrackingResult(performanceTrackingId) {
  assertPerformanceApiAvailable();
  return apiClient.get(
    `${PERFORMANCE_TRACKING_REQUEST_PATH}/${performanceTrackingId}`,
  );
}

export const performanceApi = createResourceApi(BASE_PATH);

export const performanceApiPaths = {
  planCandidates: `${PERFORMANCE_TRACKING_REQUEST_PATH}/available-plans?businessId={businessId}`,
  requestPreview: "/user/performance/preview",
  requestTracking: "/user/performance/request",
  requestOptions: `${PERFORMANCE_TRACKING_REQUEST_PATH}/request-options`,
  requestTrackingJob: PERFORMANCE_TRACKING_REQUEST_PATH,
  trackingStatus: `${PERFORMANCE_TRACKING_REQUEST_PATH}/{performanceTrackingId}/status`,
  results: `${PERFORMANCE_TRACKING_REQUEST_PATH}?businessId={businessId}`,
  resultDetail: `${PERFORMANCE_TRACKING_REQUEST_PATH}/{trackingId}`,
};

export default performanceApi;
