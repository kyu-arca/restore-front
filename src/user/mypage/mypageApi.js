import { canUseResourceApi, createResourceApi } from "../../common/resourceApi";

const BASE_PATH = "/mypage";

export function canUseMypageApi() {
  return canUseResourceApi();
}

export const mypageApi = createResourceApi(BASE_PATH);

export default mypageApi;

