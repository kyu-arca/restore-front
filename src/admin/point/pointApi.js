import apiClient, { isApiConnected } from "../../common/apiClient";

export const canUseAdminPointApi = () => isApiConnected();

export const getAdminPointSummary = () =>
  apiClient.get("/admin/points/summary");
export const getAdminPointHistory = (params = {}) =>
  apiClient.get("/admin/points", { params });
export const getAdminPaymentHistory = () =>
  apiClient.get("/admin/points/payments");
