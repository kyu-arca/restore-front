import { canUseResourceApi, createResourceApi } from "../../common/resourceApi";

const BASE_PATH = "/market";

export function canUseMarketApi() {
  return canUseResourceApi();
}

export const marketApi = createResourceApi(BASE_PATH);

export default marketApi;

