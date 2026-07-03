import apiClient, { getApiUrl } from "../../common/apiClient.js";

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

  getCurrentMember(currentBusinessId) {
    return apiClient.get("/members/me", {
      params: currentBusinessId ? { currentBusinessId } : undefined,
    });
  },

  getSocialLoginUrl(provider) {
    return getApiUrl(`/oauth2/authorization/${String(provider).toLowerCase()}`);
  },

  sendVerificationCode(email) {
    return apiClient.post(
      "/auth/email-verification-code",
      { email },
      {
        context: { skipAuth: true, skipAuthRefresh: true },
      },
    );
  },

  confirmVerificationCode(email, code) {
    return apiClient.post(
      "/auth/email-verification",
      { email, code },
      {
        context: { skipAuth: true, skipAuthRefresh: true },
      },
    );
  },

  checkNicknameExists(nickname) {
    return apiClient.get("/members/nickname/exists", {
      params: { nickname },
      context: { skipAuth: true, skipAuthRefresh: true },
    });
  },

  sendPasswordFailureResetCode(email) {
    return apiClient.post(
      "/auth/password-failure-reset-code",
      { email },
      {
        context: { skipAuth: true, skipAuthRefresh: true },
      },
    );
  },

  resetPasswordFailures(email, code) {
    return apiClient.post(
      "/auth/password-failure-reset",
      { email, code },
      {
        context: { skipAuth: true, skipAuthRefresh: true },
      },
    );
  },

  signUp(payload) {
    return apiClient.post("/auth/signup", payload, {
      context: { skipAuth: true, skipAuthRefresh: true },
    });
  },
};

export default authApi;
