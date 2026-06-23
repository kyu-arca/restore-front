import { canUseResourceApi, createResourceApi } from "../common/resourceApi";

const BASE_PATH = "/community";

export function canUseCommunityApi() {
  return canUseResourceApi();
}

export const communityApi = createResourceApi(BASE_PATH);

export default communityApi;

