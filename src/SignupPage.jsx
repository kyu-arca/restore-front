import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./AuthPages.css";

export default function SignupPage() {
  const navigate = useNavigate();
  const [verificationSent, setVerificationSent] = useState(false);
  const [verified, setVerified] = useState(false);

  const handleSignup = (event) => {
    event.preventDefault();
    if (!verified) {
      alert("이메일 인증을 완료하세요.");
      return;
    }
    alert("회원가입이 완료되었습니다.");
    navigate("/login");
  };

  return (
    <div className="auth-page">
      <button className="auth-logo" onClick={() => navigate("/")}>re:store</button>

      <main className="auth-card signup">
        <span className="auth-label">사장님 회원가입</span>
        <h1>우리 가게 관리를 시작하세요.</h1>
        <p>계정을 만든 뒤 사업장 정보를 등록할 수 있습니다.</p>

        <form onSubmit={handleSignup}>
          <label>이름</label>
          <input defaultValue="김사장" required />

          <label>이메일</label>
          <div className="auth-inline">
            <input type="email" defaultValue="kimsajang@restore.kr" required />
            <button type="button" onClick={() => { setVerificationSent(true); alert("인증번호를 발송했습니다. 테스트 번호는 123456입니다."); }}>인증번호 발송</button>
          </div>

          <label>인증번호</label>
          <div className="auth-inline"><input defaultValue="123456" required /><button type="button" onClick={() => { if (!verificationSent) return alert("먼저 인증번호를 발송하세요."); setVerified(true); alert("이메일 인증이 완료되었습니다."); }}>인증 확인</button></div>

          <label>비밀번호</label>
          <input type="password" defaultValue="password123!" required />

          <label>연락처</label>
          <input defaultValue="010-1234-5678" required />

          <label className="auth-check">
            <input type="checkbox" defaultChecked required />
            서비스 이용약관 및 개인정보 처리방침에 동의합니다.
          </label>

          <button className="auth-primary" type="submit">회원가입</button>
        </form>

        <p className="auth-bottom">
          이미 계정이 있나요? <Link to="/login">로그인</Link>
        </p>
      </main>
    </div>
  );
}
