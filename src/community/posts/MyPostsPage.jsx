import { useState } from "react";
import { myPostsSeed, myPostsStatusOptions, myPostsTabs } from "./myPostsMockData";
import { writeStorage } from "../../common/storage";

export default function MyPostsScreen({ ctx }) {
  const { page, Screen } = ctx;
  const [tab, setTab] = useState('free');
  const [items, setItems] = useState(myPostsSeed);
  const [editing, setEditing] = useState(null);
  if (page !== 'my-posts') return null;
  const updateStatus = (id, status) => setItems((prev) => ({ ...prev, [tab]: prev[tab].map((item) => item.id === id ? { ...item, status } : item) }));
  const openItem = (item) => {
    if (tab === 'free') {
      writeStorage('restore-community-tab', 'free');
      window.location.href = '/community';
      return;
    }
    setEditing(item);
  };
  return (
    <Screen title="내가 작성한 글 목록" subtitle="자유게시판, 재고거래, 협업 글을 탭으로 나누어 확인하고 상태를 관리합니다.">
      <div className="structure-tabs">{myPostsTabs.map(([key,label]) => <button key={key} className={tab === key ? 'active' : ''} onClick={() => setTab(key)}>{label}</button>)}</div>
      <section className="card my-posts-panel">
        <h3>{myPostsTabs.find(([key]) => key === tab)?.[1]} 목록</h3>
        <div className="structure-table my-posts-table">
          <div className="structure-table-head"><span>제목</span><span>게시판 유형</span><span>작성일</span><span>상태</span><span>댓글/문의</span><span>신고 여부</span><span>관리</span></div>
          {items[tab].map((item) => <div className="structure-table-row" key={item.id}><span>{item.title}</span><span>{item.type}</span><span>{item.date}</span><span>{tab === 'free' ? item.status : <select value={item.status} onChange={(event) => updateStatus(item.id, event.target.value)}>{myPostsStatusOptions[tab].map((status) => <option key={status}>{status}</option>)}</select>}</span><span>{item.comments}</span><span>{item.report}</span><span><button onClick={() => openItem(item)}>{tab === 'free' ? '이동' : '상세/수정'}</button></span></div>)}
        </div>
      </section>
      {editing && <div className="owned-edit-popup" onMouseDown={() => setEditing(null)}><form onMouseDown={(event) => event.stopPropagation()} onSubmit={(event) => { event.preventDefault(); setEditing(null); }}><div className="community-modal-header"><div><small>{editing.type}</small><h2>내 글 상세/수정</h2></div><button type="button" onClick={() => setEditing(null)}>×</button></div><label>제목<input defaultValue={editing.title} /></label><label>내용<textarea defaultValue={editing.body} /></label><label>상태<select value={editing.status} onChange={(event) => { updateStatus(editing.id, event.target.value); setEditing((prev) => ({ ...prev, status: event.target.value })); }}>{myPostsStatusOptions[tab].map((status) => <option key={status}>{status}</option>)}</select></label><div className="community-modal-actions"><button type="button" onClick={() => setEditing(null)}>취소</button><button className="primary">저장</button></div></form></div>}
    </Screen>
  );
}
