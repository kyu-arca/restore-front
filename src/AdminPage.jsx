import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./AdminPage.css";

const memberSeed = [
  { id: "MEM-001", name: "김사장", email: "kimsajang@restore.kr", businesses: 2, status: "정상", joinedAt: "2025.01.12" },
  { id: "MEM-002", name: "이사장", email: "lee@restore.kr", businesses: 1, status: "정상", joinedAt: "2025.02.03" },
  { id: "MEM-003", name: "박대표", email: "park@restore.kr", businesses: 3, status: "휴면", joinedAt: "2025.03.10" },
];

const businessSeed = [
  { id: "BIZ-001", name: "리본카페 성수점", owner: "김사장", category: "커피전문점", status: "운영 중" },
  { id: "BIZ-002", name: "리본카페 건대점", owner: "김사장", category: "커피전문점", status: "운영 중" },
  { id: "BIZ-003", name: "서울꽃집", owner: "이사장", category: "화훼업", status: "운영 중" },
];

const diagnosisSeed = [
  { id: "DIA-20250502-001", business: "BIZ-001", owner: "김사장", purpose: "매출 감소", score: 72, version: "v1.3", createdAt: "2025.05.02 14:32" },
  { id: "DIA-20250418-002", business: "BIZ-003", owner: "이사장", purpose: "원가 부담", score: 62, version: "v1.3", createdAt: "2025.04.18 10:21" },
  { id: "DIA-20250405-003", business: "BIZ-002", owner: "김사장", purpose: "종합 진단", score: 71, version: "v1.2", createdAt: "2025.04.05 09:17" },
];

const noticeSeed = [
  { id: "NOT-001", title: "서비스 점검 안내", scope: "전체", pinned: true, createdAt: "2025.05.01" },
  { id: "NOT-002", title: "AI 진단 기능 업데이트", scope: "사장님", pinned: false, createdAt: "2025.04.25" },
];

const benefitSeed = [
  { id: "BEN-001", title: "소상공인 디지털 전환 지원", category: "전 업종", region: "서울", period: "2025.05.01 ~ 2025.06.30", status: "접수 중" },
  { id: "BEN-002", title: "전통시장 경영개선 지원", category: "소매업", region: "전국", period: "2025.04.01 ~ 2025.05.31", status: "마감 임박" },
];

const menuItems = [
  ["dashboard", "대시보드", "▦"],
  ["members", "회원 관리", "◉"],
  ["businesses", "사업장 관리", "▣"],
  ["diagnoses", "AI 진단 관리", "✦"],
  ["notices", "공지사항 관리", "▤"],
  ["benefits", "정부 지원 혜택", "◇"],
  ["board", "게시판 관리", "☷"],
];

export default function AdminPage() {
  const navigate = useNavigate();
  const [page, setPage] = useState("dashboard");
  const [query, setQuery] = useState("");
  const [selectedMember, setSelectedMember] = useState(null);
  const [selectedBusiness, setSelectedBusiness] = useState(null);
  const [notices, setNotices] = useState(noticeSeed);
  const [benefits, setBenefits] = useState(benefitSeed);
  const [boardItems, setBoardItems] = useState([
    { id: "POST-101", title: "광고성 게시글 신고", status: "검토 필요", reports: 3 },
    { id: "COMMENT-77", title: "욕설 포함 댓글", status: "처리 대기", reports: 2 },
    { id: "POST-98", title: "중복 게시글", status: "처리 완료", reports: 4 },
  ]);

  const filteredMembers = useMemo(() => memberSeed.filter((item) =>
    !query || item.name.includes(query) || item.email.includes(query)
  ), [query]);

  const filteredBusinesses = useMemo(() => businessSeed.filter((item) =>
    !query || item.name.includes(query) || item.owner.includes(query)
  ), [query]);

  const logout = () => {
    localStorage.removeItem("restore-demo-login");
    localStorage.removeItem("restore-demo-role");
    navigate("/login", { replace: true });
  };

  return (
    <div className="admin-app">
      <aside className="admin-sidebar">
        <button className="admin-brand" onClick={() => setPage("dashboard")}>re:store<span>ADMIN</span></button>
        <nav className="admin-nav">
          {menuItems.map(([key, label, icon]) => (
            <button key={key} className={page === key ? "active" : ""} onClick={() => { setPage(key); setQuery(""); }}>
              <span>{icon}</span>{label}
            </button>
          ))}
        </nav>
        <div className="admin-sidebar-bottom">
          <div><b>관리자</b><small>admin</small></div>
          <button onClick={logout}>로그아웃</button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <div><b>서비스 운영 관리자</b><small>운영 데이터와 사용자 활동을 관리합니다.</small></div>
          <button onClick={() => navigate("/community")}>커뮤니티 보기</button>
        </header>

        <div className="admin-content">
          {page === "dashboard" && <>
            <PageTitle title="관리자 대시보드" subtitle="서비스 운영 현황을 한눈에 확인합니다." />
            <section className="admin-kpis">
              <Kpi label="전체 회원" value="1,248명" note="이번 달 +84명" />
              <Kpi label="등록 사업장" value="1,536개" note="운영 중 1,492개" />
              <Kpi label="AI 진단 생성" value="3,842건" note="오늘 47건" />
              <Kpi label="신고 검토 대기" value="5건" note="우선 처리 필요" />
            </section>
            <div className="admin-grid two">
              <Panel title="최근 가입 회원"><SimpleRows rows={memberSeed.map(m => [m.name, m.email, m.status])} /></Panel>
              <Panel title="최근 AI 진단"><SimpleRows rows={diagnosisSeed.map(d => [d.createdAt, d.purpose, `${d.score}점`])} /></Panel>
            </div>
          </>}

          {page === "members" && <>
            <PageTitle title="회원 관리" subtitle="회원 목록을 조회하고 계정과 사업장 정보를 확인합니다." />
            <Toolbar value={query} onChange={setQuery} placeholder="이름 또는 이메일 검색" />
            <Panel title={`회원 목록 ${filteredMembers.length}건`}>
              <div className="admin-list">
                {filteredMembers.map(member => <div className="admin-list-row" key={member.id}>
                  <div><b>{member.name}</b><small>{member.email}</small></div>
                  <span>사업장 {member.businesses}개</span><span>{member.status}</span><span>{member.joinedAt}</span>
                  <button onClick={() => setSelectedMember(member)}>상세 조회</button>
                </div>)}
              </div>
            </Panel>
          </>}

          {page === "businesses" && <>
            <PageTitle title="사업장 관리" subtitle="등록된 사업장과 운영 상태를 확인합니다." />
            <Toolbar value={query} onChange={setQuery} placeholder="사업장명 또는 대표자 검색" />
            <Panel title={`사업장 목록 ${filteredBusinesses.length}건`}>
              <div className="admin-list">
                {filteredBusinesses.map(item => <div className="admin-list-row" key={item.id}>
                  <div><b>{item.name}</b><small>{item.id}</small></div>
                  <span>{item.owner}</span><span>{item.category}</span><span>{item.status}</span>
                  <button onClick={() => setSelectedBusiness(item)}>상세 조회</button>
                </div>)}
              </div>
            </Panel>
          </>}

          {page === "diagnoses" && <>
            <PageTitle title="AI 진단 관리" subtitle="진단 이력과 프롬프트 버전을 조회합니다." />
            <Toolbar value={query} onChange={setQuery} placeholder="사업장 번호 또는 회원명 검색" />
            <Panel title="AI 진단 이력">
              <DataTable headers={["진단 ID", "생성일", "사업장", "회원", "목적", "점수", "프롬프트"]} rows={diagnosisSeed.filter(d => !query || d.business.includes(query) || d.owner.includes(query)).map(d => [d.id, d.createdAt, d.business, d.owner, d.purpose, `${d.score}점`, d.version])} />
            </Panel>
          </>}

          {page === "notices" && <>
            <PageTitle title="공지사항 관리" subtitle="공지사항의 노출 범위와 고정 여부를 관리합니다." />
            <Panel title="공지사항 목록" action={<button className="admin-primary" onClick={() => setNotices(prev => [...prev, { id:`NOT-${prev.length+1}`, title:"새 공지사항", scope:"전체", pinned:false, createdAt:"2025.05.10" }])}>공지 등록</button>}>
              <DataTable headers={["제목", "노출 범위", "고정", "등록일", "관리"]} rows={notices.map(n => [n.title, n.scope, n.pinned ? "상단 고정" : "일반", n.createdAt, <button key={n.id} onClick={() => setNotices(prev => prev.filter(item => item.id !== n.id))}>삭제</button>])} />
            </Panel>
          </>}

          {page === "benefits" && <>
            <PageTitle title="정부 지원 혜택 관리" subtitle="지원 혜택의 지역, 업종과 신청 기간을 관리합니다." />
            <Panel title="지원 혜택 목록" action={<button className="admin-primary" onClick={() => setBenefits(prev => [...prev, { id:`BEN-${prev.length+1}`, title:"신규 지원 혜택", category:"전 업종", region:"전국", period:"2025.06.01 ~ 2025.07.31", status:"예정" }])}>혜택 등록</button>}>
              <DataTable headers={["혜택명", "대상 업종", "지역", "신청 기간", "상태"]} rows={benefits.map(b => [b.title, b.category, b.region, b.period, b.status])} />
            </Panel>
          </>}

          {page === "board" && <>
            <PageTitle title="게시판 관리" subtitle="신고된 게시글과 댓글을 검토하고 처리합니다." />
            <Panel title="신고 및 검토 목록">
              <div className="admin-list">
                {boardItems.map(item => <div className="admin-list-row" key={item.id}>
                  <div><b>{item.title}</b><small>{item.id}</small></div>
                  <span>{item.status}</span><span>신고 {item.reports}건</span><span>2025.05.10</span>
                  <button disabled={item.status === "처리 완료"} onClick={() => setBoardItems(prev => prev.map(row => row.id === item.id ? {...row, status:"처리 완료"} : row))}>처리</button>
                </div>)}
              </div>
            </Panel>
          </>}
        </div>
      </main>

      {selectedMember && <Modal title="회원 상세" onClose={() => setSelectedMember(null)} rows={[["회원 ID", selectedMember.id], ["이름", selectedMember.name], ["이메일", selectedMember.email], ["상태", selectedMember.status], ["가입일", selectedMember.joinedAt]]} />}
      {selectedBusiness && <Modal title="사업장 상세" onClose={() => setSelectedBusiness(null)} rows={[["사업장 ID", selectedBusiness.id], ["사업장명", selectedBusiness.name], ["대표자", selectedBusiness.owner], ["업종", selectedBusiness.category], ["상태", selectedBusiness.status]]} />}
    </div>
  );
}

function PageTitle({ title, subtitle }) { return <div className="admin-page-title"><h1>{title}</h1><p>{subtitle}</p></div>; }
function Kpi({ label, value, note }) { return <article className="admin-kpi"><small>{label}</small><strong>{value}</strong><span>{note}</span></article>; }
function Panel({ title, action, children }) { return <section className="admin-panel"><div className="admin-panel-head"><h3>{title}</h3>{action}</div>{children}</section>; }
function Toolbar({ value, onChange, placeholder }) { return <section className="admin-toolbar"><input value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}/><select><option>전체 상태</option><option>정상</option><option>휴면</option></select><select><option>최신순</option><option>이름순</option></select><button>검색</button></section>; }
function SimpleRows({ rows }) { return <div className="simple-rows">{rows.map((row,index) => <div key={index}>{row.map((cell,i) => <span key={i}>{cell}</span>)}</div>)}</div>; }
function DataTable({ headers, rows }) { return <div className="admin-table"><div className="admin-table-row head">{headers.map(h => <span key={h}>{h}</span>)}</div>{rows.map((row,index) => <div className="admin-table-row" key={index}>{row.map((cell,i) => <span key={i}>{cell}</span>)}</div>)}</div>; }
function Modal({ title, rows, onClose }) { return <div className="admin-modal-backdrop" onMouseDown={onClose}><section className="admin-modal" onMouseDown={e => e.stopPropagation()}><div><h2>{title}</h2><button onClick={onClose}>×</button></div>{rows.map(([label,value]) => <p key={label}><span>{label}</span><b>{value}</b></p>)}<button className="admin-primary" onClick={onClose}>확인</button></section></div>; }
