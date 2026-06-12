import { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import PublicHeader from "./PublicHeader";
import {
  defaultInquiries,
  defaultNotices,
  ensureSharedContent,
  readStoredList,
  writeStoredList,
} from "./sharedContent";
import "./SupportPage.css";

const FAQS = [
  ["회원가입 전에도 문의할 수 있나요?", "네. 비회원도 답변 받을 이메일과 문의 조회용 비밀번호를 설정해 문의를 남길 수 있습니다."],
  ["비회원 문의 답변은 어디에서 확인하나요?", "고객센터·문의의 ‘내 문의’에서 문의할 때 입력한 이메일과 조회용 비밀번호를 입력하면 상태와 답변을 확인할 수 있습니다."],
  ["회원 문의는 어떻게 조회하나요?", "로그인 회원은 별도 비밀번호 입력 없이 현재 계정의 문의 내역을 확인할 수 있습니다."],
  ["사업장 데이터는 다른 사용자에게 공개되나요?", "장부·진단·실행 계획은 개인 관리 화면에만 표시합니다. 커뮤니티에는 사용자가 직접 작성한 닉네임과 게시글 정보만 노출합니다."],
  ["커뮤니티는 비회원도 볼 수 있나요?", "아니요. 커뮤니티는 로그인한 사용자만 접근할 수 있습니다. 공지사항과 고객센터·문의는 로그인 없이 이용할 수 있습니다."],
];

const SUPPORT_MENU = [
  { key: "write", label: "문의 남기기", description: "새 문의를 작성합니다." },
  { key: "faq", label: "자주 묻는 질문", description: "기본 이용 안내를 확인합니다." },
  { key: "mine", label: "내 문의", description: "문의 상태와 답변을 조회합니다." },
];

export default function SupportPage({ initialTab = "inquiry" }) {
  ensureSharedContent();
  const navigate = useNavigate();
  const location = useLocation();
  const isNoticesPage = initialTab === "notices";
  const fromCommunity = new URLSearchParams(location.search).get("from") === "community";
  const loggedIn = localStorage.getItem("restore-demo-login") === "true";
  const role = localStorage.getItem("restore-demo-role");
  const nickname = localStorage.getItem("restore-nickname") || "리본사장";
  const memberEmail = localStorage.getItem("restore-owner-email") || "kimsajang@restoreai.store";

  const [supportSection, setSupportSection] = useState("write");
  const [notices] = useState(() => readStoredList("restore-notices", defaultNotices));
  const [inquiries, setInquiries] = useState(() => readStoredList("restore-inquiries", defaultInquiries));
  const [selectedNotice, setSelectedNotice] = useState(null);
  const [lookupReady, setLookupReady] = useState(false);
  const [lookupMessage, setLookupMessage] = useState("");
  const [lookup, setLookup] = useState({ email: "", password: "" });
  const [form, setForm] = useState({
    type: loggedIn ? "서비스 이용" : "가입 전 문의",
    title: "",
    content: "",
    email: loggedIn ? memberEmail : "",
    password: "",
  });

  const myInquiries = useMemo(() => {
    if (loggedIn) {
      return inquiries.filter((item) => item.member && (item.writer === nickname || item.email === memberEmail));
    }
    if (!lookupReady) return [];
    return inquiries.filter((item) => (
      !item.member
      && item.email?.toLowerCase() === lookup.email.trim().toLowerCase()
      && item.accessPassword === lookup.password
    ));
  }, [inquiries, loggedIn, lookupReady, lookup.email, lookup.password, memberEmail, nickname]);

  const submitInquiry = (event) => {
    event.preventDefault();
    const email = form.email.trim().toLowerCase();
    if (!form.title.trim() || !form.content.trim() || !email) {
      alert("이메일, 제목과 문의 내용을 모두 입력하세요.");
      return;
    }
    if (!loggedIn && form.password.trim().length < 4) {
      alert("비회원 문의 조회용 비밀번호를 4자 이상 입력하세요.");
      return;
    }

    const newInquiry = {
      id: `INQ-${String(Date.now()).slice(-6)}`,
      type: form.type,
      title: form.title.trim(),
      content: form.content.trim(),
      writer: loggedIn ? nickname : "비회원",
      email,
      accessPassword: loggedIn ? "" : form.password,
      member: loggedIn,
      status: "접수",
      createdAt: new Date().toLocaleString("ko-KR", { hour12: false }),
      answer: "",
    };
    const next = [newInquiry, ...inquiries];
    setInquiries(next);
    writeStoredList("restore-inquiries", next);

    if (!loggedIn) {
      setLookup({ email, password: form.password });
      setLookupReady(true);
      setLookupMessage("방금 접수한 문의를 조회했습니다.");
    }
    setForm((prev) => ({ ...prev, title: "", content: "" }));
    setSupportSection("mine");
    alert("문의가 접수되었습니다.");
  };

  const searchGuestInquiries = (event) => {
    event.preventDefault();
    if (!lookup.email.trim() || !lookup.password) {
      setLookupReady(false);
      setLookupMessage("이메일과 문의 조회용 비밀번호를 입력하세요.");
      return;
    }
    const matched = inquiries.some((item) => (
      !item.member
      && item.email?.toLowerCase() === lookup.email.trim().toLowerCase()
      && item.accessPassword === lookup.password
    ));
    setLookupReady(true);
    setLookupMessage(matched ? "문의 내역을 확인했습니다." : "일치하는 문의가 없습니다. 이메일과 비밀번호를 확인하세요.");
  };

  if (isNoticesPage) {
    return (
      <div className="support-page">
        <PublicHeader activePage="notices" />
        <main className="support-main">
          <section className="support-hero">
            <span>re:store 공지사항</span>
            <h1>서비스 운영 소식을 확인하세요.</h1>
            <p>공지사항은 로그인 여부와 관계없이 확인할 수 있습니다.</p>
          </section>

          <section className="support-card notice-board">
            <div className="support-card-title">
              <div><small>공지사항</small><h2>전체 {notices.length}건</h2></div>
              <button onClick={() => navigate("/support")}>고객센터·문의</button>
            </div>
            <div className="notice-list">
              {[...notices].sort((a, b) => Number(b.pinned) - Number(a.pinned)).map((notice) => (
                <button key={notice.id} onClick={() => setSelectedNotice(notice)}>
                  <span>{notice.pinned ? "중요" : notice.scope}</span>
                  <div><b>{notice.title}</b><small>{notice.createdAt} · 노출 {notice.period}</small></div>
                  <em>보기 ›</em>
                </button>
              ))}
            </div>
          </section>
        </main>
        {selectedNotice && <NoticeModal notice={selectedNotice} onClose={() => setSelectedNotice(null)} />}
      </div>
    );
  }

  const activeMenu = SUPPORT_MENU.find((item) => item.key === supportSection) || SUPPORT_MENU[0];

  return (
    <div className="support-page">
      <PublicHeader activePage="support" />
      <main className="support-main">
        <section className="support-hero support-hero-row">
          <div>
            <span>re:store 고객센터·문의</span>
            <h1>{activeMenu.label}</h1>
            <p>{activeMenu.description} 회원과 비회원 모두 이용할 수 있습니다.</p>
          </div>
          {fromCommunity && loggedIn && (
            <button className="support-context-return" onClick={() => navigate("/community")}>커뮤니티로 돌아가기</button>
          )}
        </section>

        <div className="support-layout">
          <aside className="support-local-nav" aria-label="고객센터·문의 메뉴">
            <div className="support-local-title">
              <small>{loggedIn ? `${nickname}님` : "비회원 이용"}</small>
              <b>고객센터·문의</b>
            </div>
            {SUPPORT_MENU.map((item) => (
              <button
                key={item.key}
                className={supportSection === item.key ? "active" : ""}
                onClick={() => setSupportSection(item.key)}
              >
                <span>{item.label}</span>
                <small>{item.description}</small>
              </button>
            ))}
            <div className="support-local-note">
              <b>{loggedIn ? "회원 문의" : "비회원 문의"}</b>
              <p>{loggedIn ? "현재 로그인 계정으로 문의가 저장됩니다." : "문의 조회를 위해 이메일과 비밀번호를 기억해 주세요."}</p>
            </div>
          </aside>

          <section className="support-content-area">
            {supportSection === "write" && (
              <section className="support-card">
                <div className="support-card-title">
                  <div><small>문의 접수</small><h2>관리자에게 문의 남기기</h2></div>
                  <span>{loggedIn ? `${nickname}님` : "비회원 문의"}</span>
                </div>
                <form className="support-form" onSubmit={submitInquiry}>
                  <label>문의 유형
                    <select value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value })}>
                      <option>가입 전 문의</option><option>서비스 이용</option><option>결제·구독</option><option>장부·데이터 연동</option><option>AI 진단</option><option>커뮤니티 신고</option><option>기타</option>
                    </select>
                  </label>
                  <label>답변 받을 이메일
                    <input type="email" value={form.email} disabled={loggedIn} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="example@restoreai.store" />
                  </label>
                  {!loggedIn && (
                    <label>문의 조회용 비밀번호
                      <input type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} placeholder="4자 이상 입력하세요." />
                      <small className="support-field-help">회원가입 비밀번호가 아닌, 이 문의를 다시 조회할 때 사용할 비밀번호입니다.</small>
                    </label>
                  )}
                  <label>제목
                    <input value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="문의 제목을 입력하세요." />
                  </label>
                  <label>문의 내용
                    <textarea value={form.content} onChange={(event) => setForm({ ...form, content: event.target.value })} placeholder="확인이 필요한 상황과 화면을 자세히 적어주세요." />
                  </label>
                  <button type="submit">문의 접수</button>
                </form>
              </section>
            )}

            {supportSection === "faq" && (
              <section className="support-card faq-board">
                <div className="support-card-title"><div><small>빠른 안내</small><h2>자주 묻는 질문</h2></div><span>{FAQS.length}개</span></div>
                <div className="support-faq-list">
                  {FAQS.map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}
                </div>
              </section>
            )}

            {supportSection === "mine" && (
              <section className="support-card inquiry-board">
                <div className="support-card-title">
                  <div><small>문의 내역</small><h2>내 문의</h2></div>
                  <span>{loggedIn ? `${myInquiries.length}건` : lookupReady ? `${myInquiries.length}건` : "조회 전"}</span>
                </div>

                {!loggedIn && (
                  <form className="guest-lookup-form" onSubmit={searchGuestInquiries}>
                    <label>문의 이메일<input type="email" value={lookup.email} onChange={(event) => { setLookup({ ...lookup, email: event.target.value }); setLookupReady(false); }} placeholder="문의할 때 입력한 이메일" /></label>
                    <label>문의 조회용 비밀번호<input type="password" value={lookup.password} onChange={(event) => { setLookup({ ...lookup, password: event.target.value }); setLookupReady(false); }} placeholder="문의 조회용 비밀번호" /></label>
                    <button type="submit">내 문의 조회</button>
                  </form>
                )}

                {lookupMessage && !loggedIn && <p className={`lookup-message ${myInquiries.length ? "success" : ""}`}>{lookupMessage}</p>}

                <div className="inquiry-detail-list">
                  {(!loggedIn && !lookupReady) ? (
                    <div className="support-empty-state"><b>이메일과 비밀번호로 문의를 조회하세요.</b><p>비회원 문의는 문의 접수 시 설정한 조회용 비밀번호가 필요합니다.</p></div>
                  ) : myInquiries.length === 0 ? (
                    <div className="support-empty-state"><b>조회할 문의가 없습니다.</b><p>입력 정보를 확인하거나 새 문의를 남겨주세요.</p></div>
                  ) : myInquiries.map((item) => (
                    <details className="inquiry-detail" key={item.id}>
                      <summary>
                        <div><span>{item.type}</span><b>{item.title}</b><small>{item.createdAt} · {item.id}</small></div>
                        <em className={`inquiry-status ${item.status}`}>{item.status}</em>
                      </summary>
                      <div className="inquiry-detail-body">
                        <section><small>문의 내용</small><p>{item.content}</p></section>
                        <section className={item.answer ? "answered" : "waiting"}><small>관리자 답변</small><p>{item.answer || "관리자가 문의를 확인한 뒤 답변을 등록합니다."}</p></section>
                      </div>
                    </details>
                  ))}
                </div>
              </section>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

function NoticeModal({ notice, onClose }) {
  return (
    <div className="support-modal-backdrop" onMouseDown={onClose}>
      <article className="support-modal" onMouseDown={(event) => event.stopPropagation()}>
        <div><span>{notice.pinned ? "중요 공지" : notice.scope}</span><button onClick={onClose}>×</button></div>
        <h2>{notice.title}</h2>
        <small>{notice.createdAt} · {notice.period}</small>
        <p>{notice.content}</p>
        <button className="support-modal-confirm" onClick={onClose}>확인</button>
      </article>
    </div>
  );
}
