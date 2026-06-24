import { useState } from "react";
import { AppIcon } from "../../atoms";
import { tabItems } from "../communityMockData";

export default function CommunityHeader({
  account,
  businesses = [],
  currentBusinessName,
  navigate,
  nickname,
  activeTab,
  notifications = [],
  onLogout,
  onOpenAppPage,
  onSelectBusiness,
  onTabChange,
  selectedBusinessId,
  setNotifications,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [businessSwitcherOpen, setBusinessSwitcherOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const unreadNotifications = notifications.filter((item) => !item.read);

  const closeMenus = () => {
    setMenuOpen(false);
    setNotificationOpen(false);
    setBusinessSwitcherOpen(false);
    setProfileMenuOpen(false);
  };

  const openCommunityTab = (tab) => {
    onTabChange?.(tab);
    setMenuOpen(false);
  };

  const openNotification = (notification) => {
    setNotifications?.((prev) => prev.map((item) => item.id === notification.id ? { ...item, read: true } : item));
    closeMenus();
    onOpenAppPage?.(notification.page);
  };

  const openAppPage = (page) => {
    closeMenus();
    onOpenAppPage?.(page);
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
            <button
              className="header-icon-button header-bell-button"
              onClick={() => {
                setNotificationOpen((prev) => !prev);
                setBusinessSwitcherOpen(false);
                setProfileMenuOpen(false);
                setMenuOpen(false);
              }}
              aria-label={`읽지 않은 알림 ${unreadNotifications.length}건`}
              aria-expanded={notificationOpen}
              type="button"
            >
              <AppIcon name="notifications" size={24} />
              {unreadNotifications.length > 0 && <span className="header-alert-dot" aria-hidden="true" />}
            </button>
            {notificationOpen && (
              <section className="notification-popover header-notification-popover unified-notification-popover">
                <div className="notification-popover-head">
                  <div><b>알림</b><small>읽지 않은 알림만 표시합니다.</small></div>
                  {unreadNotifications.length > 0 && (
                    <button onClick={() => setNotifications?.((prev) => prev.map((item) => ({ ...item, read: true })))}>모두 읽음</button>
                  )}
                </div>
                <div className="notification-list unread-only-list">
                  {unreadNotifications.length === 0 ? (
                    <div className="notification-empty-state">
                      <b>새 알림이 없습니다.</b>
                      <small>읽은 알림은 목록에서 숨겨집니다.</small>
                    </div>
                  ) : unreadNotifications.map((item) => (
                    <button key={item.id} className="unread" onClick={() => openNotification(item)}>
                      <span className="notification-dot" />
                      <span><b>{item.title}</b><small>{item.description}</small><time>{item.time}</time></span>
                    </button>
                  ))}
                </div>
                <div className="notification-popover-footer">
                  <button onClick={() => { closeMenus(); navigate("/notices"); }}>공지사항 전체 보기</button>
                  <button onClick={() => { closeMenus(); navigate("/support"); }}>고객센터 보기</button>
                </div>
              </section>
            )}
          </div>
          <div className="header-business-switcher header-business-summary-wrap">
            {businessSwitcherOpen && (
              <div className="business-switcher-menu header-business-menu">
                <div className="header-business-menu-title">
                  <b>사업장 선택</b>
                  <small>커뮤니티에서 사용할 사업장을 선택하세요.</small>
                </div>
                {businesses.map((item) => (
                  <button
                    key={item.id}
                    className={`header-business-option ${selectedBusinessId === item.id ? "selected" : ""}`.trim()}
                    onClick={() => {
                      onSelectBusiness?.(item.id);
                      setBusinessSwitcherOpen(false);
                    }}
                  >
                    <span><b>{item.name}</b><small>{item.category} · {item.address}</small></span>
                    {selectedBusinessId === item.id && <strong>현재</strong>}
                  </button>
                ))}
                <button className="add-business-option" onClick={() => openAppPage("business-register")}>＋ 사업장 추가</button>
              </div>
            )}
            <button
              className="header-business-summary"
              onClick={() => {
                setBusinessSwitcherOpen((prev) => !prev);
                setNotificationOpen(false);
                setProfileMenuOpen(false);
                setMenuOpen(false);
              }}
              aria-expanded={businessSwitcherOpen}
              type="button"
              aria-label="현재 사업장 정보"
            >
              <span className="header-business-text">
                <small>현재 사업장</small>
                <b>{currentBusinessName}</b>
              </span>
              <AppIcon name="expand_more" size={18} className={`header-business-chevron ${businessSwitcherOpen ? "open" : ""}`.trim()} />
            </button>
          </div>
          <div className="header-profile-wrap">
            <button
              className="header-profile-button reference-avatar-button"
              onClick={() => {
                setProfileMenuOpen((prev) => !prev);
                setNotificationOpen(false);
                setBusinessSwitcherOpen(false);
                setMenuOpen(false);
              }}
              aria-expanded={profileMenuOpen}
              aria-label={`${nickname} 프로필`}
              type="button"
            >
              <img
                alt="User Avatar"
                className="reference-user-avatar"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuB6LiBq7LMvZXlaM9Yp7xixb9RiEB0Z1eWV1sxmXVM1kh5Sn539iyxdWPvcRDetRk4WvHiN4V0jqqhBnshkCMgYsDz9iKvuAyfOANjx0hF6SOiDsmwyRH9daSMHdQS-kEpsfBVnb3CpbCkqkRx8T0nmAIxSjoYag-noYbT4w3VUHi5uiEU3lPoro8LtdGhHB-SZzBWJF58_96ak4fLzGFZpf-PZxIFColMXrVSqYbfCg4TJcg9yGvjGebaitFy14-Og8C7a7YHGgS-FW3A"
              />
            </button>
            {profileMenuOpen && (
              <section className="header-profile-menu community-profile-menu">
                <div className="profile-menu-head">
                  <div><b>{nickname}</b><small>{account?.email}</small></div>
                </div>
                <button onClick={() => openAppPage("account-profile")}><AppIcon name="manage_accounts" size={18} />마이페이지</button>
                <button onClick={() => { closeMenus(); navigate("/support"); }}><AppIcon name="help" size={18} />고객센터</button>
                <button className="logout" onClick={onLogout}><AppIcon name="settings" size={18} />로그아웃</button>
              </section>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
