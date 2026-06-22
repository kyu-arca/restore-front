import { useLocation, useNavigate } from "react-router";
import "../styles/landing/PublicHeader.css";
import { ownerPublicNavConfig, publicNavConfig } from "../config";

export default function PublicHeader({ activePage = "" }) {
  const navigate = useNavigate();
  const location = useLocation();
  const loggedIn = localStorage.getItem("restore-demo-login") === "true";
  const role = localStorage.getItem("restore-demo-role");
  const navItems = loggedIn && role === "owner" ? ownerPublicNavConfig : publicNavConfig;

  const move = (item) => {
    if (item.key === "features" && location.pathname === "/") {
      document.getElementById("features")?.scrollIntoView({ behavior: "smooth", block: "start" });
      window.history.replaceState(null, "", "/#features");
      return;
    }
    navigate(item.path);
  };

  const moveToAccount = () => {
    if (!loggedIn) {
      navigate("/login");
      return;
    }
    navigate(role === "admin" ? "/admin" : "/app");
  };

  return (
    <header className="public-header shared-service-header public-header-v80">
      <div className="public-header-inner shared-service-header-inner">
        <div className="public-left-zone shared-header-left">
          <button className="public-logo shared-header-logo" onClick={() => navigate("/")} aria-label="re:store 홈으로 이동">
            <b>RE:STORE</b>
          </button>
        </div>

        <nav className="public-nav" aria-label="공개 페이지 주요 메뉴">
          {navItems.map((item) => (
            <button
              key={item.key}
              className={activePage === item.key ? "active" : ""}
              onClick={() => move(item)}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="public-header-actions shared-header-right">
          {!loggedIn && <button className="public-action ghost" onClick={() => navigate("/login")}>로그인</button>}
          <button className="public-action primary" onClick={moveToAccount}>
            {loggedIn ? (role === "admin" ? "관리자 화면" : "내 관리 화면") : "무료로 시작하기"}
          </button>
        </div>
      </div>
    </header>
  );
}
