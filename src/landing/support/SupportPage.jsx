import { useEffect, useMemo, useState } from "react";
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
import { supportMenu } from "./supportMockData";
import supportApi, { canUseSupportApi } from "./supportApi";
import { useAuth } from "@/auth/auth-context";
import apiClient from "../../common/apiClient";

const INQUIRY_TYPE_VALUES = {
  "가입 전 문의": "PRE_SIGNUP",
  "서비스 이용": "SERVICE",
  "포인트·결제": "PAYMENTS",
  "장부·데이터 연동": "DATA",
  "AI 진단": "AI",
  "커뮤니티 신고": "COMMUNITY",
  기타: "ETC",
};

const INQUIRY_TYPE_LABELS = Object.entries(INQUIRY_TYPE_VALUES).reduce(
  (labels, [label, value]) => ({ ...labels, [value]: label }),
  {}
);

const INQUIRY_STATUS_LABELS = {
  PENDING: "접수",
  COMPLETED: "답변 완료",
};

function formatInquiryDate(value) {
  if (!value) {
    return format(new Date(), "yyyy. MM. dd. HH:mm", { locale: ko });
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  return format(date, "yyyy. MM. dd. HH:mm", { locale: ko });
}

function toInquiryViewModel(item, { loggedIn, nickname }) {
  const numericId = Number(item.id);
  return {
    id: Number.isFinite(numericId) ? `INQ-${String(numericId).padStart(3, "0")}` : item.id,
    type: INQUIRY_TYPE_LABELS[item.type] || item.type || "기타",
    title: item.title || "",
    content: item.content || "",
    writer: item.member || loggedIn ? nickname : "비회원",
    email: item.email || "",
    member: Boolean(item.member || loggedIn),
    status: INQUIRY_STATUS_LABELS[item.status] || item.status || "접수",
    createdAt: formatInquiryDate(item.createdAt),
    answer: item.answer || "",
  };
}

export default function SupportPage({ initialTab = "inquiry" }) {
  ensureSharedContent();
  const navigate = useNavigate();
  const location = useLocation();
  const auth = useAuth();
  const normalizedInitialTab = ["write", "faq", "mine"].includes(initialTab) ? initialTab : "write";
  const fromCommunity = new URLSearchParams(location.search).get("from") === "community";
  const loggedIn = auth.isAuthenticated;
  const isAdmin = auth.hasRole("admin");
  const serverBacked = canUseSupportApi();
  const nickname = auth.member?.nickname || localStorage.getItem("restore-nickname") || "리본사장";
  const memberEmail = auth.member?.email || localStorage.getItem("restore-owner-email") || "kimsajang@restoreai.store";

  const [supportSection, setSupportSection] = useState(normalizedInitialTab);
  const [inquiries, setInquiries] = useState(() =>
    serverBacked ? [] : readStoredList("restore-inquiries", defaultInquiries)
  );
  const [faqs, setFaqs] = useState([]);
  const [faqMessage, setFaqMessage] = useState("FAQ를 불러오는 중입니다.");
  const [submissionMessage, setSubmissionMessage] = useState("");
  const [myInquiryMessage, setMyInquiryMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    type: loggedIn ? "서비스 이용" : "가입 전 문의",
    title: "",
    content: "",
    email: loggedIn ? memberEmail : "",
  });
  const visibleSupportMenu = useMemo(
    () => supportMenu.filter((item) => {
      if (isAdmin) return item.key === "faq";
      return loggedIn || item.key !== "mine";
    }),
    [isAdmin, loggedIn]
  );
  const faqItems = useMemo(
    () => faqs
      .map((item, index) => {
        if (Array.isArray(item)) {
          return {
            id: item[0] || `FAQ-${index}`,
            question: item[0],
            answer: item[1],
          };
        }
        return {
          id: item.id || item.title || `FAQ-${index}`,
          question: item.title,
          answer: item.content,
        };
      })
      .filter((item) => item.question && item.answer),
    [faqs]
  );
  const activeSupportSection = visibleSupportMenu.some((item) => item.key === supportSection)
    ? supportSection
    : visibleSupportMenu[0].key;
  const formType = loggedIn && form.type === "가입 전 문의" ? "서비스 이용" : form.type;
  const formEmail = loggedIn ? memberEmail : form.email;

  const myInquiries = useMemo(() => {
    if (!loggedIn) return [];
    if (serverBacked) return inquiries.filter((item) => item.member);
    return inquiries.filter((item) => item.member && (item.writer === nickname || item.email === memberEmail));
  }, [inquiries, loggedIn, memberEmail, nickname, serverBacked]);

  useEffect(() => {
    let ignore = false;
    apiClient.get("/faqs")
      .then((items) => {
        if (ignore) return;
        setFaqs(Array.isArray(items) ? items : []);
        setFaqMessage("");
      })
      .catch((error) => {
        if (ignore) return;
        console.error("FAQ 조회 실패", error);
        setFaqs([]);
        setFaqMessage("자주 묻는 질문을 불러오지 못했습니다.");
      });
    return () => {
      ignore = true;
    };
  }, []);

  useEffect(() => {
    if (!loggedIn || !serverBacked) return undefined;
    let ignore = false;
    supportApi.getMine()
      .then((items) => {
        if (ignore) return;
        const next = Array.isArray(items)
          ? items.map((item) => toInquiryViewModel(item, { loggedIn, nickname }))
          : [];
        setInquiries(next);
        setMyInquiryMessage("");
      })
      .catch(() => {
        if (!ignore) {
          setMyInquiryMessage("문의 내역을 불러오지 못했습니다.");
        }
      });
    return () => {
      ignore = true;
    };
  }, [loggedIn, nickname, serverBacked]);

  const submitInquiry = async (event) => {
    event.preventDefault();
    const email = formEmail.trim().toLowerCase();
    if (!form.title.trim() || !form.content.trim() || !email) {
      alert("이메일, 제목과 문의 내용을 모두 입력하세요.");
      return;
    }
    setSubmitting(true);
    if (serverBacked) {
      try {
        const created = await supportApi.createInquiry({
          type: INQUIRY_TYPE_VALUES[formType] || "ETC",
          title: form.title.trim(),
          content: form.content.trim(),
          email,
        });
        const newInquiry = toInquiryViewModel(created, { loggedIn, nickname });
        if (loggedIn) {
          setInquiries((prev) => [newInquiry, ...prev.filter((item) => item.id !== newInquiry.id)]);
          setSupportSection("mine");
        }
        setForm((prev) => ({ ...prev, title: "", content: "" }));
        setSubmissionMessage(loggedIn ? "문의가 접수되었습니다." : "문의가 접수되었습니다. 입력한 이메일로 답변드리겠습니다.");
        alert(loggedIn ? "문의가 접수되었습니다." : "문의가 접수되었습니다. 입력한 이메일로 답변드리겠습니다.");
      } catch {
        setSubmissionMessage("문의 접수에 실패했습니다. 잠시 후 다시 시도해 주세요.");
        alert("문의 접수에 실패했습니다. 잠시 후 다시 시도해 주세요.");
      } finally {
        setSubmitting(false);
      }
      return;
    }
    const newInquiry = {
      id: `INQ-${String(Date.now()).slice(-6)}`,
      type: formType,
      title: form.title.trim(),
      content: form.content.trim(),
      writer: loggedIn ? nickname : "비회원",
      email,
      member: loggedIn,
      status: "접수",
      createdAt: format(new Date(), "yyyy. MM. dd. HH:mm", { locale: ko }),
      answer: "",
    };
    const next = [newInquiry, ...inquiries];
    setInquiries(next);
    writeStoredList("restore-inquiries", next);

    setForm((prev) => ({ ...prev, title: "", content: "" }));
    setSubmissionMessage(loggedIn ? "문의가 접수되었습니다." : "문의가 접수되었습니다. 입력한 이메일로 답변드리겠습니다.");
    if (loggedIn) {
      setSupportSection("mine");
    }
    alert(loggedIn ? "문의가 접수되었습니다." : "문의가 접수되었습니다. 입력한 이메일로 답변드리겠습니다.");
    setSubmitting(false);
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
            {!isAdmin && (
              <div className="support-local-note">
                <b>{loggedIn ? "회원 문의" : "비회원 문의"}</b>
                <p>{loggedIn ? "현재 로그인 계정으로 문의가 저장됩니다." : "입력한 이메일로 문의 답변을 받을 수 있습니다."}</p>
              </div>
            )}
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
                  <button type="submit" disabled={submitting}>{submitting ? "접수 중" : "문의 접수"}</button>
                </form>
              </section>
            )}

            {activeSupportSection === "faq" && (
              <section className="support-card faq-board">
                <div className="support-card-title"><div><small>빠른 안내</small><h2>자주 묻는 질문</h2></div><span>{faqItems.length}개</span></div>
                <div className="support-faq-list">
                  {faqMessage ? (
                    <div className="support-empty-state"><b>{faqMessage}</b></div>
                  ) : faqItems.length === 0 ? (
                    <div className="support-empty-state"><b>등록된 FAQ가 없습니다.</b></div>
                  ) : (
                    faqItems.map(({ id, question, answer }) => <details key={id}><summary>{question}</summary><p>{answer}</p></details>)
                  )}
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
                  {myInquiryMessage ? (
                    <div className="support-empty-state"><b>{myInquiryMessage}</b><p>잠시 후 다시 확인해 주세요.</p></div>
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
