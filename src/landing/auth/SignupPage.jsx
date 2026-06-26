import { useState } from "react";
import { Link, useNavigate } from "react-router";
import "../../styles/landing/AuthPages.css";
import { writeStorage } from "../../common/storage";
import authApi from "./authApi";

export default function SignupPage() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [verificationSent, setVerificationSent] = useState(false);
  const [verified, setVerified] = useState(false);
  const [verifiedEmail, setVerifiedEmail] = useState("");
  const [nickname, setNickname] = useState("");
  const [password, setPassword] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [sendingCode, setSendingCode] = useState(false);
  const [confirmingCode, setConfirmingCode] = useState(false);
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
        "인증번호를 발송했습니다. 로컬 환경에서는 백엔드 로그를 확인하세요.",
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

  const handleSignup = async (event) => {
    event.preventDefault();
    const trimmedEmail = email.trim();
    const trimmedNickname = nickname.trim();
    const trimmedName = name.trim();
    const trimmedPhoneNumber = phoneNumber.trim();

    if (!verified || verifiedEmail !== trimmedEmail) {
      setError("이메일 인증을 완료하세요.");
      return;
    }
    if (trimmedNickname.length < 2 || trimmedNickname.length > 12) {
      setError("닉네임은 2~12자로 입력하세요.");
      return;
    }

    setSubmitting(true);
    setError("");
    setMessage("");

    try {
      await authApi.signUp({
        email: trimmedEmail,
        password,
        name: trimmedName,
        nickname: trimmedNickname,
        phoneNumber: trimmedPhoneNumber,
      });
      writeStorage("restore-nickname", trimmedNickname);
      navigate("/login");
    } catch {
      setError(
        "회원가입에 실패했습니다. 입력 정보를 확인한 뒤 다시 시도하세요.",
      );
    } finally {
      setSubmitting(false);
    }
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

        <form onSubmit={handleSignup}>
          <label>이름</label>
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
          />

          <label>닉네임</label>
          <input
            value={nickname}
            onChange={(event) => setNickname(event.target.value)}
            minLength={2}
            maxLength={12}
            placeholder="커뮤니티와 서비스에 표시될 이름"
            required
          />
          <small className="auth-field-hint">
            실명 대신 대시보드와 커뮤니티에 표시됩니다.
          </small>

          <label>이메일</label>
          <div className="auth-inline">
            <input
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

          <label>인증번호</label>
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

          <label>비밀번호</label>
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="new-password"
            minLength={8}
            maxLength={72}
            required
          />

          <label>연락처</label>
          <input
            value={phoneNumber}
            onChange={(event) => setPhoneNumber(event.target.value)}
            autoComplete="tel"
            maxLength={30}
            required
          />

          <label className="auth-check">
            <input type="checkbox" defaultChecked required />
            서비스 이용약관 및 개인정보 처리방침에 동의합니다.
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
