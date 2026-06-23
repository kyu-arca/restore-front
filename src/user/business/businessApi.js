import { canUseResourceApi, createResourceApi } from "../../common/resourceApi";

const BASE_PATH = "/business";

export function canUseBusinessApi() {
  return canUseResourceApi();
}

export const businessApi = createResourceApi(BASE_PATH);

export default businessApi;

