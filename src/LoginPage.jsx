import { Link, useNavigate } from "react-router";
import { useState } from "react";
import "./AuthPages.css";

const TEST_ACCOUNTS = {
  owner: {
    label: "사장님",
    idLabel: "이메일",
    id: "kimsajang@restoreai.store",
    password: "password123!",
    route: "/app",
  },
  admin: {
    label: "관리자",
    idLabel: "관리자 ID",
    id: "admin",
    password: "1234",
    route: "/admin",
  },
};

export default function LoginPage() {
  const navigate = useNavigate();
  const [loginId, setLoginId] = useState(TEST_ACCOUNTS.owner.id);
  const [password, setPassword] = useState(TEST_ACCOUNTS.owner.password);
  const [error, setError] = useState("");

  const fillAccount = (account) => {
    setLoginId(account.id);
    setPassword(account.password);
    setError("");
  };

  const handleLogin = (event) => {
    event.preventDefault();

    const matchedEntry = Object.entries(TEST_ACCOUNTS).find(
      ([, account]) =>
        loginId.trim() === account.id && password === account.password
    );

    if (!matchedEntry) {
      setError("아이디 또는 비밀번호가 일치하지 않습니다.");
      return;
    }

    const [role, account] = matchedEntry;

    localStorage.setItem("restore-demo-login", "true");
    localStorage.setItem("restore-demo-role", role);
    if (role === "owner" && !localStorage.getItem("restore-nickname")) {
      localStorage.setItem("restore-nickname", "리본사장");
    }

    navigate(account.route, { replace: true });
  };

  const handleSocialLogin = (provider) => {
    localStorage.setItem("restore-demo-login", "true");
    localStorage.setItem("restore-demo-role", "owner");
    localStorage.setItem("restore-demo-provider", provider);
    if (!localStorage.getItem("restore-nickname")) {
      localStorage.setItem("restore-nickname", "리본사장");
    }
    navigate("/app", { replace: true });
  };

  return (
    <div className="auth-page">
      <button className="auth-logo" onClick={() => navigate("/")}>re:store</button>

      <main className="auth-card login-unified-card">
        <span className="auth-label">re:store 로그인</span>
        <h1>계정으로 로그인하세요.</h1>
        <p>
          입력한 계정 정보에 따라 사장님 화면 또는 관리자 화면으로 자동 이동합니다.
        </p>

        <section className="test-accounts-grid">
          {Object.values(TEST_ACCOUNTS).map((account) => (
            <article className="test-account-card compact" key={account.label}>
              <div>
                <span>{account.label} 테스트 계정</span>
                <small>{account.label} 화면 확인용 계정입니다.</small>
              </div>
              <dl>
                <div><dt>{account.idLabel}</dt><dd>{account.id}</dd></div>
                <div><dt>비밀번호</dt><dd>{account.password}</dd></div>
              </dl>
              <button type="button" onClick={() => fillAccount(account)}>
                이 계정 입력
              </button>
            </article>
          ))}
        </section>

        <form onSubmit={handleLogin}>
          <label htmlFor="login-id">이메일 또는 관리자 ID</label>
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
            <label><input type="checkbox" /> 로그인 상태 유지</label>
            <button type="button" onClick={() => navigate("/password-reset")}>비밀번호 찾기</button>
          </div>

          <button className="auth-primary" type="submit">로그인</button>
        </form>

        <div className="auth-divider"><span>또는 사장님 소셜 로그인</span></div>

        <div className="social-buttons">
          <button type="button" onClick={() => handleSocialLogin("kakao")}>카카오로 로그인</button>
          <button type="button" onClick={() => handleSocialLogin("naver")}>네이버로 로그인</button>
        </div>

        <p className="auth-bottom">
          아직 계정이 없나요? <Link to="/signup">회원가입</Link>
        </p>
      </main>
    </div>
  );
}
