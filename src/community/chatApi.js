import { canUseResourceApi, createResourceApi } from "../common/resourceApi";

const BASE_PATH = "/chat";

export function canUseChatApi() {
  return canUseResourceApi();
}

export const chatApi = createResourceApi(BASE_PATH);

export default chatApi;

