import { canUseResourceApi, createResourceApi } from "../../common/resourceApi";

const BASE_PATH = "/performance";

export function canUsePerformanceApi() {
  return canUseResourceApi();
}

export const performanceApi = createResourceApi(BASE_PATH);

export const performanceApiPaths = {
  planCandidates: "/user/performance/plans",
  requestPreview: "/user/performance/preview",
  requestTracking: "/user/performance/request",
  results: "/user/performance/results",
  resultDetail: "/user/performance/results/{trackingId}",
};

export default performanceApi;
