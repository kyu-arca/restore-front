import { useMemo, useState } from "react";
import { format } from "date-fns";
import { ko } from "date-fns/locale";
import { useLocation, useNavigate } from "react-router";
import PublicHeader from "../PublicHeader";
import {
  defaultInquiries,
  ensureSharedContent,
  readStoredList,
  writeStoredList,
} from "../sharedContent";
import "../../styles/landing/SupportPage.css";
import { supportFaqs, supportMenu } from "./supportMockData";
import { getAuthSession } from "../../common/authSession";


export default function SupportPage({ initialTab = "inquiry" }) {
  ensureSharedContent();
  const navigate = useNavigate();
  const location = useLocation();
  const auth = useAuth();
  const normalizedInitialTab = ["write", "faq", "mine"].includes(initialTab) ? initialTab : "write";
  const fromCommunity = new URLSearchParams(location.search).get("from") === "community";
  const session = getAuthSession();
  const loggedIn = session.isLoggedIn;
  const nickname = session.nickname || "리본사장";
  const memberEmail = session.ownerEmail || "kimsajang@restoreai.store";

  const [supportSection, setSupportSection] = useState(normalizedInitialTab);
  const [inquiries, setInquiries] = useState(() => readStoredList("restore-inquiries", defaultInquiries));
  const [submissionMessage, setSubmissionMessage] = useState("");
  const [form, setForm] = useState({
    type: session.isLoggedIn ? "서비스 이용" : "가입 전 문의",
    title: "",
    content: "",
    email: session.isLoggedIn ? memberEmail : "",
    password: "",
  });
  const visibleSupportMenu = useMemo(
    () => supportMenu.filter((item) => {
      if (isAdmin) return item.key === "faq";
      return loggedIn || item.key !== "mine";
    }),
    [isAdmin, loggedIn]
  );
  const activeSupportSection = visibleSupportMenu.some((item) => item.key === supportSection)
    ? supportSection
    : visibleSupportMenu[0].key;
  const formType = loggedIn && form.type === "가입 전 문의" ? "서비스 이용" : form.type;
  const formEmail = loggedIn ? memberEmail : form.email;

  const myInquiries = useMemo(() => {
    if (session.isLoggedIn) {
      return inquiries.filter((item) => item.member && (item.writer === nickname || item.email === memberEmail));
    }
    if (!lookupReady) return [];
    return inquiries.filter((item) => (
      !item.member
      && item.email?.toLowerCase() === lookup.email.trim().toLowerCase()
      && item.accessPassword === lookup.password
    ));
  }, [inquiries, session.isLoggedIn, lookupReady, lookup.email, lookup.password, memberEmail, nickname]);

  const submitInquiry = (event) => {
    event.preventDefault();
    const email = formEmail.trim().toLowerCase();
    if (!form.title.trim() || !form.content.trim() || !email) {
      alert("이메일, 제목과 문의 내용을 모두 입력하세요.");
      return;
    }
    if (!session.isLoggedIn && form.password.trim().length < 4) {
      alert("비회원 문의 조회용 비밀번호를 4자 이상 입력하세요.");
      return;
    }

    const newInquiry = {
      id: `INQ-${String(Date.now()).slice(-6)}`,
      type: formType,
      title: form.title.trim(),
      content: form.content.trim(),
      writer: session.isLoggedIn ? nickname : "비회원",
      email,
      accessPassword: session.isLoggedIn ? "" : form.password,
      member: session.isLoggedIn,
      status: "접수",
      createdAt: format(new Date(), "yyyy. MM. dd. HH:mm", { locale: ko }),
      answer: "",
    };
    const next = [newInquiry, ...inquiries];
    setInquiries(next);
    writeStoredList("restore-inquiries", next);

    if (!session.isLoggedIn) {
      setLookup({ email, password: form.password });
      setLookupReady(true);
      setLookupMessage("방금 접수한 문의를 조회했습니다.");
    }
    setForm((prev) => ({ ...prev, title: "", content: "" }));
    setSubmissionMessage(loggedIn ? "문의가 접수되었습니다." : "문의가 접수되었습니다. 입력한 이메일로 답변드리겠습니다.");
    if (loggedIn) {
      setSupportSection("mine");
    }
    alert(loggedIn ? "문의가 접수되었습니다." : "문의가 접수되었습니다. 입력한 이메일로 답변드리겠습니다.");
  };

  const activeMenu = visibleSupportMenu.find((item) => item.key === activeSupportSection) || visibleSupportMenu[0];

  return (
    <div className="support-page">
      <PublicHeader activePage="support" />
      <main className="support-main">
        <section className="support-hero support-hero-row">
          <div>
            <span>re:store 고객센터</span>
            <h1>{activeMenu.label}</h1>
            <p>{activeMenu.description} 회원과 비회원 모두 이용할 수 있습니다.</p>
          </div>
          {fromCommunity && loggedIn && (
            <button className="support-context-return" onClick={() => navigate("/community")}>커뮤니티로 돌아가기</button>
          )}
        </section>

        <div className="support-layout">
          <aside className="support-local-nav" aria-label="고객센터 메뉴">
            <div className="support-local-title">
              <small>{loggedIn ? `${nickname}님` : "비회원 이용"}</small>
              <b>고객센터</b>
            </div>
            {visibleSupportMenu.map((item) => (
              <button
                key={item.key}
                className={activeSupportSection === item.key ? "active" : ""}
                onClick={() => setSupportSection(item.key)}
              >
                <span>{item.label}</span>
                <small>{item.description}</small>
              </button>
            ))}
            {!isAdmin && <div className="support-local-note">
              <b>{loggedIn ? "회원 문의" : "비회원 문의"}</b>
              <p>{loggedIn ? "현재 로그인 계정으로 문의가 저장됩니다." : "입력한 이메일로 문의 답변을 받을 수 있습니다."}</p>
            </div>}
          </aside>

          <section className="support-content-area">
            {activeSupportSection === "write" && (
              <section className="support-card">
                <div className="support-card-title">
                  <div><small>문의 접수</small><h2>관리자에게 문의 남기기</h2></div>
                  <span>{loggedIn ? `${nickname}님` : "비회원 문의"}</span>
                </div>
                <form className="support-form" onSubmit={submitInquiry}>
                  <label>문의 유형
                    <select value={formType} onChange={(event) => setForm({ ...form, type: event.target.value })}>
                      <option>가입 전 문의</option><option>서비스 이용</option><option>포인트·결제</option><option>장부·데이터 연동</option><option>AI 진단</option><option>커뮤니티 신고</option><option>기타</option>
                    </select>
                  </label>
                  <label>답변 받을 이메일
                    <input type="email" value={formEmail} disabled={loggedIn} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="example@restoreai.store" />
                  </label>
                  <label>제목
                    <input value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="문의 제목을 입력하세요." />
                  </label>
                  <label>문의 내용
                    <textarea value={form.content} onChange={(event) => setForm({ ...form, content: event.target.value })} placeholder="확인이 필요한 상황과 화면을 자세히 적어주세요." />
                  </label>
                  {submissionMessage && <p className="support-submit-message">{submissionMessage}</p>}
                  <button type="submit">문의 접수</button>
                </form>
              </section>
            )}

            {activeSupportSection === "faq" && (
              <section className="support-card faq-board">
                <div className="support-card-title"><div><small>빠른 안내</small><h2>자주 묻는 질문</h2></div><span>{supportFaqs.length}개</span></div>
                <div className="support-faq-list">
                  {supportFaqs.map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}
                </div>
              </section>
            )}

            {loggedIn && activeSupportSection === "mine" && (
              <section className="support-card inquiry-board">
                <div className="support-card-title">
                  <div><small>문의 내역</small><h2>내 문의</h2></div>
                  <span>{myInquiries.length}건</span>
                </div>

                <div className="inquiry-detail-list">
                  {myInquiries.length === 0 ? (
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
