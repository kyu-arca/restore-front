import { Link, useNavigate } from "react-router";
import { useState } from "react";
import "../../styles/landing/AuthPages.css";
import authApi from "./authApi";
import { getRouteForRole } from "@/auth/auth-state";
import { useAuth } from "@/auth/auth-context";

const socialLoginButtons = [
  {
    provider: "kakao",
    label: "카카오 로그인",
    imageSrc: "/kakao_login/ko/kakao_login_large_wide.png",
  },
  {
    provider: "naver",
    label: "네이버 로그인",
    imageSrc: "/NAVER_login_KR/NAVER_login_Light_KR_green_wide_H48.png",
  },
];

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [loginId, setLoginId] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async (event) => {
    event.preventDefault();

    setSubmitting(true);
    setError("");
    try {
      const nextState = await login({ email: loginId.trim(), password });
      navigate(getRouteForRole(nextState.role), { replace: true });
    } catch {
      setError("아이디 또는 비밀번호가 일치하지 않습니다.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSocialLogin = (provider) => {
    setError("");
    window.location.assign(authApi.getSocialLoginUrl(provider));
  };

  return (
    <div className="auth-page">
      <button className="auth-logo" onClick={() => navigate("/")}>
        re:store
      </button>

      <main className="auth-card login-unified-card">
        <span className="auth-label">re:store 로그인</span>
        <h1>계정으로 로그인하세요.</h1>
        <p>
          입력한 계정 정보에 따라 사장님 화면 또는 관리자 화면으로 자동
          이동합니다.
        </p>

        <form onSubmit={handleLogin}>
          <label htmlFor="login-id">이메일</label>
          <input
            id="login-id"
            name="loginId"
            type="text"
            value={loginId}
            onChange={(event) => {
              setLoginId(event.target.value);
              setError("");
            }}
            autoComplete="username"
            required
          />

          <label htmlFor="login-password">비밀번호</label>
          <input
            id="login-password"
            name="password"
            type="password"
            value={password}
            onChange={(event) => {
              setPassword(event.target.value);
              setError("");
            }}
            autoComplete="current-password"
            required
          />

          {error && <div className="auth-error">{error}</div>}

          <div className="auth-helper">
            <button type="button" onClick={() => navigate("/password-reset")}>
              비밀번호 재설정
            </button>
          </div>

          <button className="auth-primary" type="submit" disabled={submitting}>
            {submitting ? "로그인 중" : "로그인"}
          </button>
        </form>

        <div className="auth-divider" aria-hidden="true" />

        <div className="social-buttons">
          {socialLoginButtons.map((button) => (
            <button
              type="button"
              key={button.provider}
              className={`social-login-button social-login-button-${button.provider}`}
              onClick={() => handleSocialLogin(button.provider)}
            >
              <img src={button.imageSrc} alt={button.label} />
            </button>
          ))}
        </div>

        <p className="auth-bottom">
          아직 계정이 없나요? <Link to="/signup">회원가입</Link>
        </p>
      </main>
    </div>
  );
}
