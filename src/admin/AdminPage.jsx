import { useMemo, useState } from "react";
import { useNavigate } from "react-router";
import {
  defaultBenefits,
  defaultInquiries,
  defaultNotices,
  ensureSharedContent,
  readStoredList,
  writeStoredList,
} from "../landing/sharedContent";
import "../styles/admin/AdminPage.css";
import AdminPointPage from "./point/AdminPointPage";
import { AppIcon } from "../atoms";

import {
  memberSeed,
  businessSeed,
  defaultPromptTemplates,
  diagnosisSeed,
  menuItems,
  adminBoardReportItems
} from "./common/adminPageMockData";
import { pointSummary } from "./point/adminPointMockData";
export default function AdminPage() {
  ensureSharedContent();
  const navigate = useNavigate();
  const [page, setPage] = useState("dashboard");
  const [query, setQuery] = useState("");
  const [selectedMember, setSelectedMember] = useState(null);
  const [selectedBusiness, setSelectedBusiness] = useState(null);
  const [notices, setNotices] = useState(() => readStoredList("restore-notices", defaultNotices));
  const [benefits, setBenefits] = useState(() => readStoredList("restore-benefits", defaultBenefits));
  const [inquiries, setInquiries] = useState(() => readStoredList("restore-inquiries", defaultInquiries));
  const [promptTemplates, setPromptTemplates] = useState(() => {
    const stored = readStoredList("restore-prompt-templates", defaultPromptTemplates);
    return Array.isArray(stored) && stored.length >= 9 ? stored : defaultPromptTemplates;
  });
  const [selectedPromptId, setSelectedPromptId] = useState(defaultPromptTemplates[1]?.id || defaultPromptTemplates[0]?.id || "");
  const [contentModal, setContentModal] = useState(null);
  const [selectedInquiry, setSelectedInquiry] = useState(null);
  const [boardItems] = useState(adminBoardReportItems);

  const filteredMembers = useMemo(() => memberSeed.filter((item) =>
    !query || item.name.includes(query) || item.nickname.includes(query) || item.email.includes(query)
  ), [query]);

  const filteredBusinesses = useMemo(() => businessSeed.filter((item) =>
    !query || item.name.includes(query) || item.owner.includes(query)
  ), [query]);

  const logout = () => {
    localStorage.removeItem("restore-demo-login");
    localStorage.removeItem("restore-demo-role");
    navigate("/login", { replace: true });
  };

  const saveNotice = (form) => {
    const next = form.id ? notices.map((item) => item.id === form.id ? form : item) : [{ ...form, id:`NOT-${Date.now()}` }, ...notices];
    setNotices(next);
    writeStoredList("restore-notices", next);
    setContentModal(null);
  };

  const deleteNotice = (id) => {
    if (!window.confirm("공지사항을 삭제하시겠습니까?")) return;
    const next = notices.filter((item) => item.id !== id);
    setNotices(next);
    writeStoredList("restore-notices", next);
  };

  const saveBenefit = (form) => {
    const next = form.id ? benefits.map((item) => item.id === form.id ? form : item) : [{ ...form, id:`BEN-${Date.now()}` }, ...benefits];
    setBenefits(next);
    writeStoredList("restore-benefits", next);
    setContentModal(null);
  };

  const deleteBenefit = (id) => {
    if (!window.confirm("정부 지원 혜택 게시글을 삭제하시겠습니까?")) return;
    const next = benefits.filter((item) => item.id !== id);
    setBenefits(next);
    writeStoredList("restore-benefits", next);
  };

  const savePromptTemplate = (form) => {
    const normalized = { ...form, updatedAt: form.updatedAt || "2026.06.16", owner: form.owner || "관리자" };
    const next = normalized.id ? promptTemplates.map((item) => item.id === normalized.id ? normalized : item) : [{ ...normalized, id:`PROMPT-${Date.now()}` }, ...promptTemplates];
    setPromptTemplates(next);
    writeStoredList("restore-prompt-templates", next);
    setContentModal(null);
  };

  const deletePromptTemplate = (id) => {
    if (!window.confirm("프롬프트를 삭제하시겠습니까?")) return;
    const next = promptTemplates.filter((item) => item.id !== id);
    setPromptTemplates(next);
    writeStoredList("restore-prompt-templates", next);
    if (selectedPromptId === id) setSelectedPromptId(next[0]?.id || "");
  };

  const selectedPrompt = useMemo(() => (
    promptTemplates.find((item) => item.id === selectedPromptId) || promptTemplates[0] || null
  ), [promptTemplates, selectedPromptId]);

  const answerInquiry = (id, status, answer) => {
    const next = inquiries.map((item) => item.id === id ? { ...item, status, answer } : item);
    setInquiries(next);
    writeStoredList("restore-inquiries", next);
    setSelectedInquiry(null);
  };

  return (
    <div className="admin-app">
      <aside className="admin-sidebar">
        <button className="admin-brand" onClick={() => setPage("dashboard")}><span className="admin-brand-main">RE:STORE</span><span className="admin-brand-sub">ADMIN</span></button>
        <nav className="admin-nav">{menuItems.map(([key, label, icon]) => <button key={key} className={page === key ? "active" : ""} onClick={() => { setPage(key); setQuery(""); }}><span className="material-symbols-rounded">{icon}</span>{label}</button>)}</nav>
        <div className="admin-sidebar-bottom"><div><b>관리자</b><small>admin</small></div><button onClick={logout}>로그아웃</button></div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar"><div><b>서비스 운영 관리자</b><small>운영 데이터, 공개 콘텐츠와 사용자 활동을 관리합니다.</small></div><div className="admin-top-actions"><button className="admin-icon-button admin-bell-button" aria-label="관리자 알림" type="button"><AppIcon name="notifications" size={24} /><span className="header-alert-dot" aria-hidden="true" /></button><button onClick={() => navigate("/support")}>고객센터 보기</button><button onClick={() => navigate("/community")}>커뮤니티 보기</button></div></header>

        <div className="admin-content">
          {page === "dashboard" && <>
            <PageTitle title="관리자 대시보드" subtitle="서비스 운영과 구독 현황을 한눈에 확인합니다." />
            <section className="admin-kpis six"><Kpi label="전체 회원" value="1,248명" note="이번 달 +84명" /><Kpi label="등록 사업장" value="1,536개" note="운영 중 1,492개" /><Kpi label="누적 충전" value={`${(pointSummary.totalCharged/10000).toLocaleString()}만원`} note="포인트 충전액" /><Kpi label="AI 진단 사용" value={`${pointSummary.diagnosisCount.toLocaleString()}회`} note="포인트 차감 기준" /><Kpi label="진단 차감 포인트" value={`${(pointSummary.usedForDiagnosis/10000).toLocaleString()}만원`} note="AI 진단 사용액" /><Kpi label="문의 처리 대기" value={`${inquiries.filter((item) => item.status !== "답변 완료").length}건`} note="우선 확인 필요" /></section>
            <div className="admin-grid two"><Panel title="최근 가입 회원"><SimpleRows rows={memberSeed.map((member) => [member.nickname, member.email, member.status])} /></Panel><Panel title="운영 바로가기"><div className="admin-quick-grid"><button onClick={() => setPage("notices")}>공지 등록</button><button onClick={() => setPage("benefits")}>지원 혜택 등록</button><button onClick={() => setPage("prompts")}>프롬프트 관리</button><button onClick={() => setPage("inquiries")}>문의 답변</button><button onClick={() => setPage("points")}>포인트 내역 확인</button></div></Panel></div>
          </>}

          {page === "members" && <><PageTitle title="회원 관리" subtitle="이름, 닉네임과 사업장 정보를 확인합니다." /><Toolbar value={query} onChange={setQuery} placeholder="이름, 닉네임 또는 이메일 검색" /><Panel title={`회원 목록 ${filteredMembers.length}건`}><div className="admin-list">{filteredMembers.map((member) => <div className="admin-list-row" key={member.id}><div><b>{member.nickname}</b><small>{member.name} · {member.email}</small></div><span>사업장 {member.businesses}개</span><span>{member.status}</span><span>{member.joinedAt}</span><button onClick={() => setSelectedMember(member)}>상세 조회</button></div>)}</div></Panel></>}

          {page === "businesses" && <><PageTitle title="사업장 관리" subtitle="등록된 사업장과 홍보용 SNS 정보를 확인합니다." /><Toolbar value={query} onChange={setQuery} placeholder="사업장명 또는 대표자 검색" /><Panel title={`사업장 목록 ${filteredBusinesses.length}건`}><div className="admin-list">{filteredBusinesses.map((item) => <div className="admin-list-row" key={item.id}><div><b>{item.name}</b><small>{item.id}</small></div><span>{item.owner}</span><span>{item.category}</span><span>{item.status}</span><button onClick={() => setSelectedBusiness(item)}>상세 조회</button></div>)}</div></Panel></>}

          {page === "diagnoses" && <><PageTitle title="AI 진단 관리" subtitle="진단 이력과 AI 응답 점수를 조회합니다." /><Toolbar value={query} onChange={setQuery} placeholder="사업장 번호 또는 회원명 검색" /><Panel title="AI 진단 이력"><DataTable headers={["진단 ID", "생성일", "사업장", "회원", "목적", "AI 점수", "프롬프트"]} rows={diagnosisSeed.filter((item) => !query || item.business.includes(query) || item.owner.includes(query)).map((item) => [item.id, item.createdAt, item.business, item.owner, item.purpose, `${item.score}점`, item.version])} /></Panel></>}


          {page === "prompts" && <AdminPromptManagement
            promptTemplates={promptTemplates}
            selectedPrompt={selectedPrompt}
            selectedPromptId={selectedPromptId}
            setSelectedPromptId={setSelectedPromptId}
            setContentModal={setContentModal}
            deletePromptTemplate={deletePromptTemplate}
          />}

          <AdminPointPage page={page} Kpi={Kpi} Panel={Panel} DataTable={DataTable} />

          {page === "notices" && <><PageTitle title="공지사항 관리" subtitle="커뮤니티와 비회원 공지 화면에 노출할 글을 관리합니다." /><Panel title={`공지사항 ${notices.length}건`} action={<button className="admin-primary" onClick={() => setContentModal({ type:"notice", item:null })}>공지 등록</button>}><div className="admin-content-list">{notices.map((notice) => <article key={notice.id}><div><span>{notice.pinned ? "상단 고정" : notice.scope}</span><h3>{notice.title}</h3><p>{notice.content}</p><small>{notice.createdAt} · {notice.period}</small></div><div><button onClick={() => setContentModal({ type:"notice", item:notice })}>수정</button><button className="danger" onClick={() => deleteNotice(notice.id)}>삭제</button></div></article>)}</div></Panel></>}

          {page === "benefits" && <><PageTitle title="정부 지원 혜택 관리" subtitle="커뮤니티에 게시할 혜택을 등록하고 수정합니다." /><Panel title={`지원 혜택 ${benefits.length}건`} action={<button className="admin-primary" onClick={() => setContentModal({ type:"benefit", item:null })}>혜택 등록</button>}><div className="admin-content-list">{benefits.map((benefit) => <article key={benefit.id}><div><span>{benefit.status}</span><h3>{benefit.title}</h3><p>{benefit.summary}</p><small>{benefit.category} · {benefit.region} · {benefit.period}</small></div><div><button onClick={() => setContentModal({ type:"benefit", item:benefit })}>수정</button><button className="danger" onClick={() => deleteBenefit(benefit.id)}>삭제</button></div></article>)}</div></Panel></>}

          {page === "inquiries" && <><PageTitle title="고객 문의 관리" subtitle="비회원과 회원이 남긴 문의를 확인하고 답변합니다." /><section className="admin-kpis"><Kpi label="전체 문의" value={`${inquiries.length}건`} note="저장된 문의" /><Kpi label="신규 접수" value={`${inquiries.filter((item) => item.status === "접수").length}건`} note="답변 필요" /><Kpi label="처리 중" value={`${inquiries.filter((item) => item.status === "처리 중").length}건`} note="담당자 확인 중" /><Kpi label="답변 완료" value={`${inquiries.filter((item) => item.status === "답변 완료").length}건`} note="사용자 확인 가능" /></section><Panel title="문의 목록"><div className="admin-inquiry-list">{inquiries.map((item) => <article key={item.id}><div><span>{item.member ? "회원" : "비회원"}</span><b>{item.title}</b><small>{item.writer} · {item.email} · {item.createdAt}</small></div><p>{item.content}</p><em className={`admin-status ${item.status}`}>{item.status}</em><button onClick={() => setSelectedInquiry(item)}>확인·답변</button></article>)}</div></Panel></>}

          {page === "board" && <><PageTitle title="신고 관리" subtitle="게시글과 댓글 신고를 구분해 검토하고 관리자 조치를 남깁니다." /><Panel title="게시글/댓글 신고 목록"><DataTable headers={["신고 대상", "신고 내용", "신고자", "신고 사유", "신고 일시", "처리 상태", "관리자 조치"]} rows={boardItems.map((item) => [item.id.startsWith("COMMENT") ? "댓글" : "게시글", item.title, "드듬준", item.reports >= 3 ? "광고/도배" : "욕설/비방", "2026.06.11", item.status, "숨김 / 삭제 / 반려 / 사용자 제재"])} /></Panel></>}
        </div>
      </main>

      {selectedMember && <Modal title="회원 통합 상세" onClose={() => setSelectedMember(null)} rows={[["회원 ID", selectedMember.id], ["이름", selectedMember.name], ["닉네임", selectedMember.nickname], ["이메일", selectedMember.email], ["등록 사업장", `${selectedMember.businesses}개`], ["AI 진단 사용 횟수", "12회"], ["최근 포인트 내역", "충전 30,000P / AI 진단 사용 -5,000P"], ["잔여 포인트", "42,000P"]]} />}
      {selectedBusiness && <Modal title="사업장 상세" onClose={() => setSelectedBusiness(null)} rows={[["사업장 ID", selectedBusiness.id], ["사업장명", selectedBusiness.name], ["대표자", selectedBusiness.owner], ["업종", selectedBusiness.category], ["상태", selectedBusiness.status], ["홍보 SNS", selectedBusiness.snsUrl]]} />}
      {contentModal?.type === "notice" && <NoticeEditor item={contentModal.item} onClose={() => setContentModal(null)} onSave={saveNotice} />}
      {contentModal?.type === "benefit" && <BenefitEditor item={contentModal.item} onClose={() => setContentModal(null)} onSave={saveBenefit} />}
      {contentModal?.type === "prompt" && <PromptEditor item={contentModal.item} onClose={() => setContentModal(null)} onSave={savePromptTemplate} />}
      {selectedInquiry && <InquiryEditor item={selectedInquiry} onClose={() => setSelectedInquiry(null)} onSave={answerInquiry} />}
    </div>
  );
}

function AdminPromptManagement({ promptTemplates, selectedPrompt, setSelectedPromptId, setContentModal }) {
  const [promptQuery, setPromptQuery] = useState("");
  const filteredPrompts = useMemo(() => promptTemplates.filter((prompt) => {
    const text = `${prompt.name || ""} ${prompt.group || ""} ${prompt.promptType || ""} ${prompt.targetIndustry || ""} ${prompt.summary || ""}`;
    return !promptQuery.trim() || text.includes(promptQuery.trim());
  }), [promptTemplates, promptQuery]);

  return <>
    <PageTitle title="프롬프트 관리" subtitle="이번 단계에서는 프롬프트 입력, 조회, 수정 기능만 제공합니다." />
    <Panel title="프롬프트 입력" action={<button className="admin-primary" onClick={() => setContentModal({ type:"prompt", item:null })}>프롬프트 입력</button>}>
      <p className="admin-muted">삭제, 복잡한 버전 관리, 배포 상태 관리는 제외하고 1차 진단/2차 실행계획 프롬프트를 조회·수정하는 구조로 정리했습니다.</p>
    </Panel>
    <Panel title="프롬프트 조회">
      <div className="admin-toolbar"><input value={promptQuery} onChange={(event) => setPromptQuery(event.target.value)} placeholder="프롬프트명, 구분, 업종 검색" /></div>
      <DataTable headers={["프롬프트명", "구분", "업종", "프롬프트 내용", "수정일", "수정"]} rows={filteredPrompts.map((prompt) => [
        prompt.name || prompt.group,
        prompt.promptType || prompt.stage || "1차 진단",
        prompt.targetIndustry || "공통",
        prompt.summary || prompt.diagnosisRule || "프롬프트 내용 요약",
        prompt.updatedAt || "-",
        <button key={prompt.id} onClick={() => { setSelectedPromptId(prompt.id); setContentModal({ type:"prompt", item:prompt }); }}>수정</button>
      ])} />
    </Panel>
    {selectedPrompt && <Panel title="선택한 프롬프트 상세"><div className="prompt-body-box"><div><b>{selectedPrompt.name || selectedPrompt.group}</b><p>{selectedPrompt.summary || selectedPrompt.diagnosisRule || "내용을 확인하고 수정할 수 있습니다."}</p></div></div></Panel>}
  </>;
}


function PageTitle({ title, subtitle }) { return <div className="admin-page-title"><h1>{title}</h1><p>{subtitle}</p></div>; }
function Kpi({ label, value, note }) { return <article className="admin-kpi"><small>{label}</small><strong>{value}</strong><span>{note}</span></article>; }
function Panel({ title, action, children }) { return <section className="admin-panel"><div className="admin-panel-head"><h3>{title}</h3>{action}</div>{children}</section>; }
function Toolbar({ value, onChange, placeholder }) { return <section className="admin-toolbar"><input value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder}/><select><option>전체 상태</option><option>정상</option><option>휴면</option></select><select><option>최신순</option><option>이름순</option></select><button onClick={() => onChange(value.trim())}>검색</button></section>; }
function SimpleRows({ rows }) { return <div className="simple-rows">{rows.map((row,index) => <div key={index}>{row.map((cell,i) => <span key={i}>{cell}</span>)}</div>)}</div>; }
function DataTable({ headers, rows }) { return <div className="admin-table"><div className="admin-table-row head">{headers.map((header) => <span key={header}>{header}</span>)}</div>{rows.map((row,index) => <div className="admin-table-row" key={index}>{row.map((cell,i) => <span key={i}>{cell}</span>)}</div>)}</div>; }
function Modal({ title, rows, onClose }) { return <div className="admin-modal-backdrop" onMouseDown={onClose}><section className="admin-modal" onMouseDown={(event) => event.stopPropagation()}><div><h2>{title}</h2><button onClick={onClose}>×</button></div>{rows.map(([label,value]) => <p key={label}><span>{label}</span><b>{value}</b></p>)}<button className="admin-primary" onClick={onClose}>확인</button></section></div>; }

function NoticeEditor({ item, onClose, onSave }) {
  const [form, setForm] = useState(item || { id:"", title:"", scope:"전체", pinned:false, createdAt:"2026.06.11", period:"상시", content:"" });
  return <EditorShell title={item ? "공지사항 수정" : "공지사항 등록"} onClose={onClose} onSubmit={() => { if (!form.title.trim() || !form.content.trim()) return alert("제목과 내용을 입력하세요."); onSave(form); }}><label>제목<input value={form.title} onChange={(event) => setForm({...form,title:event.target.value})}/></label><div className="admin-editor-grid"><label>노출 범위<select value={form.scope} onChange={(event) => setForm({...form,scope:event.target.value})}><option>전체</option><option>회원</option><option>사장님</option></select></label><label>노출 기간<input value={form.period} onChange={(event) => setForm({...form,period:event.target.value})}/></label></div><label className="admin-check"><input type="checkbox" checked={form.pinned} onChange={(event) => setForm({...form,pinned:event.target.checked})}/>상단 고정</label><label>내용<textarea value={form.content} onChange={(event) => setForm({...form,content:event.target.value})}/></label></EditorShell>;
}

function BenefitEditor({ item, onClose, onSave }) {
  const [form, setForm] = useState(item || { id:"", title:"", category:"전 업종", region:"전국", period:"", status:"예정", link:"", summary:"" });
  return <EditorShell title={item ? "정부 지원 혜택 수정" : "정부 지원 혜택 등록"} onClose={onClose} onSubmit={() => { if (!form.title.trim() || !form.summary.trim()) return alert("혜택명과 요약을 입력하세요."); onSave(form); }}><label>혜택명<input value={form.title} onChange={(event) => setForm({...form,title:event.target.value})}/></label><div className="admin-editor-grid"><label>대상 업종<input value={form.category} onChange={(event) => setForm({...form,category:event.target.value})}/></label><label>지역<input value={form.region} onChange={(event) => setForm({...form,region:event.target.value})}/></label><label>신청 기간<input value={form.period} onChange={(event) => setForm({...form,period:event.target.value})}/></label><label>상태<select value={form.status} onChange={(event) => setForm({...form,status:event.target.value})}><option>예정</option><option>접수 중</option><option>마감 임박</option><option>마감</option></select></label></div><label>공고 링크<input value={form.link} onChange={(event) => setForm({...form,link:event.target.value})} placeholder="https://"/></label><label>요약<textarea value={form.summary} onChange={(event) => setForm({...form,summary:event.target.value})}/></label></EditorShell>;
}


function PromptEditor({ item, onClose, onSave }) {
  const [form, setForm] = useState(item || {
    id:"",
    name:"",
    group:"",
    promptType:"",
    stage:"1차",
    version:"v1.0",
    targetIndustry:"",
    status:"검토 중",
    updatedAt:"2026.06.16",
    owner:"관리자",
    summary:"",
    diagnosisRule:"",
    relayRule:"",
    planRule:"",
    outputRule:"",
    prohibitedRule:"",
    retestRule:"",
    dependencies:"",
  });
  return <EditorShell title={item ? "프롬프트 상세/수정" : "프롬프트 등록"} onClose={onClose} onSubmit={() => { if (!form.group.trim() || !form.summary.trim()) return alert("프롬프트 그룹과 요약을 입력하세요."); onSave(form); }}>
    <div className="admin-editor-grid">
      <label>프롬프트명<input value={form.name || ""} onChange={(event) => setForm({...form,name:event.target.value})} placeholder="예: 카페 1차 프롬프트"/></label>
      <label>프롬프트 그룹<input value={form.group} onChange={(event) => setForm({...form,group:event.target.value})} placeholder="예: 음식/외식"/></label>
      <label>프롬프트 유형<input value={form.promptType || ""} onChange={(event) => setForm({...form,promptType:event.target.value})} placeholder="예: 업종별 1차 프롬프트"/></label>
      <label>적용 단계<select value={form.stage || "1차"} onChange={(event) => setForm({...form,stage:event.target.value})}><option>1차</option><option>2차</option><option>프로필</option><option>전달</option><option>형식</option><option>안전</option><option>재진단</option></select></label>
      <label>버전<input value={form.version} onChange={(event) => setForm({...form,version:event.target.value})} placeholder="v1.0"/></label>
      <label>대상 업종<input value={form.targetIndustry} onChange={(event) => setForm({...form,targetIndustry:event.target.value})} placeholder="카페·베이커리"/></label>
      <label>상태<select value={form.status} onChange={(event) => setForm({...form,status:event.target.value})}><option>사용 중</option><option>검토 중</option><option>비활성</option></select></label>
    </div>
    <label>요약<textarea value={form.summary} onChange={(event) => setForm({...form,summary:event.target.value})} placeholder="프롬프트의 목적과 적용 범위를 입력하세요."/></label>
    <label>연결 요소<textarea value={form.dependencies || ""} onChange={(event) => setForm({...form,dependencies:event.target.value})} placeholder="예: 1차 공통 + 업종 프로필 + 금지 규칙"/></label>
    <label>1차 진단 규칙<textarea value={form.diagnosisRule} onChange={(event) => setForm({...form,diagnosisRule:event.target.value})} placeholder="사장님 고민 우선 반영, 데이터 근거 기반 진단, 원인 단정 금지 등"/></label>
    <label>1차→2차 전달 요약 규칙<textarea value={form.relayRule || ""} onChange={(event) => setForm({...form,relayRule:event.target.value})} placeholder="2차 실행 계획에 넘길 저장 데이터 기준"/></label>
    <label>2차 실행 계획 규칙<textarea value={form.planRule} onChange={(event) => setForm({...form,planRule:event.target.value})} placeholder="이번 달 실행 1개, 4주 실행 계획, 시스템 비교 항목 등"/></label>
    <label>출력 형식 프롬프트<textarea value={form.outputRule || ""} onChange={(event) => setForm({...form,outputRule:event.target.value})} placeholder="화면 표시용 섹션과 저장 데이터 형식"/></label>
    <label>금지 제안/금지 표현 규칙<textarea value={form.prohibitedRule || ""} onChange={(event) => setForm({...form,prohibitedRule:event.target.value})} placeholder="근거 없는 가격 변경, 할인, 광고비 증액, 원인 단정 금지"/></label>
    <label>재진단 프롬프트<textarea value={form.retestRule || ""} onChange={(event) => setForm({...form,retestRule:event.target.value})} placeholder="이미 실행한 항목 반복 제외 기준"/></label>
  </EditorShell>;
}

function InquiryEditor({ item, onClose, onSave }) {
  const answered = item.status === "답변 완료" && item.answer;
  const [status, setStatus] = useState(item.status === "접수" ? "처리 중" : item.status);
  const [answer, setAnswer] = useState(item.answer || "");
  if (answered) {
    return <div className="admin-modal-backdrop" onMouseDown={onClose}><section className="admin-modal admin-editor" onMouseDown={(event) => event.stopPropagation()}><div><div><small>{item.id} · {item.type}</small><h2>{item.title}</h2></div><button onClick={onClose}>×</button></div><div className="inquiry-detail"><span>{item.writer}</span><span>{item.email}</span><span>{item.createdAt}</span></div><p className="inquiry-body">{item.content}</p><div className="answered-box"><b>답변 내용</b><p>{item.answer}</p><small>등록일 2026.06.18 · 등록 관리자 admin · 처리 상태 {item.status}</small></div><div className="admin-editor-actions"><button className="admin-primary" onClick={onClose}>확인</button></div></section></div>;
  }
  return <div className="admin-modal-backdrop" onMouseDown={onClose}><section className="admin-modal admin-editor" onMouseDown={(event) => event.stopPropagation()}><div><div><small>{item.id} · {item.type}</small><h2>{item.title}</h2></div><button onClick={onClose}>×</button></div><div className="inquiry-detail"><span>{item.writer}</span><span>{item.email}</span><span>{item.createdAt}</span></div><p className="inquiry-body">{item.content}</p><label>처리 상태<select value={status} onChange={(event) => setStatus(event.target.value)}><option>접수</option><option>처리 중</option><option>답변 완료</option></select></label><label>관리자 답변<textarea value={answer} onChange={(event) => setAnswer(event.target.value)} placeholder="사용자에게 표시할 답변을 입력하세요."/></label><div className="admin-editor-actions"><button onClick={onClose}>취소</button><button className="admin-primary" onClick={() => { if (status === "답변 완료" && !answer.trim()) return alert("답변 완료 시 답변 내용을 입력하세요."); onSave(item.id,status,answer); }}>답변 등록</button></div></section></div>;
}

function EditorShell({ title, onClose, onSubmit, children }) { return <div className="admin-modal-backdrop" onMouseDown={onClose}><section className="admin-modal admin-editor" onMouseDown={(event) => event.stopPropagation()}><div><h2>{title}</h2><button onClick={onClose}>×</button></div>{children}<div className="admin-editor-actions"><button onClick={onClose}>취소</button><button className="admin-primary" onClick={onSubmit}>저장</button></div></section></div>; }
