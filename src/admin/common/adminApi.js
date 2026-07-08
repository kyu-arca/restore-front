import apiClient, { isApiConnected } from "../../common/apiClient";
import {
  normalizePageResponse,
  toSpringPageParams,
} from "../../common/pageResponse";

export function canUseAdminApi() {
  return isApiConnected();
}

export const adminApi = {
  getDashboard: () => apiClient.get("/admin/dashboard"),
  getMembersPage: (params = {}) =>
    apiClient
      .get("/admin/members", { params: toSpringPageParams(params) })
      .then((response) => normalizePageResponse(response)),
  getMembers: (params = {}) =>
    adminApi.getMembersPage(params).then((page) => page.items),
  getBusinesses: () => apiClient.get("/admin/businesses"),
};

export default adminApi;
