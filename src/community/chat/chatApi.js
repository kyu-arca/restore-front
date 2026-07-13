import apiClient from "../../common/apiClient";
import { formatRelativeDate } from "../common/dateFormat";

// ── 채팅방 ──
export const createTradeChatRoom = (tradePostId, businessId) =>
  apiClient.post(
    "/chat-rooms/trade",
    { tradePostId },
    { params: { businessId } },
  );

export const createCollaborationChatRoom = (applicationId) =>
  apiClient.post("/chat-rooms/collaboration", { applicationId });

export const getMyChatRooms = (page = 0, size = 20) =>
  apiClient.get("/chat-rooms", { params: { page, size } });

export const getChatRoomDetail = (roomId) =>
  apiClient.get(`/chat-rooms/${roomId}`);

export const getChatMessages = (roomId, page = 0, size = 30) =>
  apiClient.get(`/chat-rooms/${roomId}/messages`, { params: { page, size } });

export const closeChatRoom = (roomId) =>
  apiClient.post(`/chat-rooms/${roomId}/close`);

// ── 매퍼 ──
const ROOM_TYPE_LABEL = {
  TRADE: "재고거래",
  COLLAB: "협업",
};

export function toChatRoomItem(res) {
  return {
    id: res.roomId,
    kind: ROOM_TYPE_LABEL[res.roomType] ?? res.roomType,
    partner: res.otherUserBusinessName,
    title: res.postTitle,
    lastMessage: res.lastMessage,
    updatedAt: res.lastMessageAt ? formatRelativeDate(res.lastMessageAt) : "",
    hasUnread: res.hasUnread ?? false,
    status: res.roomStatus,
  };
}

export function toChatRoomDetailItem(res) {
  return {
    id: res.roomId,
    kind: ROOM_TYPE_LABEL[res.roomType] ?? res.roomType,
    title: res.postTitle,
    subtitle: res.roomSubtitle,
    status: res.roomStatus,
  };
}

export function toChatMessageItem(res) {
  return {
    id: res.messageId,
    roomId: res.roomId,
    senderId: res.senderId,
    sender: res.senderId == null ? "system" : res.senderNickname,
    text: res.messageContent,
    isRead: res.isRead,
    createdAt: formatRelativeDate(res.createdAt),
  };
}
