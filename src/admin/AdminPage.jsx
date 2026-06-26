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
import { clearAuthSession } from "../common/authSession";
import {
  AdminPromptManagement,
  BenefitEditor,
  DataTable,
  InquiryEditor,
  Kpi,
  Modal,
  NoticeEditor,
  PageTitle,
  Panel,
  PromptEditor,
  SimpleRows,
  Toolbar,
} from "./common/AdminPageComponents";

import {
  memberSeed,
  businessSeed,
  defaultPromptTemplates,
  diagnosisSeed,
  menuItems,
  adminBoardReportItems
} from "./common/adminPageMockData";
import { pointRows, pointSummary } from "./point/adminPointMockData";
export default function AdminPage() {
  ensureSharedContent();
  const navigate = useNavigate();
  const [page, setPage] = useState("dashboard");
  const [query, setQuery] = useState("");
  const [selectedMember, setSelectedMember] = useState(null);
  const [selectedMemberBusinessId, setSelectedMemberBusinessId] = useState(null);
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
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [selectedNotice, setSelectedNotice] = useState(null);
  const [selectedInquiry, setSelectedInquiry] = useState(null);
  const [boardItems, setBoardItems] = useState(adminBoardReportItems);

  const filteredMembers = useMemo(() => memberSeed.filter((item) =>
    !query || item.name.includes(query) || item.nickname.includes(query) || item.email.includes(query)
  ), [query]);

  const filteredBusinesses = useMemo(() => businessSeed.filter((item) =>
    !query || item.name.includes(query) || item.owner.includes(query)
  ), [query]);

  const logout = () => {
    clearAuthSession();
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

  const sortedNotices = useMemo(() => {
    return [...notices].sort((a, b) => {
      if (a.pinned === b.pinned) return new Date(b.createdAt) - new Date(a.createdAt);
      return a.pinned ? -1 : 1;
    });
  }, [notices]);

  const notificationCount = notices.length;

  const openNotice = (notice) => {
    setSelectedNotice(notice);
    setNotificationOpen(false);
  };

  const answerInquiry = (id, status, answer) => {
    const next = inquiries.map((item) => item.id === id ? { ...item, status, answer } : item);
    setInquiries(next);
    writeStoredList("restore-inquiries", next);
    setSelectedInquiry(null);
  };

  const maskEmail = (email = "") => {
    const [id = "", domain = ""] = email.split("@");
    return `${id.slice(0, 2)}***@${domain}`;
  };

  const getMemberBusinesses = (member) => businessSeed.filter((business) => business.owner === member.name);
  const getBusinessDiagnosisCount = (businessId) => diagnosisSeed.filter((diagnosis) => diagnosis.business === businessId).length;
  const getBusinessLastDiagnosis = (businessId) => diagnosisSeed.find((diagnosis) => diagnosis.business === businessId);
  const getMemberPointRows = (member) => pointRows.filter((row) => row.member === member.nickname || row.member === member.name);

  const updateReportAction = (id, status, action) => {
    setBoardItems((items) => items.map((item) => item.id === id ? { ...item, status, action } : item));
  };

  return (
    <div className="admin-app">
      <aside className="admin-sidebar">
        <button className="admin-brand" onClick={() => setPage("dashboard")}><span className="admin-brand-main">RE:STORE</span><span className="admin-brand-sub">ADMIN</span></button>
        <nav className="admin-nav">{menuItems.map(([key, label, icon]) => <button key={key} className={page === key ? "active" : ""} onClick={() => { setPage(key); setQuery(""); }}><span className="material-symbols-rounded">{icon}</span>{label}</button>)}</nav>
        <div className="admin-sidebar-bottom"><div><b>관리자</b><small>admin</small></div><button onClick={logout}>로그아웃</button></div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar"><div><b>서비스 운영 관리자</b><small>운영 데이터, 공개 콘텐츠와 사용자 활동을 관리합니다.</small></div><div className="admin-top-actions"><div className="admin-notification-wrap"><button className="admin-icon-button admin-bell-button" type="button" aria-label="관리자 알림" aria-expanded={notificationOpen} onClick={() => setNotificationOpen((prev) => !prev)}><AppIcon name="notifications" size={24} />{notificationCount > 0 && <span className="header-alert-dot" aria-hidden="true" />}</button>{notificationOpen && (<section className="admin-notification-popover notification-popover unified-notification-popover"><div className="notification-popover-head"><div><b>관리자 알림</b><small>최근 공지사항을 빠르게 확인하세요.</small></div></div><div className="notification-list">{sortedNotices.length === 0 ? (<div className="notification-empty-state"><b>등록된 알림이 없습니다.</b><small>공지사항을 추가하면 이곳에 표시됩니다.</small></div>) : sortedNotices.map((notice) => (<button key={notice.id} type="button" className="notification-list-item" onClick={() => openNotice(notice)}><span className="notification-dot" aria-hidden="true" /><span><b>{notice.title}</b><small>{notice.scope} · {notice.createdAt}</small><time>{notice.period || "상시"}</time></span></button>))}</div><div className="notification-popover-footer"><button type="button" onClick={() => { setNotificationOpen(false); setPage("notices"); }}>알림목록 보기</button></div></section>)}</div><button onClick={() => navigate("/support")}>고객센터 보기</button><button onClick={() => navigate("/community")}>커뮤니티 보기</button></div></header>

        <div className="admin-content">
          {page === "dashboard" && <>
            <PageTitle title="관리자 대시보드" subtitle="서비스 운영과 구독 현황을 한눈에 확인합니다." />
            <section className="admin-kpis six"><Kpi label="전체 회원" value="1,248명" note="이번 달 +84명" /><Kpi label="등록 사업장" value="1,536개" note="운영 중 1,492개" /><Kpi label="누적 충전" value={`${(pointSummary.totalCharged/10000).toLocaleString()}만원`} note="포인트 충전액" /><Kpi label="AI 진단 사용" value={`${pointSummary.diagnosisCount.toLocaleString()}회`} note="포인트 차감 기준" /><Kpi label="진단 차감 포인트" value={`${(pointSummary.usedForDiagnosis/10000).toLocaleString()}만원`} note="AI 진단 사용액" /><Kpi label="문의 처리 대기" value={`${inquiries.filter((item) => item.status !== "답변 완료").length}건`} note="우선 확인 필요" /></section>
            <div className="admin-grid two"><Panel title="최근 가입 회원"><SimpleRows rows={memberSeed.map((member) => [member.nickname, member.email, member.status])} /></Panel><Panel title="운영 바로가기"><div className="admin-quick-grid"><button onClick={() => setPage("notices")}>공지 등록</button><button onClick={() => setPage("benefits")}>지원 혜택 등록</button><button onClick={() => setPage("prompts")}>프롬프트 관리</button><button onClick={() => setPage("inquiries")}>문의 답변</button><button onClick={() => setPage("points")}>포인트 내역 확인</button></div></Panel></div>
          </>}

          {page === "members" && <>
            <PageTitle title="회원 관리" subtitle="회원 정보는 최소 항목만 확인하고, 등록 사업장 운영 정보 중심으로 조회합니다." />
            <Toolbar value={query} onChange={setQuery} placeholder="이름, 닉네임 또는 이메일 검색" />
            <Panel title={`회원 목록 ${filteredMembers.length}건`}>
              <div className="admin-list member-list">
                {filteredMembers.map((member) => {
                  const opened = selectedMember?.id === member.id;
                  const memberBusinesses = getMemberBusinesses(member);
                  const memberPointRows = getMemberPointRows(member);
                  return <article className={`admin-member-card ${opened ? "open" : ""}`} key={member.id}>
                    <div className="admin-list-row">
                      <div><b>{member.nickname}</b><small>{member.name} · {maskEmail(member.email)}</small></div>
                      <span>사업장 {member.businesses}개</span>
                      <span>{member.status}</span>
                      <span>{member.joinedAt}</span>
                      <button onClick={() => { setSelectedMember(opened ? null : member); setSelectedMemberBusinessId(null); }}>{opened ? "접기" : "상세 조회"}</button>
                    </div>
                    {opened && <div className="admin-member-expand">
                      <div className="admin-privacy-note">개인 연락처, 주소, 민감 정보는 표시하지 않고 서비스 운영에 필요한 사업장·포인트·진단 사용 정보만 표시합니다.</div>
                      <div className="admin-member-business-list">
                        {memberBusinesses.map((business) => {
                          const detailOpen = selectedMemberBusinessId === business.id;
                          const diagnosisCount = getBusinessDiagnosisCount(business.id);
                          const lastDiagnosis = getBusinessLastDiagnosis(business.id);
                          return <section className="admin-member-business" key={business.id}>
                            <div>
                              <b>{business.name}</b>
                              <small>{business.id} · {business.category} · {business.status}</small>
                            </div>
                            <button onClick={() => setSelectedMemberBusinessId(detailOpen ? null : business.id)}>{detailOpen ? "닫기" : "사업장 상세보기"}</button>
                            {detailOpen && <div className="admin-business-safe-detail">
                              <p><span>사업장 정보</span><b>{business.name} / {business.category} / {business.status}</b></p>
                              <p><span>포인트 정보</span><b>최근 잔여 {memberPointRows[0]?.balance || "내역 없음"}</b></p>
                              <p><span>AI 진단 횟수</span><b>{diagnosisCount}회</b></p>
                              <p><span>최근 진단</span><b>{lastDiagnosis ? `${lastDiagnosis.createdAt} · ${lastDiagnosis.purpose} · ${lastDiagnosis.score}점` : "진단 이력 없음"}</b></p>
                              <p><span>최근 포인트 내역</span><b>{memberPointRows[0] ? `${memberPointRows[0].at} · ${memberPointRows[0].type} ${memberPointRows[0].point}` : "포인트 내역 없음"}</b></p>
                            </div>}
                          </section>;
                        })}
                      </div>
                    </div>}
                  </article>;
                })}
              </div>
            </Panel>
          </>}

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

          {page === "board" && <>
            <PageTitle title="신고 관리" subtitle="게시글과 댓글 신고를 검토하고 관리자 조치를 남깁니다." />
            <section className="admin-kpis report-summary">
              <Kpi label="검토 필요" value={`${boardItems.filter((item) => item.status !== "처리 완료").length}건`} note="관리자 조치 필요" />
              <Kpi label="중복 신고" value={`${boardItems.filter((item) => item.reports > 1).length}건`} note="동일 대상 반복 신고" />
              <Kpi label="처리 완료" value={`${boardItems.filter((item) => item.status === "처리 완료").length}건`} note="조치 완료" />
            </section>
            <Panel title="게시글/댓글 신고 목록">
              <div className="admin-report-list">
                {boardItems.map((item) => <article key={item.id}>
                  <div><span>{item.targetType || (item.id.startsWith("COMMENT") ? "댓글" : "게시글")}</span><b>{item.title}</b><small>{item.id} · 신고 {item.reports}건 · {item.createdAt || "2026.06.11"}</small></div>
                  <p><b>신고자</b>{item.reporter || "-"}</p>
                  <p><b>신고 사유</b>{item.reason || "확인 필요"}</p>
                  <em className={`admin-status ${item.status}`}>{item.status}</em>
                  <div className="admin-report-actions">
                    <button onClick={() => updateReportAction(item.id, "처리 완료", "숨김 처리")}>숨김</button>
                    <button onClick={() => updateReportAction(item.id, "처리 완료", "삭제 처리")}>삭제</button>
                    <button onClick={() => updateReportAction(item.id, "처리 완료", "반려")}>반려</button>
                    <button className="danger" onClick={() => updateReportAction(item.id, "처리 완료", "사용자 제재")}>제재</button>
                  </div>
                  <strong>{item.action || "미조치"}</strong>
                </article>)}
              </div>
            </Panel>
          </>}
        </div>
      </main>
      {selectedBusiness && <Modal title="사업장 상세" onClose={() => setSelectedBusiness(null)} rows={[["사업장 ID", selectedBusiness.id], ["사업장명", selectedBusiness.name], ["대표자", selectedBusiness.owner], ["업종", selectedBusiness.category], ["상태", selectedBusiness.status], ["홍보 SNS", selectedBusiness.snsUrl]]} />}
      {selectedNotice && (
        <Modal
          title={selectedNotice.title}
          onClose={() => setSelectedNotice(null)}
          rows={[["노출 범위", selectedNotice.scope], ["작성일", selectedNotice.createdAt], ["기간", selectedNotice.period || "상시"], ["상세 내용", selectedNotice.content || "내용이 없습니다."]]}
        />
      )}
      {contentModal?.type === "notice" && <NoticeEditor item={contentModal.item} onClose={() => setContentModal(null)} onSave={saveNotice} />}
      {contentModal?.type === "benefit" && <BenefitEditor item={contentModal.item} onClose={() => setContentModal(null)} onSave={saveBenefit} />}
      {contentModal?.type === "prompt" && <PromptEditor item={contentModal.item} onClose={() => setContentModal(null)} onSave={savePromptTemplate} />}
      {selectedInquiry && <InquiryEditor item={selectedInquiry} onClose={() => setSelectedInquiry(null)} onSave={answerInquiry} />}
    </div>
  );
}
