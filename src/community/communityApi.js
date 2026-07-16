import apiClient from "../common/apiClient";

function communityPath(path) {
  const normalizedPath = String(path || "").replace(/^\/+/, "");
  return `community/${normalizedPath}`;
}

export const communityApi = {
  get: (path, options) => apiClient.get(communityPath(path), options),
  post: (path, bodyOrOptions, options) =>
    apiClient.post(communityPath(path), bodyOrOptions, options),
  put: (path, bodyOrOptions, options) =>
    apiClient.put(communityPath(path), bodyOrOptions, options),
  patch: (path, bodyOrOptions, options) =>
    apiClient.patch(communityPath(path), bodyOrOptions, options),
  delete: (path, options) => apiClient.delete(communityPath(path), options),
};

export const getSidebarInfo = (businessId) =>
  communityApi.get("/posts/sidebar", { params: { businessId } });

export default communityApi;
