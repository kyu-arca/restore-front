import { useEffect, useState } from "react";
import { useChatRooms } from "../hooks/useChatRooms";
import { useChatSocket } from "../hooks/useChatSocket";

export default function FloatingChat({ accessToken, nickname, openRoomId }) {
  const [open, setOpen] = useState(false);
  const [chatFilter, setChatFilter] = useState("전체");
  const [draft, setDraft] = useState("");

  const {
    rooms,
    selectedRoomId,
    setSelectedRoomId,
    messages,
    appendMessage,
    refetchRooms,
    closeRoom,
    markMessagesRead,
  } = useChatRooms();

  const { sendMessage } = useChatSocket({
    accessToken,
    activeRoomId: selectedRoomId,
    onMessage: appendMessage,
    onRead: markMessagesRead,
  });

  useEffect(() => {
    if (!openRoomId) return undefined;
    const timerId = window.setTimeout(() => {
      refetchRooms();
      setSelectedRoomId(openRoomId);
      setOpen(true);
    }, 0);
    return () => window.clearTimeout(timerId);
  }, [openRoomId, refetchRooms, setSelectedRoomId]);

  const visibleRooms = rooms.filter(
    (r) => chatFilter === "전체" || r.kind === chatFilter,
  );
  const selectedRoom = rooms.find((r) => r.id === selectedRoomId);
  const unreadRoomCount = rooms.filter((r) => r.hasUnread).length;

  const handleSend = (e) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text || !selectedRoomId) return;
    sendMessage(selectedRoomId, text);
    setDraft("");
  };

  const handleOpen = () => {
    setOpen((prev) => {
      if (!prev) refetchRooms();
      return !prev;
    });
  };

  const handleCloseChat = async () => {
    if (!selectedRoomId) return;
    if (!window.confirm("채팅을 종료하시겠습니까?")) return;
    try {
      await closeRoom(selectedRoomId);
    } catch (error) {
      console.error("채팅 종료 실패", error);
      alert("채팅 종료에 실패했습니다.");
    }
  };

  return (
    <div className="floating-chat-wrap">
      {open && (
        <div className="floating-chat-panel">
          <div className="floating-chat-header">
            <div className="floating-chat-header-left">
              <small>다이렉트 채팅방</small>
              <h2>대화방</h2>
            </div>
            <b className="floating-chat-count">{visibleRooms.length}</b>
            <button
              className="floating-chat-close"
              onClick={() => setOpen(false)}
              type="button"
            >
              ✕
            </button>
          </div>

          <div className="floating-chat-body">
            <aside className="messenger-room-list floating-room-aside">
              <div className="structure-tabs compact-tabs">
                {["전체", "재고거래", "협업"].map((item) => (
                  <button
                    key={item}
                    type="button"
                    className={chatFilter === item ? "active" : ""}
                    onClick={() => setChatFilter(item)}
                  >
                    {item}
                  </button>
                ))}
              </div>

              {visibleRooms.length === 0 ? (
                <div className="messenger-empty-small">
                  <b>아직 대화방이 없습니다.</b>
                  <p>
                    재고거래나 협업 글에서 문의를 누르면 대화방이 생성됩니다.
                  </p>
                </div>
              ) : (
                visibleRooms.map((room) => (
                  <button
                    key={room.id}
                    type="button"
                    className={`messenger-room-item ${selectedRoomId === room.id ? "active" : ""}`}
                    onClick={() => setSelectedRoomId(room.id)}
                  >
                    <span className="messenger-avatar">
                      {room.partner?.slice(0, 1) ?? "U"}
                    </span>
                    <span>
                      <b>
                        {room.partner}
                        {room.hasUnread && (
                          <span className="unread-dot" aria-label="안읽음" />
                        )}
                      </b>
                      <small>{room.kind}</small>
                      <em>{room.title}</em>
                    </span>
                    <time>{room.updatedAt}</time>
                  </button>
                ))
              )}
            </aside>

            <div className="messenger-conversation">
              {selectedRoom ? (
                <>
                  <div className="messenger-conversation-head">
                    <div>
                      <span className="messenger-avatar">
                        {selectedRoom.partner?.slice(0, 1) ?? "U"}
                      </span>
                      <div>
                        <h3>{selectedRoom.title}</h3>
                        <p>{selectedRoom.kind} 문의 대화방입니다.</p>
                      </div>
                    </div>
                    {selectedRoom.status !== "CLOSED" && (
                      <button
                        type="button"
                        className="danger-soft"
                        onClick={handleCloseChat}
                      >
                        채팅 종료
                      </button>
                    )}
                  </div>
                  {selectedRoom.status === "CLOSED" && (
                    <div className="messenger-system">종료된 채팅방입니다.</div>
                  )}
                  <div className="messenger-messages">
                    {messages.map((message) =>
                      message.sender === "system" ? (
                        <div className="messenger-system" key={message.id}>
                          {message.text}
                        </div>
                      ) : (
                        <div
                          key={message.id}
                          className={`messenger-bubble-row ${message.sender === nickname ? "mine" : ""}`}
                        >
                          {message.sender === nickname && !message.isRead && (
                            <span className="unread-count">1</span>
                          )}
                          <div className="messenger-bubble">
                            <b>{message.sender}</b>
                            <p>{message.text}</p>
                            <time>{message.createdAt}</time>
                          </div>
                        </div>
                      ),
                    )}
                  </div>
                  <form className="messenger-composer" onSubmit={handleSend}>
                    <textarea
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      placeholder="메시지를 입력하세요."
                      disabled={selectedRoom.status === "CLOSED"}
                    />
                    <button
                      type="submit"
                      className="primary"
                      disabled={selectedRoom.status === "CLOSED"}
                    >
                      전송
                    </button>
                  </form>
                </>
              ) : (
                <div className="messenger-empty">
                  <b>대화방을 선택하세요.</b>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <button className="floating-chat-btn" onClick={handleOpen} type="button">
        <span className="material-symbols-outlined">chat</span>
        {unreadRoomCount > 0 && (
          <b className="floating-chat-badge">{unreadRoomCount}</b>
        )}
      </button>
    </div>
  );
}
