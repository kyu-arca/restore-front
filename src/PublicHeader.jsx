import { useLocation, useNavigate } from "react-router";
import "./PublicHeader.css";

const PUBLIC_NAV_ITEMS = [
  { key: "features", label: "주요 기능", path: "/#features" },
  { key: "notices", label: "공지사항", path: "/notices" },
  { key: "support", label: "고객센터", path: "/support" },
];

const OWNER_NAV_ITEMS = [
  { key: "features", label: "주요 기능", path: "/#features" },
  { key: "notices", label: "공지사항", path: "/notices" },
  { key: "benefits", label: "정부 지원 혜택", path: "/benefits" },
  { key: "support", label: "고객센터", path: "/support" },
];

export default function PublicHeader({ activePage = "" }) {
  const navigate = useNavigate();
  const location = useLocation();
  const loggedIn = localStorage.getItem("restore-demo-login") === "true";
  const role = localStorage.getItem("restore-demo-role");
  const navItems = loggedIn && role === "owner" ? OWNER_NAV_ITEMS : PUBLIC_NAV_ITEMS;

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
