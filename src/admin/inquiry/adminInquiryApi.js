import apiClient, { isApiConnected } from "../../common/apiClient";

const BASE_PATH = "/support/admin/inquiries";

export function canUseAdminInquiryApi() {
  return isApiConnected();
}

export const adminInquiryApi = {
  list: () => apiClient.get(BASE_PATH),
  answer: (inquiryId, payload) => apiClient.patch(`${BASE_PATH}/${inquiryId}`, payload),
};

export default adminInquiryApi;
