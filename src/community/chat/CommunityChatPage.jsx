export default function CommunityChatPage({ rooms, visibleRooms, selectedRoom, selectedRoomId, setSelectedRoomId, chatFilter, setChatFilter, leaveRoom, nickname, draft, setDraft, sendMessage }) {
  return (
    <section className="messenger-layout">
      <aside className="messenger-room-list">
        <div className="messenger-room-heading">
          <div>
            <small>다이렉트 채팅방</small>
            <h2>대화방</h2>
          </div>
          <b>{visibleRooms.length}</b>
        </div>
        <div className="structure-tabs compact-tabs">
          {["전체", "재고거래", "협업"].map((item) => (
            <button key={item} type="button" className={chatFilter === item ? "active" : ""} onClick={() => setChatFilter(item)}>{item}</button>
          ))}
        </div>
        {visibleRooms.length === 0 ? (
          <div className="messenger-empty-small">
            <b>아직 대화방이 없습니다.</b>
            <p>재고거래나 협업 글에서 문의를 누르면 대화방이 생성됩니다.</p>
          </div>
        ) : visibleRooms.map((room) => (
          <button key={room.id} type="button" className={`messenger-room-item ${selectedRoom?.id === room.id ? "active" : ""}`} onClick={() => setSelectedRoomId(room.id)}>
            <span className="messenger-avatar">{room.partner.slice(0, 1)}</span>
            <span>
              <b>{room.partner}</b>
              <small>{room.kind}</small>
              <em>{room.title}</em>
            </span>
            <time>{room.updatedAt}</time>
          </button>
        ))}
      </aside>
      <div className="messenger-conversation">
        {selectedRoom ? (
          <>
            <div className="messenger-conversation-head">
              <div>
                <span className="messenger-avatar">{selectedRoom.partner.slice(0, 1)}</span>
                <div>
                  <h3>{selectedRoom.title}</h3>
                  <p>{selectedRoom.kind} 문의 대화방입니다.</p>
                </div>
              </div>
              <button type="button" className="danger-soft" onClick={() => leaveRoom(selectedRoom.id)}>채팅방 나가기</button>
            </div>
            <div className="messenger-messages">
              {selectedRoom.messages.map((message) => message.sender === "system" ? (
                <div className="messenger-system" key={message.id}>{message.text}</div>
              ) : (
                <div className={`messenger-bubble-row ${message.sender === nickname ? "mine" : ""}`} key={message.id}>
                  <div className="messenger-bubble">
                    <b>{message.sender}</b>
                    <p>{message.text}</p>
                    <time>{message.createdAt}</time>
                  </div>
                </div>
              ))}
            </div>
            <form className="messenger-composer" onSubmit={sendMessage}>
              <textarea value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="메시지를 입력하세요." />
              <button className="primary">전송</button>
            </form>
          </>
        ) : (
          <div className="messenger-empty"><b>대화방을 선택하세요.</b></div>
        )}
      </div>
    </section>
  );
}
