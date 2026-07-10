import apiClient, { isApiConnected } from "../../common/apiClient";
import {
  normalizePageResponse,
  toSpringPageParams,
} from "../../common/pageResponse";

export const canUseAdminPointApi = () => isApiConnected();

export const getAdminPointSummary = () =>
  apiClient.get("/admin/points/summary");
export const getAdminPointHistoryPage = (params = {}) =>
  apiClient
    .get("/admin/points", { params: toSpringPageParams(params) })
    .then((response) => normalizePageResponse(response));
export const getAdminPointHistory = (params = {}) =>
  getAdminPointHistoryPage(params).then((page) => page.items);
export const getAdminPaymentHistoryPage = (params = {}) =>
  apiClient
    .get("/admin/points/payments", { params: toSpringPageParams(params) })
    .then((response) => normalizePageResponse(response));
export const getAdminPaymentHistory = (params = {}) =>
  getAdminPaymentHistoryPage(params).then((page) => page.items);
