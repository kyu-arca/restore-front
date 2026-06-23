import apiClient from "../../common/apiClient";

export const authApi = {
  async login(credentials) {
    const tokenResponse = await apiClient.post("/auth/login", credentials, {
      context: { skipAuth: true, skipAuthRefresh: true },
    });
    apiClient.setAccessToken(tokenResponse);
    return tokenResponse;
  },

  refresh() {
    return apiClient.refreshAccessToken();
  },

  async logout() {
    try {
      await apiClient.post("/auth/logout", undefined, {
        context: { skipAuth: true, skipAuthRefresh: true },
      });
    } finally {
      apiClient.resetSession();
    }
  },

  getCurrentMember() {
    return apiClient.get("/members/me");
  },
};

export default authApi;
