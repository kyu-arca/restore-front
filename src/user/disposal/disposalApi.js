import { canUseResourceApi, createResourceApi } from "../../common/resourceApi";

const BASE_PATH = "/disposal";

export function canUseDisposalApi() {
  // The backend currently has no /disposal resource. Do not issue a global request that is
  // guaranteed to return 404 on every authenticated page.
  return false;
}

export const disposalApi = createResourceApi(BASE_PATH);

export default disposalApi;
