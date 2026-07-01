import apiClient from "../../common/apiClient";
import { canUseResourceApi, createResourceApi } from "../../common/resourceApi";

const BASE_PATH = "/action-plan";
const PLAN_PATH = "/plans";
const PLAN_TASK_PATH = "/plan-tasks";

const ACTION_PLAN_DEV_CONTEXT = {
  skipAuth: true,
  skipAuthRefresh: true,
  skipCsrf: true,
};

export function canUseActionPlanApi() {
  return canUseResourceApi();
}

export async function getPlans(params = {}) {
  return apiClient.get(PLAN_PATH, {
    params,
    context: ACTION_PLAN_DEV_CONTEXT,
  });
}

export async function getPlanDetail(planId) {
  return apiClient.get(`${PLAN_PATH}/${planId}`, {
    context: ACTION_PLAN_DEV_CONTEXT,
  });
}

export async function updatePlanTaskChecklist(taskId, payload) {
  return apiClient.patch(`${PLAN_TASK_PATH}/${taskId}/checklist`, payload, {
    context: ACTION_PLAN_DEV_CONTEXT,
  });
}

export const actionPlanApi = createResourceApi(BASE_PATH);

export default actionPlanApi;
