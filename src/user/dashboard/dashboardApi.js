import { canUseResourceApi, createResourceApi } from "../../common/resourceApi";

const BASE_PATH = "/dashboard";

export function canUseDashboardApi() {
  return canUseResourceApi();
}

export const dashboardApi = createResourceApi(BASE_PATH);

export default dashboardApi;

