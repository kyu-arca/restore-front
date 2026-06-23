import { canUseResourceApi, createResourceApi } from "../../common/resourceApi";

const BASE_PATH = "/product";

export function canUseProductApi() {
  return canUseResourceApi();
}

export const productApi = createResourceApi(BASE_PATH);

export default productApi;

