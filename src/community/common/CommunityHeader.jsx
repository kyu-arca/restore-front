import { useEffect, useState } from "react";
import { AppIcon } from "../../atoms";
import {
  getAdminPathForPage,
  getAppPathForPage,
} from "../../common/internalRoutes";
import notificationApi, {
  getNotificationDestination,
} from "../../user/notification/notificationApi";
import { fetchNotificationSummary } from "../../user/notification/notificationState";

export default function CommunityHeader({
  businesses = [],
  currentBusinessName,
  isAdmin = false,
  navigate,
  nickname,
  notificationApiEnabled = false,
  onLogout,
  profileImageUrl,
  selectBusiness,
  selectedBusinessId,
  setSidebarOpen,
  sidebarOpen,
}) {
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [businessOpen, setBusinessOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadNotificationCount, setUnreadNotificationCount] = useState(0);
  const visibleNotifications = notificationApiEnabled ? notifications : [];
  const visibleUnreadCount = notificationApiEnabled
    ? unreadNotificationCount
    : 0;
  const unreadNotifications = visibleNotifications.filter((item) => !item.read);

  useEffect(() => {
    if (!notificationApiEnabled) return undefined;

    let cancelled = false;
    fetchNotificationSummary(notificationApi)
      .then((summary) => {
        if (cancelled) return;
        setNotifications(summary.notifications);
        setUnreadNotificationCount(summary.unreadCount);
      })
      .catch((error) => {
        console.warn("[re:store] failed to load community notifications", error);
        if (cancelled) return;
        setNotifications([]);
        setUnreadNotificationCount(0);
      });

    return () => {
      cancelled = true;
    };
  }, [notificationApiEnabled]);

  const closeHeaderMenus = () => {
    setNotificationOpen(false);
    setBusinessOpen(false);
    setProfileOpen(false);
  };

  const openAppPage = (page) => {
    navigate(getAppPathForPage(page));
  };
  const openNotificationList = () => {
    navigate("/app/notifications");
  };

  const markAllNotificationsRead = () => {
    setNotifications((items) =>
      items.map((item) => ({ ...item, read: true })),
    );
    setUnreadNotificationCount(0);
    if (notificationApiEnabled) {
      void notificationApi.markAllRead().catch((error) => {
        console.warn(
          "[re:store] failed to mark community notifications as read",
          error,
        );
      });
    }
  };

  const openNotification = (item) => {
    setNotifications((items) =>
      items.map((notification) =>
        notification.id === item.id
          ? { ...notification, read: true }
          : notification,
      ),
    );
    if (!item.read) {
      setUnreadNotificationCount((count) => Math.max(0, count - 1));
    }
    if (notificationApiEnabled && item.id) {
      void notificationApi.markRead(item.id).catch((error) => {
        console.warn(
          "[re:store] failed to mark community notification as read",
          error,
        );
      });
    }

    const destination = getNotificationDestination(item);
    if (destination.type === "path") {
      navigate(destination.path);
      return;
    }
    openAppPage(destination.page);
  };

  return (
    <header className="community-header community-owner-header-v86 community-owner-header-v88">
      <div className="community-owner-header-inner-v86">
        <div className="header-left-zone community-header-left-v86">
          <div className="community-menu-wrap-v88">
            <button
              className={`header-menu-button community-header-menu-v86 community-header-menu-v88 ${sidebarOpen ? "active" : ""}`}
              onClick={() => {
                setSidebarOpen?.((prev) => !prev);
                closeHeaderMenus();
              }}
              aria-label={sidebarOpen ? "커뮤니티 메뉴 닫기" : "커뮤니티 메뉴 열기"}
              aria-expanded={sidebarOpen}
              type="button"
            >
              <span className="material-symbols-outlined unified-hamburger-icon" aria-hidden="true">menu</span>
            </button>
          </div>
          <button
            className="header-logo-button community-header-logo-v86 community-header-logo-v87 community-header-logo-v88"
            onClick={() => navigate("/community/free")}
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
            <button
              className="header-action-button"
              onClick={() =>
                navigate(
                  isAdmin
                    ? getAdminPathForPage("dashboard")
                    : getAppPathForPage("dashboard"),
                )
              }
              type="button"
            >
              내 관리 화면
            </button>
          </div>
        </div>
        <div className="header-right-zone community-header-right-v86">
          <div className="header-notification-wrap">
            <button
              className="header-icon-button header-bell-button"
              onClick={() => {
                setNotificationOpen((prev) => !prev);
                setBusinessOpen(false);
                setProfileOpen(false);
              }}
              aria-label={`읽지 않은 알림 ${visibleUnreadCount}건`}
              aria-expanded={notificationOpen}
              type="button"
            >
              <AppIcon name="notifications" size={24} />
              {visibleUnreadCount > 0 && <span className="header-alert-dot" aria-hidden="true" />}
            </button>
            {notificationOpen && (
              <section className="notification-popover header-notification-popover unified-notification-popover">
                <div className="notification-popover-head">
                  <div><b>알림</b><small>읽지 않은 알림만 표시합니다.</small></div>
                  {visibleUnreadCount > 0 && <button onClick={markAllNotificationsRead}>모두 읽음</button>}
                </div>
                <div className="notification-list unread-only-list">
                  {unreadNotifications.length === 0 ? (
                    <div className="notification-empty-state"><b>{visibleUnreadCount > 0 ? "확인하지 않은 알림이 더 있습니다." : "새 알림이 없습니다."}</b><small>{visibleUnreadCount > 0 ? "알림 전체 보기에서 나머지 알림을 확인해 주세요." : "읽은 알림은 목록에서 숨겨집니다."}</small></div>
                  ) : unreadNotifications.map((item) => (
                    <button
                      key={item.id}
                      className="unread"
                      onClick={() => openNotification(item)}
                    >
                      <span className="notification-dot" />
                      <span>
                        {item.category && <span className="notification-category-badge">{item.category}</span>}
                        <b>{item.title}</b>
                        <small>{item.description}</small>
                        <time>{item.time}</time>
                      </span>
                    </button>
                  ))}
                </div>
                <div className="notification-popover-footer">
                  <button onClick={openNotificationList}>알림 전체 보기</button>
                  <button onClick={() => navigate("/support")}>고객센터 보기</button>
                </div>
              </section>
            )}
          </div>
          <div className="header-business-switcher header-business-summary-wrap">
            {businessOpen && (
              <div className="business-switcher-menu header-business-menu">
                <div className="header-business-menu-title">
                  <b>사업장 선택</b>
                  <small>커뮤니티에서 사용할 사업장을 선택하세요.</small>
                </div>
                {businesses.map((item) => (
                  <button
                    key={item.id}
                    className={`header-business-option ${selectedBusinessId === item.id ? "selected" : ""}`}
                    onClick={() => {
                      selectBusiness?.(item.id);
                      setBusinessOpen(false);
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
                setBusinessOpen((prev) => !prev);
                setNotificationOpen(false);
                setProfileOpen(false);
              }}
              type="button"
              aria-label="현재 사업장 정보"
              aria-expanded={businessOpen}
            >
              <span className="header-business-text">
                <small>현재 사업장</small>
                <b>{currentBusinessName}</b>
              </span>
              <span className={`header-business-chevron material-symbols-outlined ${businessOpen ? "open" : ""}`} aria-hidden="true">unfold_more</span>
            </button>
          </div>
          <div className="header-profile-wrap">
            <button
              className="header-profile-button reference-avatar-button"
              onClick={() => {
                setProfileOpen((prev) => !prev);
                setNotificationOpen(false);
                setBusinessOpen(false);
              }}
              aria-expanded={profileOpen}
              aria-label={`${nickname} 프로필`}
              type="button"
            >
              <img
                alt="User Avatar"
                className="reference-user-avatar"
                src={profileImageUrl || "https://lh3.googleusercontent.com/aida-public/AB6AXuB6LiBq7LMvZXlaM9Yp7xixb9RiEB0Z1eWV1sxmXVM1kh5Sn539iyxdWPvcRDetRk4WvHiN4V0jqqhBnshkCMgYsDz9iKvuAyfOANjx0hF6SOiDsmwyRH9daSMHdQS-kEpsfBVnb3CpbCkqkRx8T0nmAIxSjoYag-noYbT4w3VUHi5uiEU3lPoro8LtdGhHB-SZzBWJF58_96ak4fLzGFZpf-PZxIFColMXrVSqYbfCg4TJcg9yGvjGebaitFy14-Og8C7a7YHGgS-FW3A"}
              />
            </button>
            {profileOpen && (
              <section className="header-profile-menu">
                <div className="profile-menu-head">
                  <div><b>{nickname}</b><small>커뮤니티 계정</small></div>
                </div>
                <button onClick={() => openAppPage("account-profile")}><AppIcon name="manage_accounts" size={18} />마이페이지</button>
                <button onClick={() => navigate("/support")}><AppIcon name="help" size={18} />고객센터</button>
                <button className="logout" onClick={onLogout}><AppIcon name="settings" size={18} />로그아웃</button>
              </section>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
