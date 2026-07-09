import apiClient, { isApiConnected } from "../../common/apiClient.js";

const BASE_PATH = "/notifications";

const TARGET_META = {
  ACCOUNT: { category: "계정", page: "account-profile" },
  BUSINESS: { category: "사업장", page: "business-list" },
  INQUIRY: { category: "문의", path: "/support" },
  WALLET: { category: "포인트", page: "points" },
  TODO: { category: "할 일", page: "plan-detail" },
  POST: { category: "게시글", page: "my-posts" },
  COMMENT: { category: "댓글", page: "my-posts" },
  COLLABORATION: { category: "협업", page: "my-posts" },
};

export function canUseNotificationApi() {
  return isApiConnected();
}

function formatNotificationTime(createdAt) {
  if (!createdAt) return "";

  const createdDate = new Date(createdAt);
  if (Number.isNaN(createdDate.getTime())) return "";

  const diffMs = Date.now() - createdDate.getTime();
  const diffMinutes = Math.max(0, Math.floor(diffMs / 60000));
  if (diffMinutes < 1) return "방금 전";
  if (diffMinutes < 60) return `${diffMinutes}분 전`;

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}시간 전`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}일 전`;

  return createdDate.toLocaleDateString("ko-KR", {
    month: "2-digit",
    day: "2-digit",
  });
}

export function toNotificationViewModel(response) {
  const targetMeta = TARGET_META[response?.targetType] || {
    category: "알림",
    page: "notifications",
  };

  return {
    id: response.id,
    category: targetMeta.category,
    title: response.title || "알림",
    description: response.content || "",
    time: formatNotificationTime(response.createdAt),
    page: targetMeta.page,
    path: targetMeta.path,
    read: Boolean(response.isRead ?? response.read),
    targetType: response.targetType,
    targetId: response.targetId,
    createdAt: response.createdAt,
  };
}

export function getNotificationDestination(notification) {
  if (notification?.path) {
    return { type: "path", path: notification.path };
  }
  return { type: "app", page: notification?.page || "notifications" };
}

function toCursorParams(params = {}) {
  const next = {};
  Object.entries(params).forEach(([key, value]) => {
    if (
      value === "" ||
      value === null ||
      value === undefined ||
      value === "all"
    ) {
      return;
    }
    next[key] = value;
  });
  return next;
}

function normalizeCursorResponse(response) {
  const rawItems = Array.isArray(response)
    ? response
    : Array.isArray(response?.items)
      ? response.items
      : [];

  return {
    items: rawItems.map(toNotificationViewModel),
    nextCursorId: response?.nextCursorId ?? null,
    hasNext: Boolean(response?.hasNext),
  };
}

export const notificationApi = {
  listPage: async (params = {}) => {
    const response = await apiClient.get(BASE_PATH, {
      params: toCursorParams(params),
    });
    return normalizeCursorResponse(response);
  },
  list: async (params = {}) => {
    const page = await notificationApi.listPage(params);
    return page.items;
  },
  unreadCount: async () => {
    const response = await apiClient.get(`${BASE_PATH}/unread-count`);
    return Number(response?.count || 0);
  },
  markRead: (notificationId) =>
    apiClient.patch(`${BASE_PATH}/${notificationId}/read`),
  markAllRead: () => apiClient.patch(`${BASE_PATH}/read-all`),
};

export default notificationApi;
