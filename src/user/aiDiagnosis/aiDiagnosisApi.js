import apiClient, { isApiConnected } from "../../common/apiClient";

const BASE_PATH = "/ai-diagnosis";

export function canUseAiDiagnosisApi() {
  return isApiConnected();
}

export const aiDiagnosisApi = {
  list: (params) => apiClient.get(BASE_PATH, { params }),
  getById: (id) => apiClient.get(`${BASE_PATH}/${id}`),
  create: (payload) => apiClient.post(BASE_PATH, payload),
  update: (id, payload) => apiClient.put(`${BASE_PATH}/${id}`, payload),
  remove: (id) => apiClient.delete(`${BASE_PATH}/${id}`),
};

export default aiDiagnosisApi;
