import apiClient, { isApiConnected } from "../../common/apiClient";

export function canUseAdminApi() {
  return isApiConnected();
}

export const adminApi = {
  getDashboard: () => apiClient.get("/admin/dashboard"),
  getMembers: () => apiClient.get("/admin/members"),
  getBusinesses: () => apiClient.get("/admin/businesses"),
};

export default adminApi;
