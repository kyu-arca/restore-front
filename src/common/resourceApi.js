import apiClient, { isApiConnected } from "./apiClient";

export function createResourceApi(basePath) {
  return {
    list: (params) => apiClient.get(basePath, { params }),
    getById: (id) => apiClient.get(`${basePath}/${id}`),
    create: (payload) => apiClient.post(basePath, payload),
    update: (id, payload) => apiClient.put(`${basePath}/${id}`, payload),
    patch: (id, payload) => apiClient.patch(`${basePath}/${id}`, payload),
    remove: (id) => apiClient.delete(`${basePath}/${id}`),
  };
}

export function canUseResourceApi() {
  return isApiConnected();
}
