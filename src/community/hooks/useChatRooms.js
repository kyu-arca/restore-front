import { useEffect, useState, useCallback } from "react";
import {
  getMyChatRooms,
  getChatMessages,
  getChatRoomDetail,
  closeChatRoom,
  toChatRoomItem,
  toChatMessageItem,
} from "../chat/chatApi";

export function useChatRooms() {
  const [rooms, setRooms] = useState([]);
  const [selectedRoomId, setSelectedRoomIdRaw] = useState(null);
  const [messagesState, setMessagesState] = useState({
    roomId: null,
    data: [],
  });

  const refetchRooms = useCallback(() => {
    getMyChatRooms()
      .then((res) => setRooms(res.content.map(toChatRoomItem)))
      .catch((error) => console.error("채팅방 목록 조회 실패", error));
  }, []);

  useEffect(() => {
    refetchRooms();
  }, [refetchRooms]);

  useEffect(() => {
    if (!selectedRoomId) return;
    let cancelled = false;

    // 메시지 조회
    getChatMessages(selectedRoomId)
      .then((res) => {
        if (cancelled) return;
        setMessagesState({
          roomId: selectedRoomId,
          data: res.content.map(toChatMessageItem).reverse(),
        });
      })
      .catch((error) => console.error("메시지 조회 실패", error));

    // 방 상세 조회 — 서버에서 읽음 처리(markAsRead) + 실시간 이벤트 브로드캐스트를 트리거함
    getChatRoomDetail(selectedRoomId).catch((error) =>
      console.error("채팅방 상세 조회 실패", error),
    );

    return () => {
      cancelled = true;
    };
  }, [selectedRoomId]);

  const messages =
    messagesState.roomId === selectedRoomId ? messagesState.data : [];

  const setSelectedRoomId = useCallback((roomId) => {
    setSelectedRoomIdRaw(roomId);
    if (roomId == null) return;
    setRooms((prev) =>
      prev.map((r) => (r.id === roomId ? { ...r, hasUnread: false } : r)),
    );
  }, []);

  const appendMessage = useCallback(
    (message) => {
      setMessagesState((prev) => {
        if (prev.roomId !== message.roomId) return prev;
        if (prev.data.some((m) => m.id === message.id)) return prev;
        return { ...prev, data: [...prev.data, message] };
      });
      setRooms((prev) =>
        prev.map((r) =>
          r.id === message.roomId
            ? {
                ...r,
                lastMessage: message.text,
                updatedAt: message.createdAt,
                hasUnread: r.id === selectedRoomId ? r.hasUnread : true,
              }
            : r,
        ),
      );
    },
    [selectedRoomId],
  );

  const markMessagesRead = useCallback((event) => {
    setMessagesState((prev) => {
      if (prev.roomId !== event.roomId) return prev;
      return {
        ...prev,
        data: prev.data.map((m) =>
          event.messageIds.includes(m.id) ? { ...m, isRead: true } : m,
        ),
      };
    });
  }, []);

  const closeRoom = useCallback(async (roomId) => {
    await closeChatRoom(roomId);
    setRooms((prev) =>
      prev.map((r) => (r.id === roomId ? { ...r, status: "CLOSED" } : r)),
    );
  }, []);

  return {
    rooms,
    selectedRoomId,
    setSelectedRoomId,
    messages,
    appendMessage,
    refetchRooms,
    closeRoom,
    markMessagesRead,
  };
}
