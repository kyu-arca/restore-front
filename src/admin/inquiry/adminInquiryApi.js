import apiClient, { isApiConnected } from "../../common/apiClient";
import {
  normalizePageResponse,
  toSpringPageParams,
} from "../../common/pageResponse";

const BASE_PATH = "/admin/inquiries";

export function canUseAdminInquiryApi() {
  return isApiConnected();
}

export const adminInquiryApi = {
  listPage: (params = {}) =>
    apiClient
      .get(BASE_PATH, { params: toSpringPageParams(params) })
      .then((response) => normalizePageResponse(response)),
  list: (params = {}) =>
    adminInquiryApi.listPage(params).then((page) => page.items),
  answer: (inquiryId, payload) =>
    apiClient.patch(`${BASE_PATH}/${inquiryId}`, payload),
};

export default adminInquiryApi;
