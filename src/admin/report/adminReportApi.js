import apiClient, { isApiConnected } from "../../common/apiClient";
import {
  normalizePageResponse,
  toSpringPageParams,
} from "../../common/pageResponse";

const BASE_PATH = "/reports/admin";

export function canUseAdminReportApi() {
  return isApiConnected();
}

export const adminReportApi = {
  listPage: (params = {}) =>
    apiClient
      .get(BASE_PATH, { params: toSpringPageParams(params) })
      .then((response) => normalizePageResponse(response)),
  list: (params = {}) =>
    adminReportApi.listPage(params).then((page) => page.items),
  process: (reportId, payload) =>
    apiClient.post(`${BASE_PATH}/${reportId}/process`, payload),
};

export default adminReportApi;
