export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const PHONE_NUMBER_PATTERN = /^(?:02\d{7,8}|0[13-9]\d{8,9})$/;
const NON_KOREAN_NAME_PATTERN = /[^ㄱ-ㅎㅏ-ㅣ가-힣]/g;

export const signupMethods = [
  {
    provider: "kakao",
    label: "카카오톡으로 시작하기",
    imageSrc: "/kakao_login/ko/kakao_login_large_wide.png",
  },
  {
    provider: "naver",
    label: "네이버로 시작하기",
    imageSrc: "/NAVER_login_KR/NAVER_login_Light_KR_green_wide_H48.png",
  },
];

export function getValidationInputClassName(status) {
  return status ? `auth-validation-input ${status}` : undefined;
}

export function getValidationActionClassName(status) {
  return status ? `auth-validation-action ${status}` : undefined;
}

export function getInlineClassName(isInvalid) {
  return isInvalid
    ? "auth-inline auth-validation-group mismatch"
    : "auth-inline";
}

export function sanitizeKoreanName(value) {
  return String(value || "").replace(NON_KOREAN_NAME_PATTERN, "");
}
