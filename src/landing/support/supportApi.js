import apiClient from "../../common/apiClient";
import { canUseResourceApi, createResourceApi } from "../../common/resourceApi";

const BASE_PATH = "/support";

export function canUseSupportApi() {
  return canUseResourceApi();
}

export const supportApi = {
  ...createResourceApi(BASE_PATH),
  createInquiry: (payload) => apiClient.post(BASE_PATH, payload),
  getMine: () => apiClient.get(`${BASE_PATH}/me`),
};

export default supportApi;
