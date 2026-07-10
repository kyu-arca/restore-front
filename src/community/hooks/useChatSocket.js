import { useEffect, useRef, useState, useCallback } from "react";
import { Client } from "@stomp/stompjs";
import SockJS from "sockjs-client";
import { toChatMessageItem } from "../chat/chatApi";

const WS_URL = "http://localhost:8080/ws-chat"; // 배포 시 환경변수로 분리 권장

export function useChatSocket({ accessToken, activeRoomId, onMessage }) {
  const clientRef = useRef(null);
  const subscriptionRef = useRef(null);
  const [connected, setConnected] = useState(false);

  // 연결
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

  // 방 구독 전환
  useEffect(() => {
    if (!connected || !activeRoomId || !clientRef.current) return;

    subscriptionRef.current = clientRef.current.subscribe(
      `/topic/rooms/${activeRoomId}`,
      (message) => {
        const payload = JSON.parse(message.body);
        onMessage(toChatMessageItem(payload));
      },
    );

    return () => {
      subscriptionRef.current?.unsubscribe();
      subscriptionRef.current = null;
    };
  }, [connected, activeRoomId, onMessage]);

  const sendMessage = useCallback((roomId, content) => {
    if (!clientRef.current?.connected) return;
    clientRef.current.publish({
      destination: "/app/chat/send",
      body: JSON.stringify({ roomId, content }),
    });
  }, []);

  return { connected, sendMessage };
}
