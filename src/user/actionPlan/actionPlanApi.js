import { canUseResourceApi, createResourceApi } from "../../common/resourceApi";

const BASE_PATH = "/action-plan";

export function canUseActionPlanApi() {
  return canUseResourceApi();
}

export const actionPlanApi = createResourceApi(BASE_PATH);

export default actionPlanApi;

