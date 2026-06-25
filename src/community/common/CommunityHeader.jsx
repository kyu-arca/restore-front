import { useState } from "react";
import { AppIcon } from "../../atoms";
import { tabItems } from "../communityMockData";

export default function CommunityHeader({ nickname, currentBusinessName, navigate, activeTab, onTabChange }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const openCommunityTab = (tab) => {
    onTabChange?.(tab);
    setMenuOpen(false);
  };

  return (
    <header className="community-header community-owner-header-v86 community-owner-header-v88">
      <div className="community-owner-header-inner-v86">
        <div className="header-left-zone community-header-left-v86">
          <div className="community-menu-wrap-v88">
            <button
              className="header-menu-button community-header-menu-v86 community-header-menu-v88"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="커뮤니티 게시판 메뉴 열기"
              aria-expanded={menuOpen}
              type="button"
            >
              <span className="material-symbols-outlined unified-hamburger-icon" aria-hidden="true">menu</span>
            </button>
            {menuOpen && (
              <div className="community-header-dropdown-v88" role="menu" aria-label="커뮤니티 게시판 바로가기">
                <div className="community-header-dropdown-title-v88">게시판 바로가기</div>
                {tabItems.map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    role="menuitem"
                    className={activeTab === key ? "active" : ""}
                    onClick={() => openCommunityTab(key)}
                  >
                    <span>{label}</span>
                    {activeTab === key && <b>현재</b>}
                  </button>
                ))}
              </div>
            )}
          </div>
          <button
            className="header-logo-button community-header-logo-v86 community-header-logo-v87 community-header-logo-v88"
            onClick={() => navigate("/community")}
            aria-label="re:store 커뮤니티로 이동"
            type="button"
          >
            <span className="community-logo-lockup-v87 community-logo-lockup-v88">
              <span className="header-logo-text community-logo-main-v87 community-logo-main-v88">
                RE:STORE<span className="community-logo-dot-v87 community-logo-dot-v88">·</span>
              </span>
              <span className="community-logo-sub-v87 community-logo-sub-v88">community</span>
            </span>
          </button>
          <div className="header-primary-actions community-header-actions-v86">
            <button className="header-action-button" onClick={() => navigate("/app")} type="button">내 관리 화면</button>
          </div>
        </div>
        <div className="header-right-zone community-header-right-v86">
          <div className="header-notification-wrap">
            <button className="header-icon-button header-bell-button" aria-label="커뮤니티 알림" type="button">
              <AppIcon name="notifications" size={24} />
              <span className="header-alert-dot" aria-hidden="true" />
            </button>
          </div>
          <div className="header-business-switcher header-business-summary-wrap">
            <button className="header-business-summary" type="button" aria-label="현재 사업장 정보">
              <span className="header-business-text">
                <small>현재 사업장</small>
                <b>{currentBusinessName}</b>
              </span>
              <span className="header-business-chevron material-symbols-outlined" aria-hidden="true">unfold_more</span>
            </button>
          </div>
          <div className="header-profile-wrap">
            <button className="header-profile-button reference-avatar-button" aria-label={`${nickname} 프로필`} type="button">
              <img
                alt="User Avatar"
                className="reference-user-avatar"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuB6LiBq7LMvZXlaM9Yp7xixb9RiEB0Z1eWV1sxmXVM1kh5Sn539iyxdWPvcRDetRk4WvHiN4V0jqqhBnshkCMgYsDz9iKvuAyfOANjx0hF6SOiDsmwyRH9daSMHdQS-kEpsfBVnb3CpbCkqkRx8T0nmAIxSjoYag-noYbT4w3VUHi5uiEU3lPoro8LtdGhHB-SZzBWJF58_96ak4fLzGFZpf-PZxIFColMXrVSqYbfCg4TJcg9yGvjGebaitFy14-Og8C7a7YHGgS-FW3A"
              />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
