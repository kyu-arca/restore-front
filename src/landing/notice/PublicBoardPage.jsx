import { useMemo, useState } from "react";
import { useNavigate } from "react-router";
import PublicHeader from "../PublicHeader";
import {
  defaultBenefits,
  defaultNotices,
  ensureSharedContent,
  readStoredList,
} from "../sharedContent";
import "../../styles/landing/SupportPage.css";

export default function PublicBoardPage({ type = "notices" }) {
  ensureSharedContent();
  const navigate = useNavigate();
  const isBenefit = type === "benefits";
  const loggedIn = localStorage.getItem("restore-demo-login") === "true";
  const role = localStorage.getItem("restore-demo-role");
  const canViewBenefits = !isBenefit || (loggedIn && role === "owner");
  const [notices] = useState(() => readStoredList("restore-notices", defaultNotices));
  const [benefits] = useState(() => readStoredList("restore-benefits", defaultBenefits));
  const [selectedNotice, setSelectedNotice] = useState(null);
  const [selectedBenefit, setSelectedBenefit] = useState(null);

  const noticeItems = useMemo(() => (
    [...notices].sort((a, b) => Number(b.pinned) - Number(a.pinned))
  ), [notices]);

  return (
    <div className="support-page public-board-page">
      <PublicHeader activePage={isBenefit ? "benefits" : "notices"} />
      <main className="support-main public-board-main">
        <section className="support-hero public-board-hero">
          <span>{isBenefit ? "정부 지원 혜택" : "공지사항"}</span>
          <h1>{isBenefit ? "소상공인에게 필요한 지원 정보를 확인하세요." : "re:store 운영 소식을 확인하세요."}</h1>
          <p>{isBenefit ? "관리자가 등록한 지원사업, 신청 기간, 대상 업종을 한 곳에서 확인할 수 있습니다." : "서비스 운영 안내, 업데이트, 커뮤니티 정책을 따로 모아 제공합니다."}</p>
        </section>

        {isBenefit && !canViewBenefits ? (
          <section className="support-card public-board-card benefit-login-required-card">
            <div className="support-card-title">
              <div><small>회원 전용</small><h2>정부 지원 혜택은 로그인 후 확인할 수 있습니다.</h2></div>
              <span>사장님 전용</span>
            </div>
            <p className="muted">관리자가 등록한 지원사업 정보는 사업장 업종과 지역 기준으로 보여주는 흐름이라 사장님 로그인 후 제공됩니다.</p>
            <div className="public-board-action-row">
              <button className="support-modal-confirm" onClick={() => navigate("/login")}>로그인하기</button>
              <button onClick={() => navigate("/signup")}>회원가입</button>
            </div>
          </section>
        ) : isBenefit ? (
          <section className="support-card benefit-board public-board-card">
            <div className="support-card-title">
              <div><small>지원 정보</small><h2>정부 지원 혜택</h2></div>
              <span>{benefits.length}건</span>
            </div>
            <div className="benefit-support-list public-board-list">
              {benefits.map((benefit) => (
                <button key={benefit.id} onClick={() => setSelectedBenefit(benefit)}>
                  <span>{benefit.status}</span>
                  <div>
                    <b>{benefit.title}</b>
                    <small>{benefit.category} · {benefit.region} · {benefit.period}</small>
                    <p>{benefit.summary}</p>
                  </div>
                  <em>상세 보기 ›</em>
                </button>
              ))}
            </div>
          </section>
        ) : (
          <section className="support-card notice-board public-board-card">
            <div className="support-card-title">
              <div><small>운영 소식</small><h2>공지사항</h2></div>
              <span>{noticeItems.length}건</span>
            </div>
            <div className="notice-list public-board-list">
              {noticeItems.map((notice) => (
                <button key={notice.id} onClick={() => setSelectedNotice(notice)}>
                  <span>{notice.pinned ? "중요" : notice.scope}</span>
                  <div>
                    <b>{notice.title}</b>
                    <small>{notice.createdAt} · 노출 {notice.period}</small>
                  </div>
                  <em>상세 보기 ›</em>
                </button>
              ))}
            </div>
          </section>
        )}
      </main>

      {selectedNotice && <NoticeModal notice={selectedNotice} onClose={() => setSelectedNotice(null)} />}
      {selectedBenefit && <BenefitModal benefit={selectedBenefit} onClose={() => setSelectedBenefit(null)} />}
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

function BenefitModal({ benefit, onClose }) {
  return (
    <div className="support-modal-backdrop" onMouseDown={onClose}>
      <article className="support-modal" onMouseDown={(event) => event.stopPropagation()}>
        <div><span>{benefit.status}</span><button onClick={onClose}>×</button></div>
        <h2>{benefit.title}</h2>
        <small>{benefit.category} · {benefit.region} · {benefit.period}</small>
        <p>{benefit.summary}</p>
        <div className="benefit-modal-actions">
          <button className="support-modal-confirm" onClick={() => window.open(benefit.link || "https://restoreai.store/", "_blank", "noopener,noreferrer")}>공고 링크 열기</button>
          <button onClick={onClose}>닫기</button>
        </div>
      </article>
    </div>
  );
}
