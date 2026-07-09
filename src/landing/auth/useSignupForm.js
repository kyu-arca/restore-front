import { useEffect, useState } from "react";
import { useNavigate } from "react-router";

import {
  formatPhoneNumberInput,
  normalizePhoneNumber,
  toIsoBirthDateFromSixDigits,
} from "../../common/format";
import { writeStorage } from "../../common/storage";
import authApi from "./authApi";
import {
  EMAIL_PATTERN,
  PHONE_NUMBER_PATTERN,
  sanitizeKoreanName,
} from "./signupUtils";

const VERIFICATION_CODE_TTL_SECONDS = 10 * 60;

function formatVerificationCodeInput(value) {
  return String(value || "")
    .replace(/\D/g, "")
    .slice(0, 5);
}

function formatCountdown(seconds) {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;
}

export function useSignupForm() {
  const navigate = useNavigate();
  const [signupAttempted, setSignupAttempted] = useState(false);
  const [emailValidationAttempted, setEmailValidationAttempted] =
    useState(false);
  const [emailFormatTouched, setEmailFormatTouched] = useState(false);
  const [emailFieldNoticeMessage, setEmailFieldNoticeMessage] = useState("");
  const [emailSendFailureMessage, setEmailSendFailureMessage] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [verificationSent, setVerificationSent] = useState(false);
  const [verificationCountdownSeconds, setVerificationCountdownSeconds] =
    useState(0);
  const [
    verificationCodeActionErrorMessage,
    setVerificationCodeActionErrorMessage,
  ] = useState("");
  const [
    verificationCodeFieldNoticeMessage,
    setVerificationCodeFieldNoticeMessage,
  ] = useState("");
  const [verified, setVerified] = useState(false);
  const [verifiedEmail, setVerifiedEmail] = useState("");
  const [nickname, setNickname] = useState("");
  const [nicknameCheck, setNicknameCheck] = useState("idle");
  const [checkedNickname, setCheckedNickname] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [passwordConfirmTouched, setPasswordConfirmTouched] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [gender, setGender] = useState("");
  const [termsAgreed, setTermsAgreed] = useState(false);
  const [marketingConsent, setMarketingConsent] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [sendingCode, setSendingCode] = useState(false);
  const [confirmingCode, setConfirmingCode] = useState(false);
  const [checkingNickname, setCheckingNickname] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const clearFeedback = () => {
    setError("");
    setMessage("");
  };

  const resetEmailVerification = () => {
    setVerificationSent(false);
    setVerificationCountdownSeconds(0);
    setVerified(false);
    setVerifiedEmail("");
    setVerificationCode("");
  };

  useEffect(() => {
    if (!verificationSent || verified || verificationCountdownSeconds <= 0) {
      return undefined;
    }

    const timeoutId = window.setTimeout(() => {
      setVerificationCountdownSeconds((seconds) => Math.max(seconds - 1, 0));
    }, 1000);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [verificationCountdownSeconds, verificationSent, verified]);

  const handleHomeClick = () => {
    navigate("/");
  };

  const handleEmailChange = (event) => {
    setEmail(event.target.value);
    setEmailValidationAttempted(false);
    setEmailFormatTouched(false);
    setEmailFieldNoticeMessage("");
    setEmailSendFailureMessage("");
    setVerificationCodeActionErrorMessage("");
    setVerificationCodeFieldNoticeMessage("");
    resetEmailVerification();
    clearFeedback();
  };

  const handleEmailBlur = (event) => {
    setEmailFormatTouched(Boolean(event.target.value.trim()));
  };

  const handleVerificationCodeChange = (event) => {
    setVerificationCode(formatVerificationCodeInput(event.target.value));
    setVerified(false);
    setVerifiedEmail("");
    setVerificationCodeActionErrorMessage("");
    setVerificationCodeFieldNoticeMessage("");
    clearFeedback();
  };

  const handleVerificationCodePaste = (event) => {
    event.preventDefault();

    const pastedText =
      event.clipboardData?.getData("text") ||
      event.clipboardData?.getData("text/plain") ||
      "";
    const input = event.currentTarget;
    const selectionStart = input.selectionStart ?? input.value.length;
    const selectionEnd = input.selectionEnd ?? selectionStart;
    const nextValue = `${input.value.slice(0, selectionStart)}${pastedText}${input.value.slice(selectionEnd)}`;

    setVerificationCode(formatVerificationCodeInput(nextValue));
    setVerified(false);
    setVerifiedEmail("");
    setVerificationCodeActionErrorMessage("");
    setVerificationCodeFieldNoticeMessage("");
    clearFeedback();
  };

  const handleNameChange = (event) => {
    setName(sanitizeKoreanName(event.target.value));
  };

  const handleNicknameChange = (event) => {
    setNickname(event.target.value);
    setNicknameCheck("idle");
    setCheckedNickname("");
    clearFeedback();
  };

  const handlePhoneNumberChange = (event) => {
    setPhoneNumber(formatPhoneNumberInput(event.target.value));
    clearFeedback();
  };

  const handlePhoneNumberPaste = (event) => {
    event.preventDefault();

    const pastedText =
      event.clipboardData?.getData("text") ||
      event.clipboardData?.getData("text/plain") ||
      "";
    const input = event.currentTarget;
    const selectionStart = input.selectionStart ?? input.value.length;
    const selectionEnd = input.selectionEnd ?? selectionStart;
    const nextValue = `${input.value.slice(0, selectionStart)}${pastedText}${input.value.slice(selectionEnd)}`;

    setPhoneNumber(formatPhoneNumberInput(nextValue));
    clearFeedback();
  };

  const handleBirthDateChange = (event) => {
    setBirthDate(event.target.value.replace(/\D/g, "").slice(0, 6));
    clearFeedback();
  };

  const handleGenderChange = (event) => {
    setGender(event.target.value);
  };

  const handleTermsChange = (event) => {
    setTermsAgreed(event.target.checked);
    clearFeedback();
  };

  const handleMarketingConsentChange = (event) => {
    setMarketingConsent(event.target.checked);
  };

  const handleSendVerificationCode = async () => {
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setEmailValidationAttempted(true);
      setEmailFieldNoticeMessage("");
      setEmailSendFailureMessage("");
      clearFeedback();
      focusSignupField("signup-email");
      return;
    }
    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      setEmailValidationAttempted(true);
      setEmailFieldNoticeMessage("");
      setEmailSendFailureMessage("");
      clearFeedback();
      focusSignupField("signup-email");
      return;
    }

    setEmailValidationAttempted(false);
    setEmailFieldNoticeMessage("");
    setEmailSendFailureMessage("");
    setVerificationCodeActionErrorMessage("");
    setVerificationCodeFieldNoticeMessage("");
    setSendingCode(true);
    clearFeedback();
    setVerified(false);
    setVerifiedEmail("");

    try {
      await authApi.sendVerificationCode(trimmedEmail);
      setVerificationSent(true);
      setVerificationCountdownSeconds(VERIFICATION_CODE_TTL_SECONDS);
      setEmailFieldNoticeMessage("인증번호를 발송했습니다.");
    } catch {
      setEmailSendFailureMessage(
        "인증번호 발송에 실패했습니다. 이메일을 확인한 뒤 다시 시도하세요.",
      );
    } finally {
      setSendingCode(false);
    }
  };

  const handleConfirmVerificationCode = async () => {
    const trimmedEmail = email.trim();
    const trimmedCode = verificationCode.trim();
    if (!verificationSent) {
      setVerificationCodeActionErrorMessage("먼저 인증번호를 발송하세요.");
      setVerificationCodeFieldNoticeMessage("");
      clearFeedback();
      return;
    }
    if (!trimmedCode) {
      setVerificationCodeActionErrorMessage("인증번호를 입력하세요.");
      setVerificationCodeFieldNoticeMessage("");
      clearFeedback();
      return;
    }

    setConfirmingCode(true);
    setVerificationCodeActionErrorMessage("");
    setVerificationCodeFieldNoticeMessage("");
    clearFeedback();

    try {
      await authApi.confirmVerificationCode(trimmedEmail, trimmedCode);
      setVerified(true);
      setVerifiedEmail(trimmedEmail);
      setVerificationCountdownSeconds(0);
      setEmailFieldNoticeMessage("");
      setVerificationCodeFieldNoticeMessage("이메일 인증이 완료되었습니다.");
    } catch {
      setVerified(false);
      setVerifiedEmail("");
      setVerificationCodeActionErrorMessage(
        "인증번호가 일치하지 않거나 만료되었습니다.",
      );
    } finally {
      setConfirmingCode(false);
    }
  };

  const handleNicknameCheck = async () => {
    const trimmedNickname = nickname.trim();
    if (!trimmedNickname) {
      setNicknameCheck("idle");
      setCheckedNickname("");
      setError("");
      setMessage("닉네임을 입력하지 않으면 자동으로 생성됩니다.");
      return;
    }
    if (trimmedNickname.length < 2 || trimmedNickname.length > 12) {
      setNicknameCheck("error");
      setCheckedNickname("");
      setError("닉네임은 2~12자로 입력하세요.");
      return;
    }

    setCheckingNickname(true);
    setNicknameCheck("checking");
    setCheckedNickname("");
    clearFeedback();

    try {
      const exists = await authApi.checkNicknameExists(trimmedNickname);
      if (exists) {
        setNicknameCheck("taken");
        setError("이미 사용 중인 닉네임입니다.");
        return;
      }
      setNicknameCheck("available");
      setCheckedNickname(trimmedNickname);
      setMessage("사용 가능한 닉네임입니다.");
    } catch {
      setNicknameCheck("idle");
      setError("닉네임 중복 확인에 실패했습니다. 잠시 후 다시 시도하세요.");
    } finally {
      setCheckingNickname(false);
    }
  };

  const handleSignup = async (event) => {
    event.preventDefault();
    setSignupAttempted(true);
    setPasswordConfirmTouched(true);
    const trimmedEmail = email.trim();
    const trimmedNickname = nickname.trim();
    const trimmedName = name.trim();
    const trimmedPhoneNumber = phoneNumber.trim();
    const normalizedPhoneNumber = normalizePhoneNumber(trimmedPhoneNumber);
    const birthDateValue = toIsoBirthDateFromSixDigits(birthDate);

    if (!event.currentTarget.checkValidity()) {
      setError("필수 입력값을 확인하세요.");
      setMessage("");
      focusFirstSignupIssue(event.currentTarget);
      return;
    }
    if (
      !trimmedEmail ||
      !verificationCode.trim() ||
      !password ||
      !passwordConfirm ||
      !termsAgreed
    ) {
      setError("필수 입력값을 확인하세요.");
      setMessage("");
      focusFirstSignupIssue(event.currentTarget);
      return;
    }
    if (!verified || verifiedEmail !== trimmedEmail) {
      setError("입력 상태를 확인하세요.");
      setMessage("");
      focusFirstSignupIssue(event.currentTarget);
      return;
    }
    if (
      trimmedNickname &&
      (trimmedNickname.length < 2 || trimmedNickname.length > 12)
    ) {
      setError("입력 상태를 확인하세요.");
      setMessage("");
      focusFirstSignupIssue(event.currentTarget);
      return;
    }
    if (
      trimmedNickname &&
      (nicknameCheck !== "available" || checkedNickname !== trimmedNickname)
    ) {
      setError("입력 상태를 확인하세요.");
      setMessage("");
      focusFirstSignupIssue(event.currentTarget);
      return;
    }
    if (!passwordMeetsRequirements) {
      setError("입력 상태를 확인하세요.");
      setMessage("");
      focusFirstSignupIssue(event.currentTarget);
      return;
    }
    if (password !== passwordConfirm) {
      setError("입력 상태를 확인하세요.");
      setMessage("");
      focusFirstSignupIssue(event.currentTarget);
      return;
    }
    if (
      trimmedPhoneNumber &&
      !PHONE_NUMBER_PATTERN.test(normalizedPhoneNumber)
    ) {
      setError("입력 상태를 확인하세요.");
      setMessage("");
      focusFirstSignupIssue(event.currentTarget);
      return;
    }
    if (birthDate && !birthDateValue) {
      setError("입력 상태를 확인하세요.");
      setMessage("");
      focusFirstSignupIssue(event.currentTarget);
      return;
    }

    setSubmitting(true);
    clearFeedback();

    try {
      await authApi.signUp({
        email: trimmedEmail,
        password,
        passwordConfirm,
        name: trimmedName || null,
        nickname: trimmedNickname,
        phoneNumber: normalizedPhoneNumber || null,
        birthDate: birthDateValue,
        gender: gender || null,
        marketingConsent,
      });
      if (trimmedNickname) {
        writeStorage("restore-nickname", trimmedNickname);
      }
      navigate("/login");
    } catch {
      setError(
        "회원가입에 실패했습니다. 입력 정보를 확인한 뒤 다시 시도하세요.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignupMethod = (provider) => {
    setError("");
    window.location.assign(authApi.getSocialLoginUrl(provider));
  };

  const focusSignupField = (fieldId) => {
    window.setTimeout(() => {
      const field = document.getElementById(fieldId);
      field?.focus();
      field?.scrollIntoView?.({ block: "center", behavior: "smooth" });
    }, 0);
  };

  const focusFirstSignupIssue = (form) => {
    if (!trimmedEmail || emailFormatInvalid || emailVerificationIncomplete) {
      focusSignupField("signup-email");
      return;
    }
    if (!verificationCode.trim()) {
      focusSignupField("signup-verification-code");
      return;
    }
    if (!password || !passwordMeetsRequirements) {
      focusSignupField("signup-password");
      return;
    }
    if (!passwordConfirm || password !== passwordConfirm) {
      focusSignupField("signup-password-confirm");
      return;
    }
    if (nicknameInputInvalid) {
      focusSignupField("signup-nickname");
      return;
    }
    if (phoneNumberInputInvalid) {
      focusSignupField("signup-phone-number");
      return;
    }
    if (birthDateInputInvalid) {
      focusSignupField("signup-birth-date");
      return;
    }
    if (!termsAgreed) {
      focusSignupField("signup-terms");
      return;
    }

    const invalidField = form?.querySelector("input:invalid, select:invalid");
    invalidField?.focus();
    invalidField?.scrollIntoView?.({ block: "center", behavior: "smooth" });
  };

  const markSignupAttempted = (hasInvalidFields = false, form) => {
    setSignupAttempted(true);
    setPasswordConfirmTouched(true);
    if (hasInvalidFields) {
      setError("필수 입력값을 확인하세요.");
      setMessage("");
    }
    focusFirstSignupIssue(form);
  };

  const handleSignupAttempt = (event) => {
    const form = event.currentTarget.form;
    markSignupAttempted(form ? !form.checkValidity() : false, form);
  };

  const handleSignupInvalid = (event) => {
    event.preventDefault();
    markSignupAttempted(true, event.currentTarget);
    setError("필수 입력값을 확인하세요.");
    setMessage("");
  };

  const handlePasswordChange = (event) => {
    setPassword(event.target.value);
    clearFeedback();
  };

  const handlePasswordConfirmChange = (event) => {
    setPasswordConfirm(event.target.value);
    clearFeedback();
  };

  const handlePasswordConfirmBlur = (event) => {
    const passwordInputs = Array.from(
      event.currentTarget.form?.querySelectorAll('input[type="password"]') ??
        [],
    );
    setPassword(passwordInputs[0]?.value ?? password);
    setPasswordConfirm(event.currentTarget.value);
    setPasswordConfirmTouched(true);
  };

  const trimmedEmail = email.trim();
  const trimmedNickname = nickname.trim();
  const normalizedPhoneNumber = normalizePhoneNumber(phoneNumber.trim());
  const passwordHasMinLength = password.length >= 8;
  const passwordHasLetterAndNumber =
    /[A-Za-z]/.test(password) && /\d/.test(password);
  const passwordMeetsRequirements =
    passwordHasMinLength && passwordHasLetterAndNumber;
  const emailVerified =
    Boolean(trimmedEmail) && verified && verifiedEmail === trimmedEmail;
  const nicknameAvailable =
    Boolean(trimmedNickname) &&
    nicknameCheck === "available" &&
    checkedNickname === trimmedNickname;
  const emailVerificationIncomplete =
    !verified || verifiedEmail !== trimmedEmail;
  const emailFormatInvalid =
    Boolean(trimmedEmail) && !EMAIL_PATTERN.test(trimmedEmail);
  const emailInputInvalid =
    (signupAttempted &&
      (!trimmedEmail ||
        emailFormatInvalid ||
        (trimmedEmail && emailVerificationIncomplete))) ||
    (emailValidationAttempted && (!trimmedEmail || emailFormatInvalid)) ||
    (emailFormatTouched && emailFormatInvalid) ||
    Boolean(emailSendFailureMessage);
  const verificationCodeInputInvalid =
    (signupAttempted &&
      (!verificationCode.trim() || emailVerificationIncomplete)) ||
    Boolean(verificationCodeActionErrorMessage);
  const nicknameInputInvalid =
    signupAttempted &&
    Boolean(trimmedNickname) &&
    (trimmedNickname.length < 2 ||
      trimmedNickname.length > 12 ||
      nicknameCheck !== "available" ||
      checkedNickname !== trimmedNickname);
  const phoneNumberInputInvalid =
    signupAttempted &&
    Boolean(phoneNumber.trim()) &&
    !PHONE_NUMBER_PATTERN.test(normalizedPhoneNumber);
  const birthDateInputInvalid =
    signupAttempted &&
    Boolean(birthDate) &&
    !toIsoBirthDateFromSixDigits(birthDate);
  const passwordInputRequiredInvalid = signupAttempted && !password;
  const passwordRequirementsInvalid =
    signupAttempted && Boolean(password) && !passwordMeetsRequirements;
  const passwordConfirmInputRequiredInvalid =
    signupAttempted && !passwordConfirm;
  const termsInputInvalid = signupAttempted && !termsAgreed;

  const passwordConfirmStatus =
    (passwordConfirmTouched || signupAttempted) && password && passwordConfirm
      ? password === passwordConfirm
        ? "match"
        : "mismatch"
      : "";
  const passwordInputStatus =
    passwordInputRequiredInvalid || passwordRequirementsInvalid
      ? "mismatch"
      : passwordConfirmStatus;
  const passwordConfirmInputStatus = passwordConfirmInputRequiredInvalid
    ? "mismatch"
    : passwordConfirmStatus;
  const emailInputStatus = emailInputInvalid
    ? "mismatch"
    : emailVerified
      ? "match"
      : "";
  const verificationCodeInputStatus = verificationCodeInputInvalid
    ? "mismatch"
    : emailVerified
      ? "match"
      : "";
  const verificationActionStatus = verificationCodeInputInvalid
    ? "mismatch"
    : emailVerified
      ? "match"
      : "";
  const nicknameInputStatus = nicknameInputInvalid
    ? "mismatch"
    : nicknameAvailable
      ? "match"
      : "";
  const nicknameActionStatus = nicknameInputInvalid
    ? "mismatch"
    : nicknameAvailable
      ? "match"
      : "";
  const passwordConfirmMessage =
    passwordConfirmStatus === "match"
      ? "비밀번호가 일치합니다."
      : passwordConfirmStatus === "mismatch"
        ? "비밀번호가 일치하지 않습니다."
        : "";
  const verificationCountdownMessage =
    verificationSent && !emailVerified
      ? `인증번호 유효시간 ${formatCountdown(verificationCountdownSeconds)}`
      : "";
  const emailFieldError = emailSendFailureMessage
    ? emailSendFailureMessage
    : emailInputInvalid
      ? !trimmedEmail
        ? "이메일을 입력하세요."
        : emailFormatInvalid
          ? "이메일 형식을 확인하세요."
          : "이메일 인증을 완료하세요."
      : "";
  const verificationCodeFieldError = verificationCodeActionErrorMessage
    ? verificationCodeActionErrorMessage
    : verificationCodeInputInvalid
      ? verificationCode.trim()
        ? "인증 확인을 완료하세요."
        : "인증번호를 입력하세요."
      : "";
  const passwordFieldError = passwordInputRequiredInvalid
    ? "비밀번호를 입력하세요."
    : passwordRequirementsInvalid
      ? "비밀번호 조건을 확인하세요."
      : "";
  const passwordConfirmFieldError = passwordConfirmInputRequiredInvalid
    ? "비밀번호 확인을 입력하세요."
    : "";
  const nicknameFieldError = nicknameInputInvalid
    ? trimmedNickname.length < 2 || trimmedNickname.length > 12
      ? "닉네임은 2~12자로 입력하세요."
      : "닉네임 중복 확인을 완료하세요."
    : "";
  const phoneNumberFieldError = phoneNumberInputInvalid
    ? "연락처는 01012345678 형식으로 입력하세요."
    : "";
  const birthDateFieldError = birthDateInputInvalid
    ? "생년월일은 YYMMDD 형식의 6자리 숫자로 입력하세요."
    : "";
  const termsFieldError = termsInputInvalid
    ? "서비스 이용약관 및 개인정보 처리방침 동의가 필요합니다."
    : "";

  return {
    feedback: {
      error,
      message,
    },
    fieldErrors: {
      birthDateFieldError,
      emailFieldError,
      nicknameFieldError,
      passwordConfirmFieldError,
      passwordFieldError,
      phoneNumberFieldError,
      termsFieldError,
      verificationCodeFieldError,
    },
    flags: {
      emailVerified,
      nicknameAvailable,
      passwordHasLetterAndNumber,
      passwordHasMinLength,
    },
    handlers: {
      handleBirthDateChange,
      handleConfirmVerificationCode,
      handleEmailBlur,
      handleEmailChange,
      handleGenderChange,
      handleHomeClick,
      handleMarketingConsentChange,
      handleNameChange,
      handleNicknameChange,
      handleNicknameCheck,
      handlePasswordChange,
      handlePasswordConfirmBlur,
      handlePasswordConfirmChange,
      handlePhoneNumberChange,
      handlePhoneNumberPaste,
      handleSendVerificationCode,
      handleSignup,
      handleSignupAttempt,
      handleSignupInvalid,
      handleSignupMethod,
      handleTermsChange,
      handleVerificationCodeChange,
      handleVerificationCodePaste,
    },
    invalid: {
      birthDateInputInvalid,
      emailInputInvalid,
      nicknameInputInvalid,
      phoneNumberInputInvalid,
      termsInputInvalid,
      verificationCodeInputInvalid,
    },
    loading: {
      checkingNickname,
      confirmingCode,
      sendingCode,
      submitting,
    },
    messages: {
      emailFieldNoticeMessage,
      passwordConfirmMessage,
      verificationCodeFieldNoticeMessage,
      verificationCountdownMessage,
    },
    status: {
      emailInputStatus,
      nicknameActionStatus,
      nicknameInputStatus,
      passwordConfirmInputStatus,
      passwordConfirmStatus,
      passwordInputStatus,
      verificationActionStatus,
      verificationCodeInputStatus,
    },
    values: {
      birthDate,
      email,
      gender,
      marketingConsent,
      name,
      nickname,
      nicknameCheck,
      password,
      passwordConfirm,
      phoneNumber,
      termsAgreed,
      verificationCode,
    },
  };
}
