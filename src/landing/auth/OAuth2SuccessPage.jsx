import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { getRouteForRole } from "@/auth/auth-state";
import { useAuth } from "@/auth/auth-context";
import "../../styles/landing/AuthPages.css";

export default function OAuth2SuccessPage() {
  const navigate = useNavigate();
  const { completeSocialLogin } = useAuth();
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    completeSocialLogin()
      .then((nextState) => {
        if (!active) return;
        navigate(getRouteForRole(nextState.role), { replace: true });
      })
      .catch(() => {
        if (active) {
          setError("소셜 로그인 처리에 실패했습니다.");
        }
      });

    return () => {
      active = false;
    };
  }, [completeSocialLogin, navigate]);

  return (
    <div className="auth-page">
      <main className="auth-card login-unified-card">
        <span className="auth-label">소셜 로그인</span>
        <h1>{error || "로그인 처리 중입니다."}</h1>
        <p>
          {error
            ? "다시 로그인하거나 잠시 후 재시도해 주세요."
            : "계정 정보를 확인하고 있습니다."}
        </p>
        {error && (
          <button
            className="auth-primary"
            type="button"
            onClick={() => navigate("/login", { replace: true })}
          >
            로그인으로 돌아가기
          </button>
        )}
      </main>
    </div>
  );
}
