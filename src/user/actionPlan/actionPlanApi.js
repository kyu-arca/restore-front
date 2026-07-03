import apiClient from "../../common/apiClient";
import { canUseResourceApi, createResourceApi } from "../../common/resourceApi";

const BASE_PATH = "/action-plan";
const PLAN_PATH = "/plans";
const PLAN_TASK_PATH = "/plan-tasks";

export function canUseActionPlanApi() {
  return canUseResourceApi();
}

export async function getPlans(params = {}) {
  return apiClient.get(PLAN_PATH, { params });
}

export async function getPlanDetail(planId) {
  return apiClient.get(`${PLAN_PATH}/${planId}`);
}

export async function updatePlanTaskChecklist(taskId, payload) {
  return apiClient.patch(`${PLAN_TASK_PATH}/${taskId}/checklist`, payload);
}

export const actionPlanApi = createResourceApi(BASE_PATH);

export default actionPlanApi;
