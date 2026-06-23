import { canUseResourceApi, createResourceApi } from "../../common/resourceApi";

const BASE_PATH = "/admin";

export function canUseAdminApi() {
  return canUseResourceApi();
}

export const adminApi = createResourceApi(BASE_PATH);

export default adminApi;

