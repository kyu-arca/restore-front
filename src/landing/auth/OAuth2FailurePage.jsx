import { useNavigate } from "react-router";
import "../../styles/landing/AuthPages.css";

export default function OAuth2FailurePage() {
  const navigate = useNavigate();

  return (
    <div className="auth-page">
      <main className="auth-card login-unified-card">
        <span className="auth-label">소셜 로그인</span>
        <h1>소셜 로그인에 실패했습니다.</h1>
        <p>계정 연결 상태를 확인한 뒤 다시 시도해 주세요.</p>
        <button
          className="auth-primary"
          type="button"
          onClick={() => navigate("/login", { replace: true })}
        >
          로그인으로 돌아가기
        </button>
      </main>
    </div>
  );
}
