import { useEffect, useMemo, useState } from "react";
import clsx from "clsx";
import notificationApi, { canUseNotificationApi } from "./notificationApi";

const NOTIFICATION_PAGE_SIZE = 10;

export default function NotificationListScreen({ ctx }) {
  const {
    page,
    Screen,
    markAllNotificationsRead,
    notifications,
    openNotification,
    unreadNotificationCount,
    activeBusiness,
    notificationApiEnabled,
  } = ctx;

  const [filterTab, setFilterTab] = useState("all");
  const [serverNotifications, setServerNotifications] = useState(null);
  const [nextNotificationCursorId, setNextNotificationCursorId] =
    useState(null);
  const [hasMoreNotifications, setHasMoreNotifications] = useState(false);
  const [notificationLoading, setNotificationLoading] = useState(false);
  const serverBacked =
    page === "notifications" &&
    notificationApiEnabled &&
    canUseNotificationApi();
  const notificationSource =
    serverBacked && serverNotifications ? serverNotifications : notifications;

  const filteredNotifications = useMemo(() => {
    if (filterTab === "unread")
      return notificationSource.filter((item) => !item.read);
    if (filterTab === "read")
      return notificationSource.filter((item) => item.read);
    return notificationSource;
  }, [filterTab, notificationSource]);

  const sourceUnreadCount = notificationSource.filter(
    (item) => !item.read,
  ).length;
  const readCount = notificationSource.length - sourceUnreadCount;
  const loadedNotificationCount = notificationSource.length;

  useEffect(() => {
    if (!serverBacked) return undefined;
    let ignore = false;
    notificationApi
      .listPage({ size: NOTIFICATION_PAGE_SIZE })
      .then((result) => {
        if (ignore) return;
        setServerNotifications(result.items);
        setNextNotificationCursorId(result.nextCursorId);
        setHasMoreNotifications(result.hasNext);
      })
      .catch(() => {
        if (ignore) return;
        setServerNotifications(null);
        setNextNotificationCursorId(null);
        setHasMoreNotifications(false);
      })
      .finally(() => {
        if (!ignore) setNotificationLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, [serverBacked]);

  if (page !== "notifications") return null;

  const markAllRead = () => {
    markAllNotificationsRead();
    setServerNotifications((items) =>
      items ? items.map((item) => ({ ...item, read: true })) : items,
    );
  };

  const handleOpenNotification = (item) => {
    openNotification(item);
    setServerNotifications((items) =>
      items
        ? items.map((notification) =>
            notification.id === item.id
              ? { ...notification, read: true }
              : notification,
          )
        : items,
    );
  };

  const loadMoreNotifications = () => {
    if (!serverBacked || !hasMoreNotifications || notificationLoading) return;

    setNotificationLoading(true);
    notificationApi
      .listPage({
        cursorId: nextNotificationCursorId,
        size: NOTIFICATION_PAGE_SIZE,
      })
      .then((result) => {
        setServerNotifications((items) => [
          ...(items || []),
          ...result.items.filter(
            (nextItem) =>
              !(items || []).some((item) => item.id === nextItem.id),
          ),
        ]);
        setNextNotificationCursorId(result.nextCursorId);
        setHasMoreNotifications(result.hasNext);
      })
      .catch(() => {
        setHasMoreNotifications(false);
      })
      .finally(() => setNotificationLoading(false));
  };

  return (
    <Screen
      title="알림 목록"
      subtitle="읽은 알림과 읽지 않은 알림을 모두 확인하고, 항목을 누르면 관련 화면으로 이동합니다."
      className="notification-list-page-screen"
    >
      <section className="grid three notification-summary-grid">
        <article className="card notification-summary-card">
          <span className="eyebrow">현재 사업장</span>
          <b>{activeBusiness?.name || "선택된 사업장"}</b>
          <small>사업장을 바꾸면 알림 목록도 함께 갱신됩니다.</small>
        </article>
        <article className="card notification-summary-card">
          <span className="eyebrow">읽지 않은 알림</span>
          <b>{unreadNotificationCount}건</b>
          <small>헤더 알림 아이콘에도 같은 개수가 표시됩니다.</small>
        </article>
        <article className="card notification-summary-card">
          <span className="eyebrow">전체 알림</span>
          <b>
            {serverBacked ? loadedNotificationCount : notifications.length}건
          </b>
          <small>
            읽음 {readCount}건 · 읽지 않음 {unreadNotificationCount}건
          </small>
        </article>
      </section>

      <section className="card notification-list-page-card">
        <div className="section-heading-row">
          <div>
            <h3>알림 내역</h3>
            <p className="muted">
              알림을 선택하면 읽음 처리되고 연결된 화면으로 이동합니다.
            </p>
          </div>
          {unreadNotificationCount > 0 && (
            <button className="ghost" type="button" onClick={markAllRead}>
              모두 읽음
            </button>
          )}
        </div>

        <div className="tab-row point-history-tabs notification-list-tabs">
          <button
            type="button"
            className={filterTab === "all" ? "active" : ""}
            onClick={() => setFilterTab("all")}
          >
            전체 (
            {serverBacked ? loadedNotificationCount : notifications.length})
          </button>
          <button
            type="button"
            className={filterTab === "unread" ? "active" : ""}
            onClick={() => setFilterTab("unread")}
          >
            읽지 않음 ({sourceUnreadCount})
          </button>
          <button
            type="button"
            className={filterTab === "read" ? "active" : ""}
            onClick={() => setFilterTab("read")}
          >
            읽음 ({readCount})
          </button>
        </div>

        <div className="notification-list notification-list-page">
          {notificationLoading && loadedNotificationCount === 0 ? (
            <div className="notification-empty-state">
              <b>알림을 불러오는 중입니다.</b>
              <small>잠시만 기다려 주세요.</small>
            </div>
          ) : filteredNotifications.length === 0 ? (
            <div className="notification-empty-state">
              <b>
                {filterTab === "unread"
                  ? "읽지 않은 알림이 없습니다."
                  : filterTab === "read"
                    ? "읽은 알림이 없습니다."
                    : "표시할 알림이 없습니다."}
              </b>
              <small>새 알림이 도착하면 이 목록에 표시됩니다.</small>
            </div>
          ) : (
            filteredNotifications.map((item) => (
              <button
                key={item.id}
                type="button"
                className={clsx(
                  "notification-list-item",
                  !item.read && "unread",
                )}
                onClick={() => handleOpenNotification(item)}
              >
                <span className="notification-dot" aria-hidden="true" />
                <span className="notification-list-item-body">
                  <span className="notification-list-item-top">
                    {item.category && (
                      <span className="notification-category-badge">
                        {item.category}
                      </span>
                    )}
                    {!item.read && (
                      <span className="notification-unread-label">새 알림</span>
                    )}
                  </span>
                  <b>{item.title}</b>
                  <small>{item.description}</small>
                  <time>{item.time}</time>
                </span>
              </button>
            ))
          )}
        </div>

        {serverBacked && (
          <div className="pagination-row point-history-pagination">
            <button
              className="ghost"
              disabled={!hasMoreNotifications || notificationLoading}
              onClick={loadMoreNotifications}
              type="button"
            >
              {notificationLoading
                ? "불러오는 중"
                : hasMoreNotifications
                  ? "더보기"
                  : "마지막 알림"}
            </button>
            <span>최근 {loadedNotificationCount}건 표시</span>
          </div>
        )}
      </section>
    </Screen>
  );
}
