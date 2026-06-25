import { Link, useNavigate } from "react-router";
import { useState } from "react";
import "../../styles/landing/AuthPages.css";
import { loginTestAccounts, ownerAccountsSeed } from "./authMockData";
import { setAuthSession } from "../../common/authSession";

export default function LoginPage() {
  const navigate = useNavigate();
  const { login, loginMock } = useAuth();
  const [loginId, setLoginId] = useState(loginTestAccounts[0].id);
  const [password, setPassword] = useState(loginTestAccounts[0].password);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const fillAccount = (account) => {
    setLoginId(account.id);
    setPassword(account.password);
    setError("");
  };

  const handleLogin = async (event) => {
    event.preventDefault();

    const matchedAccount = loginTestAccounts.find(
      (account) => loginId.trim() === account.id && password === account.password
    );

    if (matchedAccount) {
      const nextState = loginMock(matchedAccount);
      navigate(getRouteForRole(nextState.role), { replace: true });
      return;
    }

    const session = { role: matchedAccount.role };
    if (matchedAccount.role === "owner") {
      const owner = ownerAccountsSeed.find((item) => item.id === matchedAccount.accountId) || ownerAccountsSeed[0];
      Object.assign(session, {
        accountId: owner.id,
        businessId: owner.defaultBusinessId,
        nickname: owner.nickname,
        ownerEmail: owner.email,
      });
    }
    setAuthSession(session);

    navigate(matchedAccount.route, { replace: true });
  };

  const handleSocialLogin = (provider) => {
    const owner = ownerAccountsSeed[0];
    setAuthSession({
      accountId: owner.id,
      businessId: owner.defaultBusinessId,
      nickname: owner.nickname,
      ownerEmail: owner.email,
      provider,
      role: "owner",
    });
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
          {loginTestAccounts.map((account) => (
            <article className="test-account-card compact" key={account.label}>
              <div>
                <span>{account.label} 계정으로 체험</span>
                <small>{account.description}</small>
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

          <button className="auth-primary" type="submit" disabled={submitting}>
            {submitting ? "로그인 중" : "로그인"}
          </button>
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
