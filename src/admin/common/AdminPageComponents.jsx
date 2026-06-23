import { useMemo, useState } from "react";

export function AdminPromptManagement({ promptTemplates, selectedPrompt, setSelectedPromptId, setContentModal }) {
  const [promptQuery, setPromptQuery] = useState("");
  const [promptPage, setPromptPage] = useState(1);
  const pageSize = 5;
  const filteredPrompts = useMemo(() => promptTemplates.filter((prompt) => {
    const text = `${prompt.name || ""} ${prompt.group || ""} ${prompt.promptType || ""} ${prompt.targetIndustry || ""} ${prompt.summary || ""}`;
    return !promptQuery.trim() || text.includes(promptQuery.trim());
  }), [promptTemplates, promptQuery]);
  const totalPages = Math.max(1, Math.ceil(filteredPrompts.length / pageSize));
  const currentPage = Math.min(promptPage, totalPages);
  const startIndex = (currentPage - 1) * pageSize;
  const pagedPrompts = filteredPrompts.slice(startIndex, startIndex + pageSize);

  return <>
    <PageTitle title="프롬프트 관리" subtitle="1차 진단/2차 실행계획 프롬프트를 조회·수정합니다." />
    <Panel title="프롬프트 입력" action={<button className="admin-primary" onClick={() => setContentModal({ type: "prompt", item: null })}>프롬프트 입력</button>}>
      <p className="admin-muted">프롬프트는 5개씩 나누어 조회하며, 검색어를 입력하면 현재 조건에 맞는 프롬프트만 표시합니다.</p>
    </Panel>
    <Panel title={`프롬프트 조회 ${filteredPrompts.length}건`}>
      <div className="admin-toolbar"><input value={promptQuery} onChange={(event) => { setPromptQuery(event.target.value); setPromptPage(1); }} placeholder="프롬프트명, 구분, 업종 검색" /></div>
      <DataTable headers={["프롬프트명", "구분", "업종", "프롬프트 내용", "수정일", "수정"]} rows={pagedPrompts.map((prompt) => [
        prompt.name || prompt.group,
        prompt.promptType || prompt.stage || "1차 진단",
        prompt.targetIndustry || "공통",
        prompt.summary || prompt.diagnosisRule || "프롬프트 내용 요약",
        prompt.updatedAt || "-",
        <button key={prompt.id} onClick={() => { setSelectedPromptId(prompt.id); setContentModal({ type: "prompt", item: prompt }); }}>수정</button>,
      ])} />
      <div className="admin-pagination">
        <button disabled={currentPage === 1} onClick={() => setPromptPage((page) => Math.max(1, page - 1))}>이전</button>
        <span>{currentPage} / {totalPages}</span>
        <button disabled={currentPage === totalPages} onClick={() => setPromptPage((page) => Math.min(totalPages, page + 1))}>다음</button>
      </div>
    </Panel>
    {selectedPrompt && <Panel title="선택한 프롬프트 상세"><div className="prompt-body-box"><div><b>{selectedPrompt.name || selectedPrompt.group}</b><p>{selectedPrompt.summary || selectedPrompt.diagnosisRule || "내용을 확인하고 수정할 수 있습니다."}</p></div></div></Panel>}
  </>;
}

export function PageTitle({ title, subtitle }) {
  return <div className="admin-page-title"><h1>{title}</h1><p>{subtitle}</p></div>;
}

export function Kpi({ label, value, note }) {
  return <article className="admin-kpi"><small>{label}</small><strong>{value}</strong><span>{note}</span></article>;
}

export function Panel({ title, action, children }) {
  return <section className="admin-panel"><div className="admin-panel-head"><h3>{title}</h3>{action}</div>{children}</section>;
}

export function Toolbar({ value, onChange, placeholder }) {
  return <section className="admin-toolbar"><input value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} /><select><option>전체 상태</option><option>정상</option><option>휴면</option></select><select><option>최신순</option><option>이름순</option></select><button onClick={() => onChange(value.trim())}>검색</button></section>;
}

export function SimpleRows({ rows }) {
  return <div className="simple-rows">{rows.map((row, index) => <div key={index}>{row.map((cell, i) => <span key={i}>{cell}</span>)}</div>)}</div>;
}

export function DataTable({ headers, rows }) {
  return <div className="admin-table"><div className="admin-table-row head">{headers.map((header) => <span key={header}>{header}</span>)}</div>{rows.map((row, index) => <div className="admin-table-row" key={index}>{row.map((cell, i) => <span key={i}>{cell}</span>)}</div>)}</div>;
}

export function Modal({ title, rows, onClose }) {
  return <div className="admin-modal-backdrop" onMouseDown={onClose}><section className="admin-modal" onMouseDown={(event) => event.stopPropagation()}><div><h2>{title}</h2><button onClick={onClose}>×</button></div>{rows.map(([label, value]) => <p key={label}><span>{label}</span><b>{value}</b></p>)}<button className="admin-primary" onClick={onClose}>확인</button></section></div>;
}

export function NoticeEditor({ item, onClose, onSave }) {
  const [form, setForm] = useState(item || { id: "", title: "", scope: "전체", pinned: false, createdAt: "2026.06.11", period: "상시", content: "" });
  return <EditorShell title={item ? "공지사항 수정" : "공지사항 등록"} onClose={onClose} onSubmit={() => { if (!form.title.trim() || !form.content.trim()) return alert("제목과 내용을 입력하세요."); onSave(form); }}><label>제목<input value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} /></label><div className="admin-editor-grid"><label>노출 범위<select value={form.scope} onChange={(event) => setForm({ ...form, scope: event.target.value })}><option>전체</option><option>회원</option><option>사장님</option></select></label><label>노출 기간<input value={form.period} onChange={(event) => setForm({ ...form, period: event.target.value })} /></label></div><label className="admin-check"><input type="checkbox" checked={form.pinned} onChange={(event) => setForm({ ...form, pinned: event.target.checked })} />상단 고정</label><label>내용<textarea value={form.content} onChange={(event) => setForm({ ...form, content: event.target.value })} /></label></EditorShell>;
}

export function BenefitEditor({ item, onClose, onSave }) {
  const [form, setForm] = useState(item || { id: "", title: "", category: "전 업종", region: "전국", period: "", status: "예정", link: "", summary: "" });
  return <EditorShell title={item ? "정부 지원 혜택 수정" : "정부 지원 혜택 등록"} onClose={onClose} onSubmit={() => { if (!form.title.trim() || !form.summary.trim()) return alert("혜택명과 요약을 입력하세요."); onSave(form); }}><label>혜택명<input value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} /></label><div className="admin-editor-grid"><label>대상 업종<input value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} /></label><label>지역<input value={form.region} onChange={(event) => setForm({ ...form, region: event.target.value })} /></label><label>신청 기간<input value={form.period} onChange={(event) => setForm({ ...form, period: event.target.value })} /></label><label>상태<select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}><option>예정</option><option>접수 중</option><option>마감 임박</option><option>마감</option></select></label></div><label>공고 링크<input value={form.link} onChange={(event) => setForm({ ...form, link: event.target.value })} placeholder="https://" /></label><label>요약<textarea value={form.summary} onChange={(event) => setForm({ ...form, summary: event.target.value })} /></label></EditorShell>;
}

export function PromptEditor({ item, onClose, onSave }) {
  const [form, setForm] = useState(item || {
    id: "",
    name: "",
    group: "",
    promptType: "",
    stage: "1차",
    version: "v1.0",
    targetIndustry: "",
    status: "검토 중",
    updatedAt: "2026.06.16",
    owner: "관리자",
    summary: "",
    diagnosisRule: "",
    relayRule: "",
    planRule: "",
    outputRule: "",
    prohibitedRule: "",
    retestRule: "",
    dependencies: "",
  });

  return <EditorShell title={item ? "프롬프트 상세/수정" : "프롬프트 등록"} onClose={onClose} onSubmit={() => { if (!form.group.trim() || !form.summary.trim()) return alert("프롬프트 그룹과 요약을 입력하세요."); onSave(form); }}>
    <div className="admin-editor-grid">
      <label>프롬프트명<input value={form.name || ""} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="예: 카페 1차 프롬프트" /></label>
      <label>프롬프트 그룹<input value={form.group} onChange={(event) => setForm({ ...form, group: event.target.value })} placeholder="예: 음식/외식" /></label>
      <label>프롬프트 유형<input value={form.promptType || ""} onChange={(event) => setForm({ ...form, promptType: event.target.value })} placeholder="예: 업종별 1차 프롬프트" /></label>
      <label>적용 단계<select value={form.stage || "1차"} onChange={(event) => setForm({ ...form, stage: event.target.value })}><option>1차</option><option>2차</option><option>프로필</option><option>전달</option><option>형식</option><option>안전</option><option>재진단</option></select></label>
      <label>버전<input value={form.version} onChange={(event) => setForm({ ...form, version: event.target.value })} placeholder="v1.0" /></label>
      <label>대상 업종<input value={form.targetIndustry} onChange={(event) => setForm({ ...form, targetIndustry: event.target.value })} placeholder="카페·베이커리" /></label>
      <label>상태<select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}><option>사용 중</option><option>검토 중</option><option>비활성</option></select></label>
    </div>
    <label>요약<textarea value={form.summary} onChange={(event) => setForm({ ...form, summary: event.target.value })} placeholder="프롬프트의 목적과 적용 범위를 입력하세요." /></label>
    <label>연결 요소<textarea value={form.dependencies || ""} onChange={(event) => setForm({ ...form, dependencies: event.target.value })} placeholder="예: 1차 공통 + 업종 프로필 + 금지 규칙" /></label>
    <label>1차 진단 규칙<textarea value={form.diagnosisRule} onChange={(event) => setForm({ ...form, diagnosisRule: event.target.value })} placeholder="사장님 고민 우선 반영, 데이터 근거 기반 진단, 원인 단정 금지 등" /></label>
    <label>1차→2차 전달 요약 규칙<textarea value={form.relayRule || ""} onChange={(event) => setForm({ ...form, relayRule: event.target.value })} placeholder="2차 실행 계획에 넘길 저장 데이터 기준" /></label>
    <label>2차 실행 계획 규칙<textarea value={form.planRule} onChange={(event) => setForm({ ...form, planRule: event.target.value })} placeholder="이번 달 실행 1개, 4주 실행 계획, 시스템 비교 항목 등" /></label>
    <label>출력 형식 프롬프트<textarea value={form.outputRule || ""} onChange={(event) => setForm({ ...form, outputRule: event.target.value })} placeholder="화면 표시용 섹션과 저장 데이터 형식" /></label>
    <label>금지 제안/금지 표현 규칙<textarea value={form.prohibitedRule || ""} onChange={(event) => setForm({ ...form, prohibitedRule: event.target.value })} placeholder="근거 없는 가격 변경, 할인, 광고비 증액, 원인 단정 금지" /></label>
    <label>재진단 프롬프트<textarea value={form.retestRule || ""} onChange={(event) => setForm({ ...form, retestRule: event.target.value })} placeholder="이미 실행한 항목 반복 제외 기준" /></label>
  </EditorShell>;
}

export function InquiryEditor({ item, onClose, onSave }) {
  const answered = item.status === "답변 완료" && item.answer;
  const [status, setStatus] = useState(item.status === "접수" ? "처리 중" : item.status);
  const [answer, setAnswer] = useState(item.answer || "");

  if (answered) {
    return <div className="admin-modal-backdrop" onMouseDown={onClose}><section className="admin-modal admin-editor" onMouseDown={(event) => event.stopPropagation()}><div><div><small>{item.id} · {item.type}</small><h2>{item.title}</h2></div><button onClick={onClose}>×</button></div><div className="inquiry-detail"><span>{item.writer}</span><span>{item.email}</span><span>{item.createdAt}</span></div><p className="inquiry-body">{item.content}</p><div className="answered-box"><b>답변 내용</b><p>{item.answer}</p><small>등록일 2026.06.18 · 등록 관리자 admin · 처리 상태 {item.status}</small></div><div className="admin-editor-actions"><button className="admin-primary" onClick={onClose}>확인</button></div></section></div>;
  }

  return <div className="admin-modal-backdrop" onMouseDown={onClose}><section className="admin-modal admin-editor" onMouseDown={(event) => event.stopPropagation()}><div><div><small>{item.id} · {item.type}</small><h2>{item.title}</h2></div><button onClick={onClose}>×</button></div><div className="inquiry-detail"><span>{item.writer}</span><span>{item.email}</span><span>{item.createdAt}</span></div><p className="inquiry-body">{item.content}</p><label>처리 상태<select value={status} onChange={(event) => setStatus(event.target.value)}><option>접수</option><option>처리 중</option><option>답변 완료</option></select></label><label>관리자 답변<textarea value={answer} onChange={(event) => setAnswer(event.target.value)} placeholder="사용자에게 표시할 답변을 입력하세요." /></label><div className="admin-editor-actions"><button onClick={onClose}>취소</button><button className="admin-primary" onClick={() => { if (status === "답변 완료" && !answer.trim()) return alert("답변 완료 시 답변 내용을 입력하세요."); onSave(item.id, status, answer); }}>답변 등록</button></div></section></div>;
}

function EditorShell({ title, onClose, onSubmit, children }) {
  return <div className="admin-modal-backdrop" onMouseDown={onClose}><section className="admin-modal admin-editor" onMouseDown={(event) => event.stopPropagation()}><div><h2>{title}</h2><button onClick={onClose}>×</button></div>{children}<div className="admin-editor-actions"><button onClick={onClose}>취소</button><button className="admin-primary" onClick={onSubmit}>저장</button></div></section></div>;
}
