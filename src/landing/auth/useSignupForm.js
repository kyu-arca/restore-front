import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";

import {
  formatPhoneNumberInput,
  normalizePhoneNumber,
  toLocalDate,
} from "../../common/format";
import { writeStorage } from "../../common/storage";
import authApi from "./authApi";
import {
  EMAIL_PATTERN,
  PHONE_NUMBER_PATTERN,
  formatSignupNameInput,
} from "./signupUtils";

const VERIFICATION_CODE_TTL_SECONDS = 10 * 60;

function getYesterdayIsoDate() {
  const date = new Date();
  date.setDate(date.getDate() - 1);
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

const MAX_BIRTH_DATE = getYesterdayIsoDate();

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
  const emailSendRequestIdRef = useRef(0);
  const verificationConfirmRequestIdRef = useRef(0);
  const nicknameCheckRequestIdRef = useRef(0);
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
  const [serviceTermsAgreed, setServiceTermsAgreed] = useState(false);
  const [privacyAgreed, setPrivacyAgreed] = useState(false);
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
    emailSendRequestIdRef.current += 1;
    verificationConfirmRequestIdRef.current += 1;
    setEmail(event.target.value);
    setSendingCode(false);
    setConfirmingCode(false);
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
    verificationConfirmRequestIdRef.current += 1;
    setConfirmingCode(false);
    setVerificationCode(formatVerificationCodeInput(event.target.value));
    setVerified(false);
    setVerifiedEmail("");
    setVerificationCodeActionErrorMessage("");
    setVerificationCodeFieldNoticeMessage("");
    clearFeedback();
  };

  const handleVerificationCodePaste = (event) => {
    event.preventDefault();
    verificationConfirmRequestIdRef.current += 1;
    setConfirmingCode(false);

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
    setName(formatSignupNameInput(event.target.value));
  };

  const handleNicknameChange = (event) => {
    nicknameCheckRequestIdRef.current += 1;
    setNickname(event.target.value);
    setCheckingNickname(false);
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
    setBirthDate(event.target.value);
    clearFeedback();
  };

  const handleGenderChange = (event) => {
    setGender(event.target.value);
  };

  const handleServiceTermsChange = (event) => {
    setServiceTermsAgreed(event.target.checked);
    clearFeedback();
  };

  const handlePrivacyChange = (event) => {
    setPrivacyAgreed(event.target.checked);
    clearFeedback();
  };

  const handleMarketingConsentChange = (event) => {
    setMarketingConsent(event.target.checked);
  };

  const handleAllAgreementsChange = (event) => {
    const checked = event.target.checked;
    setServiceTermsAgreed(checked);
    setPrivacyAgreed(checked);
    setMarketingConsent(checked);
    clearFeedback();
  };

  const handleSendVerificationCode = async () => {
    const requestId = ++emailSendRequestIdRef.current;
    verificationConfirmRequestIdRef.current += 1;
    setConfirmingCode(false);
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
      if (requestId !== emailSendRequestIdRef.current) return;
      setVerificationCode("");
      setVerificationSent(true);
      setVerificationCountdownSeconds(VERIFICATION_CODE_TTL_SECONDS);
      setEmailFieldNoticeMessage("인증번호를 발송했습니다.");
    } catch {
      if (requestId !== emailSendRequestIdRef.current) return;
      setEmailSendFailureMessage(
        "인증번호 발송에 실패했습니다. 이메일을 확인한 뒤 다시 시도하세요.",
      );
    } finally {
      if (requestId === emailSendRequestIdRef.current) {
        setSendingCode(false);
      }
    }
  };

  const handleConfirmVerificationCode = async () => {
    const requestId = ++verificationConfirmRequestIdRef.current;
    emailSendRequestIdRef.current += 1;
    setSendingCode(false);
    const trimmedEmail = email.trim();
    const trimmedCode = verificationCode.trim();
    if (!verificationSent) {
      setVerificationCodeActionErrorMessage("먼저 인증번호를 발송하세요.");
      setVerificationCodeFieldNoticeMessage("");
      clearFeedback();
      return;
    }
    if (verificationCountdownSeconds <= 0) {
      setVerificationCodeActionErrorMessage(
        "인증번호가 만료되었습니다. 다시 발송하세요.",
      );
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
      if (requestId !== verificationConfirmRequestIdRef.current) return;
      setVerified(true);
      setVerifiedEmail(trimmedEmail);
      setVerificationCountdownSeconds(0);
      setEmailFieldNoticeMessage("");
      setEmailSendFailureMessage("");
      setVerificationCodeFieldNoticeMessage("이메일 인증이 완료되었습니다.");
    } catch {
      if (requestId !== verificationConfirmRequestIdRef.current) return;
      setVerified(false);
      setVerifiedEmail("");
      setVerificationCodeActionErrorMessage(
        "인증번호가 일치하지 않거나 만료되었습니다.",
      );
    } finally {
      if (requestId === verificationConfirmRequestIdRef.current) {
        setConfirmingCode(false);
      }
    }
  };

  const handleNicknameCheck = async () => {
    const requestId = ++nicknameCheckRequestIdRef.current;
    const trimmedNickname = nickname.trim();
    if (!trimmedNickname) {
      setNicknameCheck("idle");
      setCheckedNickname("");
      setError("");
      setMessage("닉네임을 입력하지 않으면 자동으로 생성됩니다.");
      return;
    }
    if (trimmedNickname.length < 2 || trimmedNickname.length > 12) {
      setNicknameCheck("invalid");
      setCheckedNickname("");
      clearFeedback();
      return;
    }

    setCheckingNickname(true);
    setNicknameCheck("checking");
    setCheckedNickname("");
    clearFeedback();

    try {
      const exists = await authApi.checkNicknameExists(trimmedNickname);
      if (requestId !== nicknameCheckRequestIdRef.current) return;
      if (exists) {
        setNicknameCheck("taken");
        return;
      }
      setNicknameCheck("available");
      setCheckedNickname(trimmedNickname);
    } catch {
      if (requestId !== nicknameCheckRequestIdRef.current) return;
      setNicknameCheck("failed");
    } finally {
      if (requestId === nicknameCheckRequestIdRef.current) {
        setCheckingNickname(false);
      }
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
    const birthDateValue = toLocalDate(birthDate);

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
      !serviceTermsAgreed ||
      !privacyAgreed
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
    if (!serviceTermsAgreed) {
      focusSignupField("signup-service-terms");
      return;
    }
    if (!privacyAgreed) {
      focusSignupField("signup-privacy");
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
  const requiredTermsAgreed = serviceTermsAgreed && privacyAgreed;
  const allAgreed = requiredTermsAgreed && marketingConsent;
  const passwordConfirmationComplete =
    Boolean(passwordConfirm) && password === passwordConfirm;
  const emailVerified =
    Boolean(trimmedEmail) && verified && verifiedEmail === trimmedEmail;
  const verificationExpired =
    verificationSent && !emailVerified && verificationCountdownSeconds <= 0;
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
    nicknameCheck === "invalid" ||
    nicknameCheck === "taken" ||
    (signupAttempted &&
      Boolean(trimmedNickname) &&
      (trimmedNickname.length < 2 ||
        trimmedNickname.length > 12 ||
        nicknameCheck !== "available" ||
        checkedNickname !== trimmedNickname));
  const phoneNumberInputInvalid =
    signupAttempted &&
    Boolean(phoneNumber.trim()) &&
    !PHONE_NUMBER_PATTERN.test(normalizedPhoneNumber);
  const birthDateInputInvalid =
    signupAttempted &&
    Boolean(birthDate) &&
    (!toLocalDate(birthDate) || birthDate > MAX_BIRTH_DATE);
  const passwordInputRequiredInvalid = signupAttempted && !password;
  const passwordRequirementsInvalid =
    signupAttempted && Boolean(password) && !passwordMeetsRequirements;
  const passwordConfirmInputRequiredInvalid =
    signupAttempted && !passwordConfirm;
  const serviceTermsInputInvalid = signupAttempted && !serviceTermsAgreed;
  const privacyInputInvalid = signupAttempted && !privacyAgreed;
  const termsInputInvalid = serviceTermsInputInvalid || privacyInputInvalid;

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
  const nicknameActionStatus =
    nicknameCheck === "failed" || nicknameInputInvalid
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
      ? verificationExpired
        ? "인증번호가 만료되었습니다. 다시 발송하세요."
        : `인증번호 유효시간 ${formatCountdown(verificationCountdownSeconds)}`
      : "";
  const nicknameFieldNoticeMessage =
    nicknameCheck === "checking"
      ? "닉네임 중복 여부를 확인하고 있어요."
      : nicknameCheck === "available"
        ? "사용 가능한 닉네임입니다."
        : "";
  const completedRequiredSteps = [
    emailVerified,
    passwordMeetsRequirements,
    passwordConfirmationComplete,
    requiredTermsAgreed,
  ].filter(Boolean).length;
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
      ? !verificationSent
        ? "이메일 인증번호를 먼저 발송하세요."
        : verificationCode.trim()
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
  const nicknameFieldError =
    nicknameCheck === "failed"
      ? "닉네임 중복 확인에 실패했습니다. 잠시 후 다시 시도하세요."
      : nicknameInputInvalid
        ? nicknameCheck === "taken"
          ? "이미 사용 중인 닉네임입니다."
          : trimmedNickname.length < 2 || trimmedNickname.length > 12
            ? "닉네임은 2~12자로 입력하세요."
            : "닉네임 중복 확인을 완료하세요."
        : "";
  const phoneNumberFieldError = phoneNumberInputInvalid
    ? "연락처는 01012345678 형식으로 입력하세요."
    : "";
  const birthDateFieldError = birthDateInputInvalid
    ? "생년월일은 오늘보다 이전 날짜로 입력하세요."
    : "";
  const termsFieldError = serviceTermsInputInvalid
    ? privacyInputInvalid
      ? "서비스 이용약관 및 개인정보 처리방침 동의가 필요합니다."
      : "서비스 이용약관 동의가 필요합니다."
    : privacyInputInvalid
      ? "개인정보 처리방침 동의가 필요합니다."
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
      allAgreed,
      emailVerified,
      maxBirthDate: MAX_BIRTH_DATE,
      nicknameAvailable,
      passwordHasLetterAndNumber,
      passwordHasMinLength,
      verificationExpired,
      verificationSent,
    },
    handlers: {
      handleAllAgreementsChange,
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
      handlePrivacyChange,
      handleSendVerificationCode,
      handleServiceTermsChange,
      handleSignup,
      handleSignupAttempt,
      handleSignupInvalid,
      handleSignupMethod,
      handleVerificationCodeChange,
      handleVerificationCodePaste,
    },
    invalid: {
      birthDateInputInvalid,
      emailInputInvalid,
      nicknameInputInvalid,
      phoneNumberInputInvalid,
      privacyInputInvalid,
      serviceTermsInputInvalid,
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
      emailSendFailureMessage,
      emailFieldNoticeMessage,
      nicknameFieldNoticeMessage,
      passwordConfirmMessage,
      verificationCodeFieldNoticeMessage,
      verificationCountdownMessage,
    },
    progress: {
      completed: completedRequiredSteps,
      total: 4,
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
      privacyAgreed,
      serviceTermsAgreed,
      verificationCode,
    },
  };
}
