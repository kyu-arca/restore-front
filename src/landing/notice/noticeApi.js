import { canUseResourceApi, createResourceApi } from "../../common/resourceApi";

const BASE_PATH = "/notice";

export function canUseNoticeApi() {
  return canUseResourceApi();
}

export const noticeApi = createResourceApi(BASE_PATH);

export default noticeApi;

