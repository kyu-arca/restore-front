import { canUseResourceApi, createResourceApi } from "../common/resourceApi";

const BASE_PATH = "/landing";

export function canUseLandingApi() {
  return canUseResourceApi();
}

export const landingApi = createResourceApi(BASE_PATH);

export default landingApi;

