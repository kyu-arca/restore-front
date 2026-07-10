import { Link } from "react-router";

import "../../styles/landing/AuthPages.css";
import "../../styles/landing/SignupPage.css";
import { GeneralSignupForm, SocialSignupSection } from "./SignupPageSections";
import { useSignupForm } from "./useSignupForm";

export default function SignupPage() {
  const signupForm = useSignupForm();

  return (
    <div className="auth-page signup-page">
      <header className="signup-topbar">
        <button
          aria-label="RE:STORE 홈으로 이동"
          className="auth-logo signup-wordmark"
          type="button"
          onClick={signupForm.handlers.handleHomeClick}
        >
          RE:STORE
        </button>
        <p className="signup-login-link">
          <span>이미 계정이 있나요?</span> <Link to="/login">로그인</Link>
        </p>
      </header>

      <main className="signup-main">
        <header className="signup-hero">
          <h1>우리 가게 관리를 시작하세요.</h1>
          <p>
            re:store는 매장 운영을 더 쉽고 편리하게 만들어 드려요.
            <br />
            지금 가입하고 필요한 기능을 차근차근 시작해 보세요.
          </p>
        </header>
        <SocialSignupSection
          onMethodClick={signupForm.handlers.handleSignupMethod}
        />
        <div className="signup-or-divider" aria-hidden="true">
          <span>또는 이메일로 가입</span>
        </div>
        <GeneralSignupForm form={signupForm} />
      </main>
    </div>
  );
}
