import { useMemo, useState } from "react";
import { useNavigate } from "react-router";
import {
  defaultBenefits,
  defaultInquiries,
  defaultNotices,
  ensureSharedContent,
  readStoredList,
  writeStoredList,
} from "./sharedContent";
import "./AdminPage.css";

const memberSeed = [
  { id: "MEM-001", name: "김사장", nickname:"리본사장", email: "kimsajang@restoreai.store", businesses: 2, status: "정상", joinedAt: "2025.01.12" },
  { id: "MEM-002", name: "이사장", nickname:"꽃길대표", email: "lee@restoreai.store", businesses: 1, status: "정상", joinedAt: "2025.02.03" },
  { id: "MEM-003", name: "박대표", nickname:"살롱봄", email: "park@restoreai.store", businesses: 3, status: "휴면", joinedAt: "2025.03.10" },
];

const businessSeed = [
  { id: "BIZ-001", name: "리본카페 성수점", owner: "김사장", category: "커피전문점", status: "운영 중", snsUrl:"https://instagram.com/ribboncafe" },
  { id: "BIZ-002", name: "리본카페 건대점", owner: "김사장", category: "커피전문점", status: "운영 중", snsUrl:"https://instagram.com/ribboncafe_k" },
  { id: "BIZ-003", name: "서울꽃집", owner: "이사장", category: "화훼업", status: "운영 중", snsUrl:"https://instagram.com/seoulflower" },
];

const diagnosisSeed = [
  { id: "DIA-20250502-001", business: "BIZ-001", owner: "김사장", purpose: "매출 감소", score: 72, version: "v1.3", createdAt: "2025.05.02 14:32" },
  { id: "DIA-20250418-002", business: "BIZ-003", owner: "이사장", purpose: "원가 부담", score: 62, version: "v1.3", createdAt: "2025.04.18 10:21" },
  { id: "DIA-20250405-003", business: "BIZ-002", owner: "김사장", purpose: "종합 진단", score: 71, version: "v1.2", createdAt: "2025.04.05 09:17" },
];

const subscriptionSummary = {
  active: 936,
  paidRate: "75.0%",
  averageRetention: "7.4개월",
  monthlyRevenue: 31840000,
  accumulatedRevenue: 286520000,
  refundAmount: 1240000,
};

const subscriptionRows = [
  { id:"SUB-001", member:"리본사장", plan:"12개월", amount:299000, status:"구독중", start:"2025.12.01", end:"2026.11.30", retained:"7개월" },
  { id:"SUB-002", member:"꽃길대표", plan:"6개월", amount:159000, status:"구독중", start:"2026.02.15", end:"2026.08.14", retained:"4개월" },
  { id:"SUB-003", member:"살롱봄", plan:"3개월", amount:79000, status:"만료", start:"2026.01.01", end:"2026.03.31", retained:"3개월" },
  { id:"SUB-004", member:"성수밥상", plan:"1개월", amount:29000, status:"구독중", start:"2026.06.01", end:"2026.06.30", retained:"1개월" },
  { id:"SUB-005", member:"문구사장", plan:"6개월", amount:159000, status:"구독취소", start:"2026.03.10", end:"2026.05.19", retained:"2.3개월" },
];

const monthlyRevenue = [
  ["1월", 21.4], ["2월", 23.8], ["3월", 25.9], ["4월", 27.6], ["5월", 30.1], ["6월", 31.84],
];

const menuItems = [
  ["dashboard", "대시보드", "▦"],
  ["members", "회원 관리", "◉"],
  ["businesses", "사업장 관리", "▣"],
  ["diagnoses", "AI 진단 관리", "✦"],
  ["subscriptions", "구독·매출", "₩"],
  ["notices", "공지사항 관리", "▤"],
  ["benefits", "정부 지원 혜택", "◇"],
  ["inquiries", "고객 문의", "?"],
  ["board", "게시판 관리", "☷"],
];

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
  const [contentModal, setContentModal] = useState(null);
  const [selectedInquiry, setSelectedInquiry] = useState(null);
  const [boardItems, setBoardItems] = useState([
    { id: "POST-101", title: "광고성 게시글 신고", status: "검토 필요", reports: 3 },
    { id: "COMMENT-77", title: "욕설 포함 댓글", status: "처리 대기", reports: 2 },
    { id: "POST-98", title: "중복 게시글", status: "처리 완료", reports: 4 },
  ]);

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

  const answerInquiry = (id, status, answer) => {
    const next = inquiries.map((item) => item.id === id ? { ...item, status, answer } : item);
    setInquiries(next);
    writeStoredList("restore-inquiries", next);
    setSelectedInquiry(null);
  };

  return (
    <div className="admin-app">
      <aside className="admin-sidebar">
        <button className="admin-brand" onClick={() => setPage("dashboard")}>re:store<span>ADMIN</span></button>
        <nav className="admin-nav">{menuItems.map(([key, label, icon]) => <button key={key} className={page === key ? "active" : ""} onClick={() => { setPage(key); setQuery(""); }}><span>{icon}</span>{label}</button>)}</nav>
        <div className="admin-sidebar-bottom"><div><b>관리자</b><small>admin</small></div><button onClick={logout}>로그아웃</button></div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar"><div><b>서비스 운영 관리자</b><small>운영 데이터, 공개 콘텐츠와 사용자 활동을 관리합니다.</small></div><div className="admin-top-actions"><button onClick={() => navigate("/support")}>고객센터·문의 보기</button><button onClick={() => navigate("/community")}>커뮤니티 보기</button></div></header>

        <div className="admin-content">
          {page === "dashboard" && <>
            <PageTitle title="관리자 대시보드" subtitle="서비스 운영과 구독 현황을 한눈에 확인합니다." />
            <section className="admin-kpis six"><Kpi label="전체 회원" value="1,248명" note="이번 달 +84명" /><Kpi label="등록 사업장" value="1,536개" note="운영 중 1,492개" /><Kpi label="유료 구독" value={`${subscriptionSummary.active.toLocaleString()}건`} note={`전환율 ${subscriptionSummary.paidRate}`} /><Kpi label="이번 달 구독 매출" value={`${(subscriptionSummary.monthlyRevenue/10000).toLocaleString()}만원`} note="전월 대비 +5.8%" /><Kpi label="평균 구독 유지" value={subscriptionSummary.averageRetention} note="해지·만료 포함" /><Kpi label="문의 처리 대기" value={`${inquiries.filter((item) => item.status !== "답변 완료").length}건`} note="우선 확인 필요" /></section>
            <div className="admin-grid two"><Panel title="최근 가입 회원"><SimpleRows rows={memberSeed.map((member) => [member.nickname, member.email, member.status])} /></Panel><Panel title="운영 바로가기"><div className="admin-quick-grid"><button onClick={() => setPage("notices")}>공지 등록</button><button onClick={() => setPage("benefits")}>지원 혜택 등록</button><button onClick={() => setPage("inquiries")}>문의 답변</button><button onClick={() => setPage("subscriptions")}>구독 매출 확인</button></div></Panel></div>
          </>}

          {page === "members" && <><PageTitle title="회원 관리" subtitle="이름, 닉네임과 사업장 정보를 확인합니다." /><Toolbar value={query} onChange={setQuery} placeholder="이름, 닉네임 또는 이메일 검색" /><Panel title={`회원 목록 ${filteredMembers.length}건`}><div className="admin-list">{filteredMembers.map((member) => <div className="admin-list-row" key={member.id}><div><b>{member.nickname}</b><small>{member.name} · {member.email}</small></div><span>사업장 {member.businesses}개</span><span>{member.status}</span><span>{member.joinedAt}</span><button onClick={() => setSelectedMember(member)}>상세 조회</button></div>)}</div></Panel></>}

          {page === "businesses" && <><PageTitle title="사업장 관리" subtitle="등록된 사업장과 홍보용 SNS 정보를 확인합니다." /><Toolbar value={query} onChange={setQuery} placeholder="사업장명 또는 대표자 검색" /><Panel title={`사업장 목록 ${filteredBusinesses.length}건`}><div className="admin-list">{filteredBusinesses.map((item) => <div className="admin-list-row" key={item.id}><div><b>{item.name}</b><small>{item.id}</small></div><span>{item.owner}</span><span>{item.category}</span><span>{item.status}</span><button onClick={() => setSelectedBusiness(item)}>상세 조회</button></div>)}</div></Panel></>}

          {page === "diagnoses" && <><PageTitle title="AI 진단 관리" subtitle="진단 이력과 AI 응답 점수를 조회합니다." /><Toolbar value={query} onChange={setQuery} placeholder="사업장 번호 또는 회원명 검색" /><Panel title="AI 진단 이력"><DataTable headers={["진단 ID", "생성일", "사업장", "회원", "목적", "AI 점수", "프롬프트"]} rows={diagnosisSeed.filter((item) => !query || item.business.includes(query) || item.owner.includes(query)).map((item) => [item.id, item.createdAt, item.business, item.owner, item.purpose, `${item.score}점`, item.version])} /></Panel></>}

          {page === "subscriptions" && <><PageTitle title="구독·매출 관리" subtitle="구독자 수, 평균 유지 기간과 플랫폼 매출을 확인합니다." /><section className="admin-kpis"><Kpi label="활성 구독" value={`${subscriptionSummary.active.toLocaleString()}건`} note="전체 회원의 75.0%" /><Kpi label="평균 구독 유지" value={subscriptionSummary.averageRetention} note="활성·종료 구독 기준" /><Kpi label="이번 달 결제 매출" value={`${subscriptionSummary.monthlyRevenue.toLocaleString()}원`} note="환불 전 승인 금액" /><Kpi label="누적 구독 매출" value={`${subscriptionSummary.accumulatedRevenue.toLocaleString()}원`} note={`누적 환불 ${subscriptionSummary.refundAmount.toLocaleString()}원`} /></section><div className="admin-grid revenue-grid"><Panel title="최근 6개월 구독 매출"><div className="revenue-chart">{monthlyRevenue.map(([month,value]) => <div key={month}><span style={{height:`${Math.round(value/35*100)}%`}}><em>{value.toFixed(1)}</em></span><small>{month}</small></div>)}</div><p className="chart-caption">단위: 백만원 · 결제 승인액 기준</p></Panel><Panel title="요금제 구성"><div className="plan-share"><div><span>12개월</span><b>38%</b></div><div><span>6개월</span><b>31%</b></div><div><span>3개월</span><b>21%</b></div><div><span>1개월</span><b>10%</b></div></div></Panel></div><Panel title="최근 구독 내역"><DataTable headers={["구독 ID","닉네임","상품","결제 금액","상태","시작일","종료일","유지 기간"]} rows={subscriptionRows.map((item) => [item.id,item.member,item.plan,`${item.amount.toLocaleString()}원`,item.status,item.start,item.end,item.retained])} /></Panel></>}

          {page === "notices" && <><PageTitle title="공지사항 관리" subtitle="커뮤니티와 비회원 공지 화면에 노출할 글을 관리합니다." /><Panel title={`공지사항 ${notices.length}건`} action={<button className="admin-primary" onClick={() => setContentModal({ type:"notice", item:null })}>공지 등록</button>}><div className="admin-content-list">{notices.map((notice) => <article key={notice.id}><div><span>{notice.pinned ? "상단 고정" : notice.scope}</span><h3>{notice.title}</h3><p>{notice.content}</p><small>{notice.createdAt} · {notice.period}</small></div><div><button onClick={() => setContentModal({ type:"notice", item:notice })}>수정</button><button className="danger" onClick={() => deleteNotice(notice.id)}>삭제</button></div></article>)}</div></Panel></>}

          {page === "benefits" && <><PageTitle title="정부 지원 혜택 관리" subtitle="커뮤니티에 게시할 혜택을 등록하고 수정합니다." /><Panel title={`지원 혜택 ${benefits.length}건`} action={<button className="admin-primary" onClick={() => setContentModal({ type:"benefit", item:null })}>혜택 등록</button>}><div className="admin-content-list">{benefits.map((benefit) => <article key={benefit.id}><div><span>{benefit.status}</span><h3>{benefit.title}</h3><p>{benefit.summary}</p><small>{benefit.category} · {benefit.region} · {benefit.period}</small></div><div><button onClick={() => setContentModal({ type:"benefit", item:benefit })}>수정</button><button className="danger" onClick={() => deleteBenefit(benefit.id)}>삭제</button></div></article>)}</div></Panel></>}

          {page === "inquiries" && <><PageTitle title="고객 문의 관리" subtitle="비회원과 회원이 남긴 문의를 확인하고 답변합니다." /><section className="admin-kpis"><Kpi label="전체 문의" value={`${inquiries.length}건`} note="저장된 문의" /><Kpi label="신규 접수" value={`${inquiries.filter((item) => item.status === "접수").length}건`} note="답변 필요" /><Kpi label="처리 중" value={`${inquiries.filter((item) => item.status === "처리 중").length}건`} note="담당자 확인 중" /><Kpi label="답변 완료" value={`${inquiries.filter((item) => item.status === "답변 완료").length}건`} note="사용자 확인 가능" /></section><Panel title="문의 목록"><div className="admin-inquiry-list">{inquiries.map((item) => <article key={item.id}><div><span>{item.member ? "회원" : "비회원"}</span><b>{item.title}</b><small>{item.writer} · {item.email} · {item.createdAt}</small></div><p>{item.content}</p><em className={`admin-status ${item.status}`}>{item.status}</em><button onClick={() => setSelectedInquiry(item)}>확인·답변</button></article>)}</div></Panel></>}

          {page === "board" && <><PageTitle title="게시판 관리" subtitle="신고된 게시글과 댓글을 검토하고 처리합니다." /><Panel title="신고 및 검토 목록"><div className="admin-list">{boardItems.map((item) => <div className="admin-list-row" key={item.id}><div><b>{item.title}</b><small>{item.id}</small></div><span>{item.status}</span><span>신고 {item.reports}건</span><span>2026.06.11</span><button disabled={item.status === "처리 완료"} onClick={() => setBoardItems((prev) => prev.map((row) => row.id === item.id ? {...row, status:"처리 완료"} : row))}>처리</button></div>)}</div></Panel></>}
        </div>
      </main>

      {selectedMember && <Modal title="회원 상세" onClose={() => setSelectedMember(null)} rows={[["회원 ID", selectedMember.id], ["이름", selectedMember.name], ["닉네임", selectedMember.nickname], ["이메일", selectedMember.email], ["상태", selectedMember.status], ["가입일", selectedMember.joinedAt]]} />}
      {selectedBusiness && <Modal title="사업장 상세" onClose={() => setSelectedBusiness(null)} rows={[["사업장 ID", selectedBusiness.id], ["사업장명", selectedBusiness.name], ["대표자", selectedBusiness.owner], ["업종", selectedBusiness.category], ["상태", selectedBusiness.status], ["홍보 SNS", selectedBusiness.snsUrl]]} />}
      {contentModal?.type === "notice" && <NoticeEditor item={contentModal.item} onClose={() => setContentModal(null)} onSave={saveNotice} />}
      {contentModal?.type === "benefit" && <BenefitEditor item={contentModal.item} onClose={() => setContentModal(null)} onSave={saveBenefit} />}
      {selectedInquiry && <InquiryEditor item={selectedInquiry} onClose={() => setSelectedInquiry(null)} onSave={answerInquiry} />}
    </div>
  );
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

function InquiryEditor({ item, onClose, onSave }) {
  const [status, setStatus] = useState(item.status === "접수" ? "처리 중" : item.status);
  const [answer, setAnswer] = useState(item.answer || "");
  return <div className="admin-modal-backdrop" onMouseDown={onClose}><section className="admin-modal admin-editor" onMouseDown={(event) => event.stopPropagation()}><div><div><small>{item.id} · {item.type}</small><h2>{item.title}</h2></div><button onClick={onClose}>×</button></div><div className="inquiry-detail"><span>{item.writer}</span><span>{item.email}</span><span>{item.createdAt}</span></div><p className="inquiry-body">{item.content}</p><label>처리 상태<select value={status} onChange={(event) => setStatus(event.target.value)}><option>접수</option><option>처리 중</option><option>답변 완료</option></select></label><label>관리자 답변<textarea value={answer} onChange={(event) => setAnswer(event.target.value)} placeholder="사용자에게 표시할 답변을 입력하세요."/></label><div className="admin-editor-actions"><button onClick={onClose}>취소</button><button className="admin-primary" onClick={() => { if (status === "답변 완료" && !answer.trim()) return alert("답변 완료 시 답변 내용을 입력하세요."); onSave(item.id,status,answer); }}>저장</button></div></section></div>;
}

function EditorShell({ title, onClose, onSubmit, children }) { return <div className="admin-modal-backdrop" onMouseDown={onClose}><section className="admin-modal admin-editor" onMouseDown={(event) => event.stopPropagation()}><div><h2>{title}</h2><button onClick={onClose}>×</button></div>{children}<div className="admin-editor-actions"><button onClick={onClose}>취소</button><button className="admin-primary" onClick={onSubmit}>저장</button></div></section></div>; }
