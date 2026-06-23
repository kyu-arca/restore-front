import apiClient from "../../common/apiClient";
import { canUseResourceApi, createResourceApi } from "../../common/resourceApi";

const BASE_PATH = "/auth";

export function canUseAuthApi() {
  return canUseResourceApi();
}

export const authApi = {
  ...createResourceApi(BASE_PATH),
  login: (payload) => apiClient.post(`${BASE_PATH}/login`, payload),
  logout: () => apiClient.post(`${BASE_PATH}/logout`),
  me: () => apiClient.get(`${BASE_PATH}/me`),
  refresh: () => apiClient.post(`${BASE_PATH}/refresh`),
};

export default authApi;
