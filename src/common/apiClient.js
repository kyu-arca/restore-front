const API_BASE_URL = import.meta.env?.VITE_API_BASE_URL || "";

async function request(path, options = {}) {
  if (!API_BASE_URL) {
    throw new Error("API base URL is not configured. Mock data should be used instead.");
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options,
  });

  if (!response.ok) {
    const message = await response.text().catch(() => "");
    throw new Error(message || `API request failed: ${response.status}`);
  }

  if (response.status === 204) return null;
  return response.json();
}

export const apiClient = {
  get: (path, options) => request(path, { method: "GET", ...options }),
  post: (path, body, options) => request(path, { method: "POST", body: JSON.stringify(body), ...options }),
  put: (path, body, options) => request(path, { method: "PUT", body: JSON.stringify(body), ...options }),
  patch: (path, body, options) => request(path, { method: "PATCH", body: JSON.stringify(body), ...options }),
  delete: (path, options) => request(path, { method: "DELETE", ...options }),
};

export function isApiConnected() {
  return Boolean(API_BASE_URL);
}

export default apiClient;
