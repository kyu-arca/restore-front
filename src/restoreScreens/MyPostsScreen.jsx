import { useState } from 'react';

const seed = {
  free: [
    { id:'FREE-MY-1', title:'아침 시간대 손님 흐름이 줄었을 때 기록하는 방법', type:'자유게시판', date:'2026.06.17', status:'게시 중', comments:8, report:'없음' },
    { id:'FREE-MY-2', title:'성수동 카페 사장님들 우천 시 매출 어때요?', type:'자유게시판', date:'2026.06.11', status:'게시 중', comments:12, report:'없음' },
  ],
  trade: [
    { id:'TRADE-MY-1', title:'원두 보관통 3개 재고거래', type:'재고거래', date:'2026.06.14', status:'문의 중', comments:3, report:'없음', body:'원두 보관통 3개 상태 확인 후 거래 가능합니다.' },
    { id:'TRADE-MY-2', title:'테이크아웃 컵홀더 소량 나눔', type:'재고거래', date:'2026.06.04', status:'완료', comments:5, report:'없음', body:'컵홀더 소량 나눔 완료했습니다.' },
  ],
  collab: [
    { id:'COLLAB-MY-1', title:'근처 꽃집과 시즌 세트 협업 모집', type:'협업', date:'2026.06.09', status:'모집 중', comments:4, report:'검토 1건', body:'카페 쿠폰과 꽃다발을 묶은 시즌 세트 협업을 모집합니다.' },
  ],
};

const statusOptions = {
  trade: ['모집 중', '문의 중', '예약 중', '거래 중', '완료', '취소'],
  collab: ['모집 중', '문의 중', '진행 중', '확정', '완료', '취소'],
};

export default function MyPostsScreen({ ctx }) {
  const { page, Screen } = ctx;
  const [tab, setTab] = useState('free');
  const [items, setItems] = useState(seed);
  const [editing, setEditing] = useState(null);
  if (page !== 'my-posts') return null;
  const tabs = [['free','자유게시판'], ['trade','재고거래'], ['collab','협업']];
  const updateStatus = (id, status) => setItems((prev) => ({ ...prev, [tab]: prev[tab].map((item) => item.id === id ? { ...item, status } : item) }));
  const openItem = (item) => {
    if (tab === 'free') {
      localStorage.setItem('restore-community-tab', 'free');
      window.location.href = '/community';
      return;
    }
    setEditing(item);
  };
  return (
    <Screen title="내가 작성한 글 목록" subtitle="자유게시판, 재고거래, 협업 글을 탭으로 나누어 확인하고 상태를 관리합니다.">
      <div className="structure-tabs">{tabs.map(([key,label]) => <button key={key} className={tab === key ? 'active' : ''} onClick={() => setTab(key)}>{label}</button>)}</div>
      <section className="card my-posts-panel">
        <h3>{tabs.find(([key]) => key === tab)?.[1]} 목록</h3>
        <div className="structure-table my-posts-table">
          <div className="structure-table-head"><span>제목</span><span>게시판 유형</span><span>작성일</span><span>상태</span><span>댓글/문의</span><span>신고 여부</span><span>관리</span></div>
          {items[tab].map((item) => <div className="structure-table-row" key={item.id}><span>{item.title}</span><span>{item.type}</span><span>{item.date}</span><span>{tab === 'free' ? item.status : <select value={item.status} onChange={(event) => updateStatus(item.id, event.target.value)}>{statusOptions[tab].map((status) => <option key={status}>{status}</option>)}</select>}</span><span>{item.comments}</span><span>{item.report}</span><span><button onClick={() => openItem(item)}>{tab === 'free' ? '이동' : '상세/수정'}</button></span></div>)}
        </div>
      </section>
      {editing && <div className="owned-edit-popup" onMouseDown={() => setEditing(null)}><form onMouseDown={(event) => event.stopPropagation()} onSubmit={(event) => { event.preventDefault(); setEditing(null); }}><div className="community-modal-header"><div><small>{editing.type}</small><h2>내 글 상세/수정</h2></div><button type="button" onClick={() => setEditing(null)}>×</button></div><label>제목<input defaultValue={editing.title} /></label><label>내용<textarea defaultValue={editing.body} /></label><label>상태<select value={editing.status} onChange={(event) => { updateStatus(editing.id, event.target.value); setEditing((prev) => ({ ...prev, status: event.target.value })); }}>{statusOptions[tab].map((status) => <option key={status}>{status}</option>)}</select></label><div className="community-modal-actions"><button type="button" onClick={() => setEditing(null)}>취소</button><button className="primary">저장</button></div></form></div>}
    </Screen>
  );
}
