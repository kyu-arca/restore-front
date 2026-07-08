export function validatePasswordResetSubmit({
  email,
  code,
  newPassword,
  confirmPassword,
}) {
  const trimmedEmail = String(email || "").trim();
  const trimmedCode = String(code || "").trim();

  if (!trimmedEmail) {
    return { ok: false, error: "이메일을 입력하세요." };
  }
  if (!trimmedCode) {
    return { ok: false, error: "인증번호를 입력하세요." };
  }
  if (!newPassword) {
    return { ok: false, error: "새 비밀번호를 입력하세요." };
  }
  if (newPassword.length < 8) {
    return { ok: false, error: "새 비밀번호는 8자 이상이어야 합니다." };
  }
  if (newPassword !== confirmPassword) {
    return { ok: false, error: "새 비밀번호가 일치하지 않습니다." };
  }

  return {
    ok: true,
    email: trimmedEmail,
    code: trimmedCode,
    newPassword,
    newPasswordConfirm: confirmPassword,
  };
}
