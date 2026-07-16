import { useEffect, useRef, useState, useCallback } from "react";
import { Client } from "@stomp/stompjs";
import SockJS from "sockjs-client";
import { toChatMessageItem } from "../chat/chatApi";
import { getApiUrl } from "@/common/apiClient";

const WS_URL = getApiUrl("/ws-chat");

export function useChatSocket({
  accessToken,
  activeRoomId,
  onMessage,
  onRead,
}) {
  const clientRef = useRef(null);
  const messageSubRef = useRef(null);
  const readSubRef = useRef(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (!accessToken) return;

    const client = new Client({
      webSocketFactory: () => new SockJS(WS_URL),
      connectHeaders: {
        Authorization: `Bearer ${accessToken}`,
      },
      reconnectDelay: 3000,
      onConnect: () => setConnected(true),
      onDisconnect: () => setConnected(false),
      onStompError: (frame) => console.error("STOMP 에러", frame),
    });

    client.activate();
    clientRef.current = client;

    return () => {
      client.deactivate();
      clientRef.current = null;
      setConnected(false);
    };
  }, [accessToken]);

  useEffect(() => {
    if (!connected || !activeRoomId || !clientRef.current) return;

    messageSubRef.current = clientRef.current.subscribe(
      `/topic/rooms/${activeRoomId}`,
      (message) => {
        const payload = JSON.parse(message.body);
        onMessage(toChatMessageItem(payload));
      },
    );

    readSubRef.current = clientRef.current.subscribe(
      `/topic/rooms/${activeRoomId}/read`,
      (message) => {
        const payload = JSON.parse(message.body);
        onRead?.(payload); // { roomId, messageIds }
      },
    );

    return () => {
      messageSubRef.current?.unsubscribe();
      readSubRef.current?.unsubscribe();
      messageSubRef.current = null;
      readSubRef.current = null;
    };
  }, [connected, activeRoomId, onMessage, onRead]);

  const sendMessage = useCallback((roomId, content) => {
    if (!clientRef.current?.connected) return;
    clientRef.current.publish({
      destination: "/app/chat/send",
      body: JSON.stringify({ roomId, content }),
    });
  }, []);

  return { connected, sendMessage };
}
