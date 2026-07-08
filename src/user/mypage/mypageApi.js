import apiClient, { getApiUrl } from "../../common/apiClient";
import { canUseResourceApi, createResourceApi } from "../../common/resourceApi";

const BASE_PATH = "/mypage";

export function canUseMypageApi() {
  return canUseResourceApi();
}

export const mypageApi = {
  ...createResourceApi(BASE_PATH),

  checkNicknameExists(nickname) {
    return apiClient.get("/members/nickname/exists", { params: { nickname } });
  },

  updateNickname(nickname) {
    return apiClient.put("/members/me/nickname", { nickname });
  },

  updatePhoneNumber(phoneNumber) {
    return apiClient.put("/members/me/phone-number", { phoneNumber });
  },

  updateMarketingConsent(marketingConsent) {
    return apiClient.put("/members/me/marketing-consent", {
      marketingConsent,
    });
  },

  changePassword(currentPassword, newPassword, newPasswordConfirm) {
    return apiClient.put("/members/me/password", {
      currentPassword,
      newPassword,
      newPasswordConfirm,
    });
  },

  uploadProfileImage(file) {
    const formData = new FormData();
    formData.append("file", file);
    return apiClient.put("/members/me/profile-image", formData);
  },

  getSocialAccounts() {
    return apiClient.get("/members/me/social-accounts");
  },

  unlinkSocialAccount(provider) {
    return apiClient.delete(
      `/members/me/social-accounts/${String(provider).trim().toUpperCase()}`,
    );
  },

  withdraw(password, reason) {
    return apiClient.delete("/members/me", {
      json: {
        password,
        reason: reason || undefined,
      },
    });
  },

  getSocialLinkUrl(provider) {
    const normalizedProvider = String(provider || "")
      .trim()
      .toLowerCase();
    return getApiUrl(`/oauth2/authorization/${normalizedProvider}?link=true`);
  },
};

export default mypageApi;
