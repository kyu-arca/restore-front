import { canUseResourceApi, createResourceApi } from "../../common/resourceApi";

const BASE_PATH = "/point";

export function canUsePointApi() {
  return canUseResourceApi();
}

export const pointApi = createResourceApi(BASE_PATH);

export default pointApi;

