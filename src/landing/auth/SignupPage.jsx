import { useState } from "react";
import { Link, useNavigate } from "react-router";
import "../../styles/landing/AuthPages.css";
import { writeStorage } from "../../common/storage";

export default function SignupPage() {
  const navigate = useNavigate();
  const [verificationSent, setVerificationSent] = useState(false);
  const [verified, setVerified] = useState(false);
  const [nickname, setNickname] = useState("리본사장");

  const handleSignup = (event) => {
    event.preventDefault();
    if (!verified) return alert("이메일 인증을 완료하세요.");
    const trimmedNickname = nickname.trim();
    if (trimmedNickname.length < 2 || trimmedNickname.length > 12) {
      return alert("닉네임은 2~12자로 입력하세요.");
    }
    writeStorage("restore-nickname", trimmedNickname);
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

          <label>닉네임</label>
          <input value={nickname} onChange={(event) => setNickname(event.target.value)} minLength={2} maxLength={12} placeholder="커뮤니티와 서비스에 표시될 이름" required />
          <small className="auth-field-hint">실명 대신 대시보드와 커뮤니티에 표시됩니다.</small>

          <label>이메일</label>
          <div className="auth-inline">
            <input type="email" defaultValue="kimsajang@restoreai.store" required />
            <button type="button" onClick={() => { setVerificationSent(true); alert("인증번호를 발송했습니다. 데모 환경에서는 123456을 입력해 주세요."); }}>인증번호 발송</button>
          </div>

          <label>인증번호</label>
          <div className="auth-inline"><input defaultValue="123456" required /><button type="button" onClick={() => { if (!verificationSent) return alert("먼저 인증번호를 발송하세요."); setVerified(true); alert("이메일 인증이 완료되었습니다."); }}>인증 확인</button></div>

          <label>비밀번호</label>
          <input type="password" defaultValue="password123!" required />

          <label>연락처</label>
          <input defaultValue="010-1234-5678" required />

          <label className="auth-check"><input type="checkbox" defaultChecked required />서비스 이용약관 및 개인정보 처리방침에 동의합니다.</label>
          <button className="auth-primary" type="submit">회원가입</button>
        </form>

        <p className="auth-bottom">이미 계정이 있나요? <Link to="/login">로그인</Link></p>
      </main>
    </div>
  );
}
