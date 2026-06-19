import { useState } from "react";

export function EmptyState() { return <div className="community-empty"><b>조건에 맞는 항목이 없습니다.</b><p>검색어나 필터 조건을 변경해 보세요.</p></div>; }

export function CommunityDetailModal({ item, onClose, onApply }) {
  const data = item.data;
  if (item.kind === "ownerProfile") {
    return <div className="community-modal-backdrop" onMouseDown={onClose}><article className="community-modal" onMouseDown={(event) => event.stopPropagation()}><div className="community-modal-header"><span>사장님 프로필</span><button onClick={onClose}>×</button></div><h2>{data.nickname}</h2><div className="modal-meta-grid"><span><b>사업장</b>{data.business}</span><span><b>업종</b>{data.industry}</span><span><b>지역</b>{data.place}</span><span><b>운영 정보</b>{data.career}</span></div><p>{data.intro}</p><div className="owner-modal-topics">{(data.topics || []).map((topic) => <em key={topic}>{topic}</em>)}</div><div className="community-modal-actions"><button onClick={onClose}>닫기</button></div></article></div>;
  }
  return <div className="community-modal-backdrop" onMouseDown={onClose}><article className="community-modal" onMouseDown={(event) => event.stopPropagation()}><div className="community-modal-header"><span>{item.kind === "notice" ? "공지사항" : item.kind === "benefit" ? "정부 지원 혜택" : item.kind === "trade" ? "재고거래" : data.badge}</span><button onClick={onClose}>×</button></div><h2>{data.title}</h2>{item.kind === "post" && <small>{data.author} · {data.business} · {data.dong}</small>}{item.kind === "trade" && <div className="modal-meta-grid"><span><b>품목</b>{data.item}</span><span><b>수량</b>{data.quantity}</span><span><b>가격</b>{data.price}</span><span><b>위치</b>{data.place}</span></div>}{item.kind === "benefit" && <div className="modal-meta-grid"><span><b>대상 업종</b>{data.category}</span><span><b>지역</b>{data.region}</span><span><b>기간</b>{data.period}</span><span><b>상태</b>{data.status}</span></div>}<p>{data.summary || data.description || data.content}</p><div className="community-modal-actions"><button onClick={onClose}>닫기</button>{item.kind === "trade" && <button className="primary" onClick={onApply}>문의하기</button>}{item.kind === "benefit" && <button className="primary" onClick={() => alert(`원문 링크: ${data.link}`)}>공고 링크 확인</button>}</div></article></div>;
}

export function InquiryModal({ kind, target, nickname, currentBusinessName, onClose, onSubmit }) {
  const isTrade = kind === "재고거래";
  const [form, setForm] = useState(() => isTrade ? {
    intro: `${currentBusinessName}을 운영하는 ${nickname}입니다. 글을 보고 문의드립니다.`,
    question: `${target.item || "물품"}의 현재 보관 상태와 사용 가능 여부를 먼저 확인하고 싶습니다.`,
    photoRequest: true,
    schedule: "오늘 또는 내일 중 가능한 수령 시간을 맞출 수 있습니다.",
    proposal: target.price ? `${target.price} 기준으로 거래 가능 여부를 확인하고 싶습니다.` : "수량과 가격은 대화로 맞춰보고 싶습니다.",
  } : {
    intro: `${currentBusinessName}을 운영하는 ${nickname}입니다. 협업 글을 보고 문의드립니다.`,
    appeal: "우리 매장의 고객층과 메뉴/상품이 이번 협업과 잘 맞을 것 같아 연락드립니다.",
    role: target.role || "참여 가능한 역할을 먼저 확인하고 싶습니다.",
    schedule: target.period ? `${target.period} 기간 중 가능한 일정으로 조율 가능합니다.` : "진행 가능 일정을 대화로 조율하고 싶습니다.",
    cost: "비용 분담, 홍보 방식, 준비물 범위를 먼저 확인하고 싶습니다.",
  });

  const update = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const submit = (event) => {
    event.preventDefault();
    const values = Object.values(form).filter((value) => typeof value === "string" ? value.trim() : value);
    if (!values.length) return alert("문의 내용을 입력하세요.");
    const message = isTrade
      ? [
          form.intro,
          `확인하고 싶은 점: ${form.question}`,
          form.photoRequest ? "사진 요청: 가능하면 현재 상태 사진을 먼저 확인하고 싶습니다." : "사진 요청: 대화 중 필요하면 다시 요청드리겠습니다.",
          `수령 가능 시간: ${form.schedule}`,
          `거래 제안: ${form.proposal}`,
        ].filter(Boolean).join("\n")
      : [
          form.intro,
          `참여 이유: ${form.appeal}`,
          `가능한 역할: ${form.role}`,
          `가능 일정: ${form.schedule}`,
          `확인하고 싶은 점: ${form.cost}`,
        ].filter(Boolean).join("\n");
    onSubmit({ message });
  };

  return (
    <div className="community-modal-backdrop" onMouseDown={onClose}>
      <form className="community-modal inquiry-modal" onSubmit={submit} onMouseDown={(event) => event.stopPropagation()}>
        <div className="community-modal-header">
          <div>
            <small>{isTrade ? "재고거래 문의" : "협업 문의"}</small>
            <h2>{isTrade ? "거래 전 확인할 내용을 보내세요" : "협업 참여 이유를 소개하세요"}</h2>
          </div>
          <button type="button" onClick={onClose}>×</button>
        </div>
        <div className="inquiry-target-card">
          <span>{kind}</span>
          <b>{target.title}</b>
          <small>{target.owner} · {target.business}</small>
        </div>
        {isTrade ? (
          <>
            <label>간단한 인사<textarea value={form.intro} onChange={(event) => update("intro", event.target.value)} /></label>
            <label>제품 상태/수량 확인 내용<textarea value={form.question} onChange={(event) => update("question", event.target.value)} /></label>
            <label className="inquiry-check"><input type="checkbox" checked={form.photoRequest} onChange={(event) => update("photoRequest", event.target.checked)} /> 현재 상태 사진을 먼저 요청할게요.</label>
            <label>수령 가능 시간<textarea value={form.schedule} onChange={(event) => update("schedule", event.target.value)} /></label>
            <label>가격/수량 제안<textarea value={form.proposal} onChange={(event) => update("proposal", event.target.value)} /></label>
          </>
        ) : (
          <>
            <label>간단한 인사<textarea value={form.intro} onChange={(event) => update("intro", event.target.value)} /></label>
            <label>참여 이유/우리 매장 소개<textarea value={form.appeal} onChange={(event) => update("appeal", event.target.value)} /></label>
            <label>맡을 수 있는 역할<textarea value={form.role} onChange={(event) => update("role", event.target.value)} /></label>
            <label>가능 일정<textarea value={form.schedule} onChange={(event) => update("schedule", event.target.value)} /></label>
            <label>비용 분담/홍보 방식 문의<textarea value={form.cost} onChange={(event) => update("cost", event.target.value)} /></label>
          </>
        )}
        <div className="write-note">
          문의를 보내면 바로 <b>다이렉트 채팅방</b>가 열립니다. 이후 글 작성자가 <b>내가 작성한 글 목록</b>에서 예약 중·진행 중·확정·완료 상태로 변경합니다.
        </div>
        <div className="community-modal-actions">
          <button type="button" onClick={onClose}>취소</button>
          <button className="primary" type="submit">문의 보내기</button>
        </div>
      </form>
    </div>
  );
}

export function WriteModal({ mode, freeBoard, nickname, currentDong, currentDistrict, onClose, onSubmit }) {
  const [form, setForm] = useState({ title:"", content:"", type:"제공", item:"", quantity:"", price:"", category:"공동 마케팅", role:"참여 사업장 2곳", startDate:"2026-06-20", endDate:"2026-07-20", place:currentDistrict });
  const submit = (event) => { event.preventDefault(); if (!form.title.trim() || !form.content.trim()) return alert("제목과 내용을 입력하세요."); if (mode === "collab" && form.startDate > form.endDate) return alert("협업 종료일은 시작일보다 빠를 수 없습니다."); onSubmit(form); };
  const title = mode === "trade" ? "재고거래 등록" : mode === "collab" ? "협업 모집 글 등록" : freeBoard === "industry" ? "업종별 게시글 작성" : freeBoard === "local" ? "지역 게시글 작성" : "자유게시글 작성";
  return <div className="community-modal-backdrop" onMouseDown={onClose}><form className="community-modal write-modal" onSubmit={submit} onMouseDown={(event) => event.stopPropagation()}><div className="community-modal-header"><div><small>{nickname} · {currentDong}</small><h2>{title}</h2></div><button type="button" onClick={onClose}>×</button></div><label>제목<input value={form.title} onChange={(event) => setForm({...form,title:event.target.value})} placeholder="제목을 입력하세요." /></label>{mode === "trade" && <><div className="write-grid"><label>구분<select value={form.type} onChange={(event) => setForm({...form,type:event.target.value})}><option>제공</option><option>요청</option></select></label><label>품목명<input value={form.item} onChange={(event) => setForm({...form,item:event.target.value})} /></label></div><div className="write-grid"><label>수량<input value={form.quantity} onChange={(event) => setForm({...form,quantity:event.target.value})} /></label><label>가격<input value={form.price} onChange={(event) => setForm({...form,price:event.target.value})} placeholder="무료 또는 협의" /></label></div></>}{mode === "collab" && <><div className="write-grid"><label>협업 분야<select value={form.category} onChange={(event) => setForm({...form,category:event.target.value})}><option>공동 마케팅</option><option>공동 상품</option><option>공동 행사</option><option>콘텐츠 제작</option><option>기타</option></select></label><label>모집 대상<input value={form.role} onChange={(event) => setForm({...form,role:event.target.value})} placeholder="예: 카페 2곳, 촬영 가능한 사장님 1명" /></label></div><div className="write-grid"><label>시작일<input type="date" value={form.startDate} onChange={(event) => setForm({...form,startDate:event.target.value})} /></label><label>종료일<input type="date" value={form.endDate} min={form.startDate} onChange={(event) => setForm({...form,endDate:event.target.value})} /></label></div><label>협업 지역<input value={form.place} onChange={(event) => setForm({...form,place:event.target.value})} /></label></>}<label>상세 내용<textarea value={form.content} onChange={(event) => setForm({...form,content:event.target.value})} placeholder="진행 방식, 역할 분담, 비용과 일정 등 상세 내용을 입력하세요." /></label><div className="write-note">작성자 이름 대신 닉네임 <b>{nickname}</b>이 표시됩니다. 문의가 들어오면 <b>내가 작성한 글 목록</b>에서 대화를 확인하고 상태를 변경할 수 있습니다.</div><div className="community-modal-actions"><button type="button" onClick={onClose}>취소</button><button className="primary" type="submit">등록</button></div></form></div>;
}
