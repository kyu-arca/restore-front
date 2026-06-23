import { canUseResourceApi, createResourceApi } from "../../common/resourceApi";

const BASE_PATH = "/performance";

export function canUsePerformanceApi() {
  return canUseResourceApi();
}

export const performanceApi = createResourceApi(BASE_PATH);

export default performanceApi;

