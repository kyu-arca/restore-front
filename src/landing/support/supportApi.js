import apiClient from "../../common/apiClient";
import {
  normalizePageResponse,
  toSpringPageParams,
} from "../../common/pageResponse";
import { canUseResourceApi, createResourceApi } from "../../common/resourceApi";

const BASE_PATH = "/support";

export function canUseSupportApi() {
  return canUseResourceApi();
}

export const supportApi = {
  ...createResourceApi(BASE_PATH),
  createInquiry: (payload) => apiClient.post(BASE_PATH, payload),
  getMinePage: (params = {}) =>
    apiClient
      .get(`${BASE_PATH}/me`, { params: toSpringPageParams(params) })
      .then((response) => normalizePageResponse(response)),
  getMine: (params = {}) =>
    supportApi.getMinePage(params).then((page) => page.items),
};

export default supportApi;
