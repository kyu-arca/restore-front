import { useLocation, useNavigate } from "react-router";
import "./PublicHeader.css";

const NAV_ITEMS = [
  { key: "features", label: "주요 기능", path: "/#features" },
  { key: "guide", label: "이용 방법", path: "/guide" },
  { key: "notices", label: "공지사항", path: "/notices" },
  { key: "support", label: "고객센터·문의", path: "/support" },
];

export default function PublicHeader({ activePage = "" }) {
  const navigate = useNavigate();
  const location = useLocation();
  const loggedIn = localStorage.getItem("restore-demo-login") === "true";
  const role = localStorage.getItem("restore-demo-role");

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
    <header className="public-header">
      <button className="public-logo" onClick={() => navigate("/")}>re:store</button>

      <nav className="public-nav" aria-label="공개 페이지 주요 메뉴">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.key}
            className={activePage === item.key ? "active" : ""}
            onClick={() => move(item)}
          >
            {item.label}
          </button>
        ))}
      </nav>

      <div className="public-header-actions">
        {!loggedIn && <button className="public-action ghost" onClick={() => navigate("/login")}>로그인</button>}
        <button className="public-action primary" onClick={moveToAccount}>
          {loggedIn ? (role === "admin" ? "관리자 화면" : "내 관리 화면") : "무료로 시작하기"}
        </button>
      </div>
    </header>
  );
}
