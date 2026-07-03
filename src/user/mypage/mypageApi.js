import apiClient from "../../common/apiClient";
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

  changePassword(currentPassword, newPassword) {
    return apiClient.put("/members/me/password", {
      currentPassword,
      newPassword,
    });
  },

  uploadProfileImage(file) {
    const formData = new FormData();
    formData.append("file", file);
    return apiClient.put("/members/me/profile-image", formData);
  },

  getProfileImage(memberId) {
    return apiClient.getBlob(`/members/${memberId}/profile-image`);
  },
};

export default mypageApi;
