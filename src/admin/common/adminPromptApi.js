import { adminBizProfileSeed, adminPromptSeed, adminPromptUploadLogSeed } from "./adminPromptMockData";

export const promptAdminEndpoints = {
  prompts: "/admin/prompts",
  promptDetail: "/admin/prompts/{promptId}",
  bizProfiles: "/admin/biz-profiles",
  bizProfileDetail: "/admin/biz-profiles/{profileId}",
  validate: "/admin/prompts/validate",
  replace: "/admin/prompts/replace",
  uploadLogs: "/admin/prompts/upload-logs",
  uploadLogDetail: "/admin/prompts/upload-logs/{uploadId}",
};

export function getAdminPromptsMock() {
  return adminPromptSeed;
}

export function getAdminBizProfilesMock() {
  return adminBizProfileSeed;
}

export function getAdminPromptUploadLogsMock() {
  return adminPromptUploadLogSeed;
}

export function validatePromptSetJson(data) {
  const errors = [];

  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return {
      valid: false,
      errors: ["JSON 최상위 구조는 객체여야 합니다."],
      promptCount: 0,
      bizProfileCount: 0,
    };
  }

  if (data.fileType !== "RESTORE_PROMPT_SET") {
    errors.push("fileType이 RESTORE_PROMPT_SET이 아닙니다.");
  }
  if (!data.version) {
    errors.push("version 값이 없습니다.");
  }
  if (!Array.isArray(data.prompts)) {
    errors.push("prompts 배열이 없습니다.");
  }
  if (!Array.isArray(data.bizProfiles)) {
    errors.push("bizProfiles 배열이 없습니다.");
  }

  if (Array.isArray(data.prompts)) {
    data.prompts.forEach((prompt, index) => {
      if (!prompt?.promptKey) errors.push(`prompts[${index}].promptKey가 없습니다.`);
      if (!prompt?.type) errors.push(`prompts[${index}].type이 없습니다.`);
      if (!prompt?.scope) errors.push(`prompts[${index}].scope가 없습니다.`);
      if (!prompt?.groupCode) errors.push(`prompts[${index}].groupCode가 없습니다.`);
      if (!prompt?.typeCode) errors.push(`prompts[${index}].typeCode가 없습니다.`);
      if (!prompt?.content) errors.push(`prompts[${index}].content가 없습니다.`);
    });
  }

  if (Array.isArray(data.bizProfiles)) {
    data.bizProfiles.forEach((profile, index) => {
      if (!profile?.groupCode) errors.push(`bizProfiles[${index}].groupCode가 없습니다.`);
      if (!profile?.typeCode) errors.push(`bizProfiles[${index}].typeCode가 없습니다.`);
      if (!profile?.name) errors.push(`bizProfiles[${index}].name이 없습니다.`);
      if (!profile?.profile) errors.push(`bizProfiles[${index}].profile이 없습니다.`);
    });
  }

  return {
    valid: errors.length === 0,
    errors,
    promptCount: Array.isArray(data.prompts) ? data.prompts.length : 0,
    bizProfileCount: Array.isArray(data.bizProfiles) ? data.bizProfiles.length : 0,
  };
}
