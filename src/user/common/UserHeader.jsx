import clsx from "clsx";
import { AppIcon } from "../../atoms";
import { writeStorage } from "../../common/storage";

const DEFAULT_PROFILE_IMAGE_URL =
  "https://lh3.googleusercontent.com/aida-public/AB6AXuB6LiBq7LMvZXlaM9Yp7xixb9RiEB0Z1eWV1sxmXVM1kh5Sn539iyxdWPvcRDetRk4WvHiN4V0jqqhBnshkCMgYsDz9iKvuAyfOANjx0hF6SOiDsmwyRH9daSMHdQS-kEpsfBVnb3CpbCkqkRx8T0nmAIxSjoYag-noYbT4w3VUHi5uiEU3lPoro8LtdGhHB-SZzBWJF58_96ak4fLzGFZpf-PZxIFColMXrVSqYbfCg4TJcg9yGvjGebaitFy14-Og8C7a7YHGgS-FW3A";

export default function UserHeader({
  account,
  business,
  businesses,
  businessSwitcherOpen,
  go,
  logoAriaLabel = "re:store 대시보드로 이동",
  logoLabel = "RE:STORE",
  logoSubLabel = "business",
  logout,
  markAllNotificationsRead = () => {},
  notificationOpen,
  notifications,
  notificationAllLabel = "알림 전체 보기",
  onLogoClick,
  onNotificationAllClick,
  onPrimaryAction,
  onSupportClick,
  openNotification,
  primaryActionLabel = "커뮤니티 가기",
  profileSubtitle,
  profileMenuOpen,
  selectedBusinessId,
  selectBusiness,
  setBusinessSwitcherOpen,
  setHelpPopupOpen,
  setNotificationOpen,
  setProfileMenuOpen,
  setSidebarOpen,
  sidebarOpen,
  businessMenuSubtitle = "현재 관리할 사업장을 선택하세요.",
  unreadNotificationCount,
}) {
  const unreadNotifications = notifications.filter((item) => !item.read);
  const handleLogoClick = onLogoClick || (() => go("dashboard"));
  const handlePrimaryAction =
    onPrimaryAction ||
    (() => {
      writeStorage("restore-community-tab", "all");
      window.location.href = "/community";
    });
  const handleNotificationAllClick =
    onNotificationAllClick ||
    (() => {
      setNotificationOpen(false);
      go("notifications");
    });
  const handleSupportClick =
    onSupportClick ||
    (() => {
      window.location.href = "/support";
    });

  return (
    <header className="topbar app-header">
      <div className="header-left-zone">
        <button
          className={clsx("header-menu-button", sidebarOpen && "active")}
          onClick={() => setSidebarOpen((prev) => !prev)}
          aria-label={sidebarOpen ? "사이드바 닫기" : "사이드바 열기"}
          type="button"
        >
          <span
            className="material-symbols-outlined unified-hamburger-icon"
            aria-hidden="true"
          >
            menu
          </span>
        </button>
        <button
          className="header-logo-button"
          onClick={handleLogoClick}
          aria-label={logoAriaLabel}
        >
          <span className="app-logo-lockup">
            <span className="header-logo-text app-logo-main">
              {logoLabel}
              <span className="app-logo-dot">·</span>
            </span>
            <span className="app-logo-sub">{logoSubLabel}</span>
          </span>
        </button>
        <div className="header-primary-actions">
          <button
            className="header-action-button"
            onClick={handlePrimaryAction}
          >
            {primaryActionLabel}
          </button>
        </div>
      </div>
      <div className="header-right-zone">
        <div className="header-notification-wrap">
          <button
            className="header-icon-button header-bell-button"
            onClick={() => {
              setNotificationOpen((prev) => !prev);
              setHelpPopupOpen(false);
              setBusinessSwitcherOpen(false);
              setProfileMenuOpen(false);
            }}
            aria-label={`읽지 않은 알림 ${unreadNotificationCount}건`}
            aria-expanded={notificationOpen}
          >
            <AppIcon name="notifications" size={24} />
            {unreadNotificationCount > 0 && (
              <span className="header-alert-dot" aria-hidden="true" />
            )}
          </button>
          {notificationOpen && (
            <section className="notification-popover header-notification-popover unified-notification-popover">
              <div className="notification-popover-head">
                <div>
                  <b>알림</b>
                  <small>읽지 않은 알림만 표시합니다.</small>
                </div>
                {unreadNotifications.length > 0 && (
                  <button onClick={markAllNotificationsRead}>모두 읽음</button>
                )}
              </div>
              <div className="notification-list unread-only-list">
                {unreadNotifications.length === 0 ? (
                  <div className="notification-empty-state">
                    <b>새 알림이 없습니다.</b>
                    <small>읽은 알림은 목록에서 숨겨집니다.</small>
                  </div>
                ) : (
                  unreadNotifications.map((item) => (
                    <button
                      key={item.id}
                      className="unread"
                      onClick={() => openNotification(item)}
                    >
                      <span className="notification-dot" />
                      <span>
                        {/* 🔽 알림 한눈에 보기 개선을 위한 카테고리 태그 영역 추가 */}
                        {item.category && (
                          <span className="notification-category-badge">
                            {item.category}
                          </span>
                        )}
                        <b>{item.title}</b>
                        <small>{item.description}</small>
                        <time>{item.time}</time>
                      </span>
                    </button>
                  ))
                )}
              </div>
              <div className="notification-popover-footer">
                <button onClick={handleNotificationAllClick}>
                  {notificationAllLabel}
                </button>
                <button
                  onClick={() => {
                    setNotificationOpen(false);
                    handleSupportClick();
                  }}
                >
                  고객센터 보기
                </button>
              </div>
            </section>
          )}
        </div>
        <div className="header-business-switcher header-business-summary-wrap">
          {businessSwitcherOpen && (
            <div className="business-switcher-menu header-business-menu">
              <div className="header-business-menu-title">
                <b>사업장 선택</b>
                <small>{businessMenuSubtitle}</small>
              </div>
              {businesses.map((item) => (
                <button
                  key={item.id}
                  className={clsx(
                    "header-business-option",
                    selectedBusinessId === item.id && "selected",
                  )}
                  onClick={() => selectBusiness(item.id)}
                >
                  <span>
                    <b>{item.name}</b>
                    <small>
                      {[item.category, item.address]
                        .filter(Boolean)
                        .join(" · ")}
                    </small>
                  </span>
                  {selectedBusinessId === item.id && <strong>현재</strong>}
                </button>
              ))}
              <button
                className="add-business-option"
                onClick={() => {
                  setBusinessSwitcherOpen(false);
                  go("business-register");
                }}
              >
                ＋ 사업장 추가
              </button>
            </div>
          )}
          <button
            className="header-business-summary"
            onClick={() => {
              setBusinessSwitcherOpen((prev) => !prev);
              setHelpPopupOpen(false);
              setNotificationOpen(false);
              setProfileMenuOpen(false);
            }}
            aria-expanded={businessSwitcherOpen}
          >
            <span className="header-business-text">
              <small>현재 사업장</small>
              <b>
                {businesses.find((item) => item.id === selectedBusinessId)
                  ?.name || business.name}
              </b>
            </span>
            <span
              className={clsx(
                "header-business-chevron material-symbols-outlined",
                businessSwitcherOpen && "open",
              )}
              aria-hidden="true"
            >
              unfold_more
            </span>
          </button>
        </div>
        <div className="header-profile-wrap">
          <button
            className="header-profile-button reference-avatar-button"
            onClick={() => {
              setProfileMenuOpen((prev) => !prev);
              setHelpPopupOpen(false);
              setNotificationOpen(false);
              setBusinessSwitcherOpen(false);
            }}
            aria-expanded={profileMenuOpen}
            aria-label="사장님 프로필 메뉴"
          >
            <img
              alt="User Avatar"
              className="reference-user-avatar"
              src={account.profileImageUrl || DEFAULT_PROFILE_IMAGE_URL}
            />
          </button>
          {profileMenuOpen && (
            <section className="header-profile-menu">
              <div className="profile-menu-head">
                <div>
                  <b>{account.nickname}</b>
                  <small>{profileSubtitle ?? account.email}</small>
                </div>
              </div>
              <button onClick={() => go("account-profile")}>
                <AppIcon name="manage_accounts" size={18} />
                마이페이지
              </button>
              <button onClick={handleSupportClick}>
                <AppIcon name="help" size={18} />
                고객센터
              </button>
              <button className="logout" onClick={logout}>
                <AppIcon name="settings" size={18} />
                로그아웃
              </button>
            </section>
          )}
        </div>
      </div>
    </header>
  );
}
