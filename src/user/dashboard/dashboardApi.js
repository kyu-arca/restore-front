import apiClient from "../../common/apiClient";

export function getDashboard(businessId) {
  return apiClient.get("/dashboard", { params: { businessId } });
}

export function updateDashboardPreferences(preferences) {
  return apiClient.put("/dashboard/preferences", preferences);
}

const dashboardApi = {
  getDashboard,
  updateDashboardPreferences,
};

export default dashboardApi;
