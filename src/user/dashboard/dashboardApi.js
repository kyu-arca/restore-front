import apiClient from "../../common/apiClient";
import { canUseResourceApi } from "../../common/resourceApi";

const BASE_PATH = "/dashboard";

export function canUseDashboardApi() {
  return canUseResourceApi();
}

export const dashboardApi = {
  get: (businessId) => apiClient.get(BASE_PATH, { params: { businessId } }),
  updatePreferences: (payload) =>
    apiClient.put(`${BASE_PATH}/preferences`, payload),
};

export default dashboardApi;
