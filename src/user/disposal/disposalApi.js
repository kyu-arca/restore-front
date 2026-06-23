import { canUseResourceApi, createResourceApi } from "../../common/resourceApi";

const BASE_PATH = "/disposal";

export function canUseDisposalApi() {
  return canUseResourceApi();
}

export const disposalApi = createResourceApi(BASE_PATH);

export default disposalApi;

