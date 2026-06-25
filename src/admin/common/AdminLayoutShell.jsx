import { AppIcon } from "../../atoms";

export default function AdminLayoutShell({ children, goAdmin, logout, menuItems, modals = null, navigate, page }) {
  return (
    <div className="admin-app">
      <aside className="admin-sidebar">
        <button className="admin-brand" onClick={() => goAdmin("dashboard")}>
          <span className="admin-brand-main">RE:STORE</span>
          <span className="admin-brand-sub">ADMIN</span>
        </button>
        <nav className="admin-nav">
          {menuItems.map(([key, label, icon]) => (
            <button key={key} className={page === key ? "active" : ""} onClick={() => goAdmin(key)}>
              <AppIcon name={icon} className="admin-nav-icon" size={20} />
              {label}
            </button>
          ))}
        </nav>
        <div className="admin-sidebar-bottom">
          <div><b>관리자</b><small>admin</small></div>
          <button onClick={logout}>로그아웃</button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <div>
            <b>서비스 운영 관리자</b>
            <small>운영 데이터, 공개 콘텐츠와 사용자 활동을 관리합니다.</small>
          </div>
          <div className="admin-top-actions">
            <button className="admin-icon-button admin-bell-button" aria-label="관리자 알림" type="button">
              <AppIcon name="notifications" size={24} />
              <span className="header-alert-dot" aria-hidden="true" />
            </button>
            <button onClick={() => navigate("/support")}>고객센터 보기</button>
            <button onClick={() => navigate("/community")}>커뮤니티 보기</button>
          </div>
        </header>

        <div className="admin-content">{children}</div>
      </main>
      {modals}
    </div>
  );
}
