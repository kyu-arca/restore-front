export function countUnreadNotifications(notifications = []) {
  return notifications.filter((item) => !item.read).length;
}

export async function fetchNotificationSummary(notificationApi) {
  const [page, unreadCount] = await Promise.all([
    notificationApi.listPage({ size: 10 }),
    notificationApi.unreadCount(),
  ]);

  return {
    notifications: Array.isArray(page?.items) ? page.items : [],
    unreadCount: Number(unreadCount || 0),
  };
}

export function getUnreadCountAfterMarkRead(currentCount, notification) {
  if (!notification || notification.read) return currentCount;
  return Math.max(0, Number(currentCount || 0) - 1);
}

export function markAllNotificationsReadLocally(notifications = []) {
  return notifications.map((item) => ({ ...item, read: true }));
}
