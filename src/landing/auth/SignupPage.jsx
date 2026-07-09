import { Link } from "react-router";

import "../../styles/landing/AuthPages.css";
import { GeneralSignupForm, SocialSignupSection } from "./SignupPageSections";
import { useSignupForm } from "./useSignupForm";

export default function SignupPage() {
  const signupForm = useSignupForm();

  return (
    <div className="auth-page">
      <button
        className="auth-logo"
        type="button"
        onClick={signupForm.handlers.handleHomeClick}
      >
        re:store
      </button>

      <main className="auth-card signup">
        <h1>우리 가게 관리를 시작하세요.</h1>
        <SocialSignupSection
          onMethodClick={signupForm.handlers.handleSignupMethod}
        />
        <GeneralSignupForm form={signupForm} />

        <p className="auth-bottom">
          이미 계정이 있나요? <Link to="/login">로그인</Link>
        </p>
      </main>
    </div>
  );
}
