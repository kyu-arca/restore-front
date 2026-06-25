import apiClient from "../../common/apiClient";

export const getAdminPointSummary = () => apiClient.get("/admin/points/summary");
export const getAdminPointHistory = (params = {}) => apiClient.get("/admin/points", { params });

export default {
  getAdminPointSummary,
  getAdminPointHistory,
};

