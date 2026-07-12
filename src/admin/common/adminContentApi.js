import apiClient, { isApiConnected } from "../../common/apiClient";

const resource = (path) => ({
  list: () => apiClient.get(path),
  create: (payload) => apiClient.post(path, payload),
  update: (id, payload) => apiClient.put(`${path}/${id}`, payload),
  remove: (id) => apiClient.delete(`${path}/${id}`),
});

export function canUseAdminContentApi() {
  return isApiConnected();
}

export const adminContentApi = {
  notices: resource("/admin/notices"),
  faqs: resource("/admin/faqs"),
  benefits: resource("/admin/government-benefits"),
};

export default adminContentApi;
