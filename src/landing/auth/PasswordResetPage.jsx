import { useState } from "react";
import { Link, useNavigate } from "react-router";
import "../../styles/landing/AuthPages.css";

export default function PasswordResetPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [message, setMessage] = useState("");

  const sendCode = () => {
    setMessage("인증번호를 발송했습니다. 데모 환경에서는 123456을 입력해 주세요.");
    setStep(2);
  };

  const verifyCode = () => {
    setMessage("이메일 인증이 완료되었습니다.");
    setStep(3);
  };

  const resetPassword = (event) => {
    event.preventDefault();
    alert("비밀번호가 변경되었습니다.");
    navigate("/login");
  };

  return (
    <div className="auth-page">
      <button className="auth-logo" onClick={() => navigate("/")}>
        re:store
      </button>

      <main className="auth-card">
        <span className="auth-label">비밀번호 재설정</span>
        <h1>계정 정보를 확인합니다.</h1>
        <p>이메일 인증 후 새 비밀번호를 설정할 수 있습니다.</p>

        <div className="reset-steps">
          <span className={step >= 1 ? "active" : ""}>1 회원 확인</span>
          <span className={step >= 2 ? "active" : ""}>2 이메일 인증</span>
          <span className={step >= 3 ? "active" : ""}>3 비밀번호 변경</span>
        </div>

        {step === 1 && (
          <div className="auth-form-block">
            <label>이름</label>
            <input defaultValue="김사장" />
            <label>이메일</label>
            <input type="email" defaultValue="kimsajang@restoreai.store" />
            <button className="auth-primary" type="button" onClick={sendCode}>
              인증번호 발송
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="auth-form-block">
            <label>인증번호</label>
            <input defaultValue="123456" />
            <button className="auth-primary" type="button" onClick={verifyCode}>
              인증번호 확인
            </button>
            <button className="auth-secondary" type="button" onClick={sendCode}>
              인증번호 재발송
            </button>
          </div>
        )}

        {step === 3 && (
          <form onSubmit={resetPassword}>
            <label>새 비밀번호</label>
            <input type="password" defaultValue="newPassword123!" required />
            <label>새 비밀번호 확인</label>
            <input type="password" defaultValue="newPassword123!" required />
            <button className="auth-primary" type="submit">
              비밀번호 변경
            </button>
          </form>
        )}

        {message && <div className="auth-message">{message}</div>}

        <p className="auth-bottom">
          <Link to="/login">로그인 화면으로 돌아가기</Link>
        </p>
      </main>
    </div>
  );
}
