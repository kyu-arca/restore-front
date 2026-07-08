import { useState } from "react";
import { Link, useNavigate } from "react-router";
import "../../styles/landing/AuthPages.css";
import { normalizePhoneNumber } from "../../common/format";
import { writeStorage } from "../../common/storage";
import authApi from "./authApi";

const PHONE_NUMBER_PATTERN = /^01\d{8,9}$/;

const signupMethods = [
  { provider: "email", label: "이메일 회원가입" },
  { provider: "kakao", label: "카카오로 시작하기" },
  { provider: "naver", label: "네이버로 시작하기" },
];

function RequiredMark() {
  return (
    <span className="required-mark" aria-label="필수">
      *
    </span>
  );
}

export default function SignupPage() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [verificationSent, setVerificationSent] = useState(false);
  const [verified, setVerified] = useState(false);
  const [verifiedEmail, setVerifiedEmail] = useState("");
  const [nickname, setNickname] = useState("");
  const [nicknameCheck, setNicknameCheck] = useState("idle");
  const [checkedNickname, setCheckedNickname] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [gender, setGender] = useState("");
  const [marketingConsent, setMarketingConsent] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [sendingCode, setSendingCode] = useState(false);
  const [confirmingCode, setConfirmingCode] = useState(false);
  const [checkingNickname, setCheckingNickname] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const resetEmailVerification = () => {
    setVerificationSent(false);
    setVerified(false);
    setVerifiedEmail("");
    setVerificationCode("");
  };

  const handleSendVerificationCode = async () => {
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setError("이메일을 입력하세요.");
      return;
    }

    setSendingCode(true);
    setError("");
    setMessage("");
    setVerified(false);
    setVerifiedEmail("");

    try {
      await authApi.sendVerificationCode(trimmedEmail);
      setVerificationSent(true);
      setMessage(
        "인증번호를 발송했습니다.",
      );
    } catch {
      setError(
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
      setError("먼저 인증번호를 발송하세요.");
      return;
    }
    if (!trimmedCode) {
      setError("인증번호를 입력하세요.");
      return;
    }

    setConfirmingCode(true);
    setError("");
    setMessage("");

    try {
      await authApi.confirmVerificationCode(trimmedEmail, trimmedCode);
      setVerified(true);
      setVerifiedEmail(trimmedEmail);
      setMessage("이메일 인증이 완료되었습니다.");
    } catch {
      setVerified(false);
      setVerifiedEmail("");
      setError("인증번호가 일치하지 않거나 만료되었습니다.");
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
    setError("");
    setMessage("");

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
    const trimmedEmail = email.trim();
    const trimmedNickname = nickname.trim();
    const trimmedName = name.trim();
    const trimmedPhoneNumber = phoneNumber.trim();
    const normalizedPhoneNumber = normalizePhoneNumber(trimmedPhoneNumber);

    if (!verified || verifiedEmail !== trimmedEmail) {
      setError("이메일 인증을 완료하세요.");
      return;
    }
    if (
      trimmedNickname &&
      (trimmedNickname.length < 2 || trimmedNickname.length > 12)
    ) {
      setError("닉네임은 2~12자로 입력하세요.");
      return;
    }
    if (
      trimmedNickname &&
      (nicknameCheck !== "available" || checkedNickname !== trimmedNickname)
    ) {
      setError("닉네임 중복 확인을 완료하세요.");
      return;
    }
    if (password !== passwordConfirm) {
      setError("비밀번호와 확인값이 일치하지 않습니다.");
      return;
    }
    if (
      trimmedPhoneNumber &&
      !PHONE_NUMBER_PATTERN.test(normalizedPhoneNumber)
    ) {
      setError("연락처는 01012345678 형식의 휴대폰 번호로 입력하세요.");
      return;
    }

    setSubmitting(true);
    setError("");
    setMessage("");

    try {
      await authApi.signUp({
        email: trimmedEmail,
        password,
        passwordConfirm,
        name: trimmedName || null,
        nickname: trimmedNickname,
        phoneNumber: normalizedPhoneNumber || null,
        birthDate: birthDate || null,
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
    if (provider === "email") {
      document.getElementById("signup-email")?.focus();
      return;
    }

    window.location.assign(authApi.getSocialLoginUrl(provider));
  };

  return (
    <div className="auth-page">
      <button className="auth-logo" onClick={() => navigate("/")}>
        re:store
      </button>

      <main className="auth-card signup">
        <span className="auth-label">사장님 회원가입</span>
        <h1>우리 가게 관리를 시작하세요.</h1>
        <p>계정을 만든 뒤 사업장 정보를 등록할 수 있습니다.</p>

        <div className="signup-method-buttons" aria-label="회원가입 방법">
          {signupMethods.map((method) => (
            <button
              className={`signup-method-button ${method.provider}`}
              key={method.provider}
              type="button"
              onClick={() => handleSignupMethod(method.provider)}
            >
              {method.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSignup}>
          <label>
            이름 <span className="optional-label">선택</span>
          </label>
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
          />

          <label>
            닉네임 <span className="optional-label">선택</span>
          </label>
          <div className="auth-inline">
            <input
              value={nickname}
              onChange={(event) => {
                setNickname(event.target.value);
                setNicknameCheck("idle");
                setCheckedNickname("");
                setError("");
                setMessage("");
              }}
              minLength={2}
              maxLength={12}
              placeholder="커뮤니티와 서비스에 표시될 이름"
            />
            <button
              type="button"
              onClick={handleNicknameCheck}
              disabled={checkingNickname}
            >
              {checkingNickname ? "확인 중" : "중복 확인"}
            </button>
          </div>
          <small className="auth-field-hint">
            {nicknameCheck === "available"
              ? "사용 가능한 닉네임입니다."
              : nicknameCheck === "taken"
                ? "이미 사용 중인 닉네임입니다."
                : "입력하지 않으면 자동으로 생성됩니다."}
          </small>

          <label>
            이메일 <RequiredMark />
          </label>
          <div className="auth-inline">
            <input
              id="signup-email"
              type="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                resetEmailVerification();
                setError("");
                setMessage("");
              }}
              autoComplete="email"
              required
            />
            <button
              type="button"
              onClick={handleSendVerificationCode}
              disabled={sendingCode}
            >
              {sendingCode ? "발송 중" : "인증번호 발송"}
            </button>
          </div>

          <label>
            인증번호 <RequiredMark />
          </label>
          <div className="auth-inline">
            <input
              value={verificationCode}
              onChange={(event) => {
                setVerificationCode(event.target.value);
                setVerified(false);
                setVerifiedEmail("");
                setError("");
                setMessage("");
              }}
              inputMode="numeric"
              maxLength={5}
              pattern="\d{5}"
              required
            />
            <button
              type="button"
              onClick={handleConfirmVerificationCode}
              disabled={confirmingCode}
            >
              {confirmingCode ? "확인 중" : "인증 확인"}
            </button>
          </div>

          <label>
            비밀번호 <RequiredMark />
          </label>
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="new-password"
            minLength={8}
            maxLength={72}
            required
          />

          <label>
            비밀번호 확인 <RequiredMark />
          </label>
          <input
            type="password"
            value={passwordConfirm}
            onChange={(event) => setPasswordConfirm(event.target.value)}
            autoComplete="new-password"
            minLength={8}
            maxLength={72}
            required
          />

          <label>
            연락처 <span className="optional-label">선택</span>
          </label>
          <input
            value={phoneNumber}
            onChange={(event) => setPhoneNumber(event.target.value)}
            autoComplete="tel"
            maxLength={30}
          />

          <div className="auth-form-grid two">
            <div>
              <label>생년월일</label>
              <input
                type="date"
                value={birthDate}
                onChange={(event) => setBirthDate(event.target.value)}
                max="9999-12-31"
              />
            </div>
            <div>
              <label>성별</label>
              <select
                value={gender}
                onChange={(event) => setGender(event.target.value)}
              >
                <option value="">선택 안 함</option>
                <option value="FEMALE">여성</option>
                <option value="MALE">남성</option>
                <option value="OTHER">기타</option>
              </select>
            </div>
          </div>

          <label className="auth-check">
            <input
              type="checkbox"
              checked={marketingConsent}
              onChange={(event) => setMarketingConsent(event.target.checked)}
            />
            마케팅 수신 동의
          </label>

          <label className="auth-check">
            <input type="checkbox" defaultChecked required />
            서비스 이용약관 및 개인정보 처리방침에 동의합니다. <RequiredMark />
          </label>
          {error && <div className="auth-error">{error}</div>}
          {message && <div className="auth-message">{message}</div>}
          <button className="auth-primary" type="submit" disabled={submitting}>
            {submitting ? "가입 중" : "회원가입"}
          </button>
        </form>

        <p className="auth-bottom">
          이미 계정이 있나요? <Link to="/login">로그인</Link>
        </p>
      </main>
    </div>
  );
}
