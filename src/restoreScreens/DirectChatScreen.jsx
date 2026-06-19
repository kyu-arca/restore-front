import { useState } from 'react';

const seedRooms = [
  { id: 'CHAT-1', type: '재고거래', title: '원두 보관통 거래 문의', partner: '리본사장', last: '사진 확인 후 오늘 오후에 다시 말씀드릴게요.', time: '10:42', messages: [{sender:'모어사장', text:'안녕하세요. 원두 보관통 아직 가능할까요?', time:'10:40'}, {sender:'나', text:'네, 가능합니다. 상태 사진 보내드릴게요.', time:'10:42'}] },
  { id: 'CHAT-2', type: '협업', title: '꽃집 시즌 세트 협업', partner: '꽃길대표', last: '구성안 먼저 공유드릴게요.', time: '어제', messages: [{sender:'꽃길대표', text:'협업 글 보고 문의드립니다.', time:'어제'}, {sender:'나', text:'가능합니다. 진행 범위를 먼저 맞춰볼까요?', time:'어제'}] },
  { id: 'CHAT-3', type: '재고거래', title: '컵홀더 소량 나눔', partner: '문구사장', last: '완료 처리했습니다.', time: '월요일', messages: [{sender:'문구사장', text:'수령 완료했습니다. 감사합니다.', time:'월요일'}] },
];

export default function DirectChatScreen({ ctx }) {
  const { page, Screen } = ctx;
  const [filter, setFilter] = useState('전체');
  const [rooms, setRooms] = useState(seedRooms);
  const [selectedId, setSelectedId] = useState(seedRooms[0].id);
  const [draft, setDraft] = useState('');
  if (page !== 'direct-chat') return null;
  const visible = rooms.filter((room) => filter === '전체' || room.type === filter);
  const selected = rooms.find((room) => room.id === selectedId) || visible[0];
  const leaveRoom = (roomId) => { setRooms((prev) => prev.filter((room) => room.id !== roomId)); if (selectedId === roomId) setSelectedId(''); };
  const send = (event) => { event.preventDefault(); if (!draft.trim() || !selected) return; setRooms((prev) => prev.map((room) => room.id === selected.id ? { ...room, last:draft, time:'방금', messages:[...room.messages, { sender:'나', text:draft, time:'방금' }] } : room)); setDraft(''); };
  return (
    <Screen title="다이렉트 채팅방" subtitle="재고거래와 협업 문의 대화방을 분류해서 확인하고 직접 나갈 수 있습니다.">
      <div className="structure-tabs">{['전체','재고거래','협업'].map((item) => <button key={item} className={filter === item ? 'active' : ''} onClick={() => { setFilter(item); setSelectedId(rooms.find((room) => item === '전체' || room.type === item)?.id || ''); }}>{item}</button>)}</div>
      <section className="direct-chat-layout card">
        <aside className="direct-chat-list">{visible.length === 0 ? <div className="empty-state">대화방이 없습니다.</div> : visible.map((room) => <button key={room.id} className={selected?.id === room.id ? 'active' : ''} onClick={() => setSelectedId(room.id)}><span>{room.type}</span><b>{room.title}</b><small>{room.partner} · {room.time}</small><p>{room.last}</p></button>)}</aside>
        <div className="direct-chat-detail">{selected ? <><div className="direct-chat-head"><div><span>{selected.type}</span><h3>{selected.title}</h3><p>{selected.partner}님과의 대화방</p></div><button className="danger-soft" onClick={() => leaveRoom(selected.id)}>채팅방 나가기</button></div><div className="direct-chat-messages">{selected.messages.map((msg, index) => <div key={`${msg.text}-${index}`} className={msg.sender === '나' ? 'mine' : ''}><b>{msg.sender}</b><p>{msg.text}</p><small>{msg.time}</small></div>)}</div><form className="direct-chat-compose" onSubmit={send}><input value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="메시지를 입력하세요." /><button className="primary">전송</button></form></> : <div className="empty-state">대화방을 선택하세요.</div>}</div>
      </section>
    </Screen>
  );
}
