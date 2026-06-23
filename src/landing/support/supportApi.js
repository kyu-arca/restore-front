import { canUseResourceApi, createResourceApi } from "../../common/resourceApi";

const BASE_PATH = "/support";

export function canUseSupportApi() {
  return canUseResourceApi();
}

export const supportApi = createResourceApi(BASE_PATH);

export default supportApi;

