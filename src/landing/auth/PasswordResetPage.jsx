import { useState } from "react";
import { Link, useNavigate } from "react-router";
import "../../styles/landing/AuthPages.css";
import authApi from "./authApi";

export default function PasswordResetPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const sendCode = async () => {
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setError("이메일을 입력하세요.");
      return;
    }

    setSubmitting(true);
    setError("");
    setMessage("");

    try {
      await authApi.sendPasswordFailureResetCode(trimmedEmail);
      setStep(2);
      setMessage("인증번호를 발송했습니다. 이메일을 확인하세요.");
    } catch {
      setError("인증번호 발송에 실패했습니다. 이메일을 확인한 뒤 다시 시도하세요.");
    } finally {
      setSubmitting(false);
    }
  };

  const resetFailures = async (event) => {
    event.preventDefault();
    const trimmedEmail = email.trim();
    const trimmedCode = code.trim();
    if (!trimmedCode) {
      setError("인증번호를 입력하세요.");
      return;
    }

    setSubmitting(true);
    setError("");
    setMessage("");

    try {
      await authApi.resetPasswordFailures(trimmedEmail, trimmedCode);
      setStep(3);
      setMessage("로그인 실패 횟수가 초기화되었습니다.");
    } catch {
      setError("인증번호가 일치하지 않거나 만료되었습니다.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <button className="auth-logo" onClick={() => navigate("/")}>
        re:store
      </button>

      <main className="auth-card">
        <span className="auth-label">로그인 실패 초기화</span>
        <h1>이메일로 계정을 확인합니다.</h1>
        <p>반복된 비밀번호 오류로 잠긴 로그인을 이메일 인증 후 초기화합니다.</p>

        <div className="reset-steps">
          <span className={step >= 1 ? "active" : ""}>1 이메일 확인</span>
          <span className={step >= 2 ? "active" : ""}>2 인증번호 확인</span>
          <span className={step >= 3 ? "active" : ""}>3 초기화 완료</span>
        </div>

        {step === 1 && (
          <div className="auth-form-block">
            <label>이메일</label>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
            />
            <button
              className="auth-primary"
              type="button"
              onClick={sendCode}
              disabled={submitting}
            >
              {submitting ? "발송 중" : "인증번호 발송"}
            </button>
          </div>
        )}

        {step === 2 && (
          <form className="auth-form-block" onSubmit={resetFailures}>
            <label>인증번호</label>
            <input
              value={code}
              onChange={(event) => setCode(event.target.value)}
              inputMode="numeric"
              maxLength={5}
              pattern="\d{5}"
            />
            <button className="auth-primary" type="submit" disabled={submitting}>
              {submitting ? "확인 중" : "초기화하기"}
            </button>
            <button
              className="auth-secondary"
              type="button"
              onClick={sendCode}
              disabled={submitting}
            >
              인증번호 재발송
            </button>
          </form>
        )}

        {step === 3 && (
          <div className="auth-form-block">
            <button className="auth-primary" type="button" onClick={() => navigate("/login")}>
              로그인 화면으로 이동
            </button>
          </div>
        )}

        {error && <div className="auth-error">{error}</div>}
        {message && <div className="auth-message">{message}</div>}

        <p className="auth-bottom">
          <Link to="/login">로그인 화면으로 돌아가기</Link>
        </p>
      </main>
    </div>
  );
}
