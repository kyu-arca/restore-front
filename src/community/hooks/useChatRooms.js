import { useEffect, useState, useCallback } from "react";
import { getMyChatRooms, getChatMessages, toChatRoomItem, toChatMessageItem } from "../chat/chatApi";

export function useChatRooms() {
  const [rooms, setRooms] = useState([]);
  const [selectedRoomId, setSelectedRoomId] = useState(null);
  const [messagesState, setMessagesState] = useState({ roomId: null, data: [] });

  const refetchRooms = useCallback(() => {
    getMyChatRooms()
      .then((res) => setRooms(res.content.map(toChatRoomItem)))
      .catch((error) => console.error("채팅방 목록 조회 실패", error));
  }, []);

  useEffect(() => {
    refetchRooms();
  }, [refetchRooms]);

  useEffect(() => {
    if (!selectedRoomId) return; // setState 없이 그냥 종료
    let cancelled = false;
    getChatMessages(selectedRoomId)
      .then((res) => {
        if (cancelled) return;
        // 서버는 최신순(desc)으로 내려주니 화면 표시용으로 오래된 순 정렬
        setMessagesState({ roomId: selectedRoomId, data: res.content.map(toChatMessageItem).reverse() });
      })
      .catch((error) => console.error("메시지 조회 실패", error));
    return () => { cancelled = true; };
  }, [selectedRoomId]);

  // 현재 선택된 방과 로드된 메시지의 roomId가 일치할 때만 실제 데이터로 취급
  const messages = messagesState.roomId === selectedRoomId ? messagesState.data : [];

  const appendMessage = useCallback((message) => {
    setMessagesState((prev) => {
      if (prev.roomId !== message.roomId) return prev; // 다른 방 메시지는 무시
      if (prev.data.some((m) => m.id === message.id)) return prev; // 중복 방지
      return { ...prev, data: [...prev.data, message] };
    });
    setRooms((prev) =>
      prev.map((r) =>
        r.id === message.roomId
          ? { ...r, lastMessage: message.text, updatedAt: message.createdAt }
          : r,
      ),
    );
  }, []);

  return { rooms, selectedRoomId, setSelectedRoomId, messages, appendMessage, refetchRooms };
}
