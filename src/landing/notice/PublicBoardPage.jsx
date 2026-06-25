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
import { getAuthSession } from "../../common/authSession";

export default function PublicBoardPage({ type = "notices" }) {
  ensureSharedContent();
  const navigate = useNavigate();
  const isBenefit = type === "benefits";
  const { isLoggedIn, role } = getAuthSession();
  const canViewBenefits = !isBenefit || (isLoggedIn && role === "owner");
  const [notices] = useState(() => readStoredList("restore-notices", defaultNotices));
  const [benefits] = useState(() => readStoredList("restore-benefits", defaultBenefits));
  
  // 현재 어떤 아코디언 항목이 열려있는지 ID를 추적하는 상태 (null이면 모두 닫힘)
  const [expandedId, setExpandedId] = useState(null);

  const noticeItems = useMemo(() => (
    [...notices].sort((a, b) => Number(b.pinned) - Number(a.pinned))
  ), [notices]);

  // 아코디언 토글 핸들러
  const handleToggle = (id) => {
    setExpandedId(prevId => prevId === id ? null : id);
  };

  return (
    <>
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
            <div className="benefit-support-list public-board-list-accordion">
              {benefits.map((benefit) => {
                const isOpen = expandedId === benefit.id;
                return (
                  <div key={benefit.id} className={`accordion-item ${isOpen ? "is-open" : ""}`}>
                    <button className="accordion-trigger" onClick={() => handleToggle(benefit.id)}>
                      <span className="benefit-status">{benefit.status}</span>
                      <div className="accordion-title-block">
                        <b>{benefit.title}</b>
                        <small>{benefit.category} · {benefit.region} · {benefit.period}</small>
                      </div>
                      <em className="accordion-arrow">{isOpen ? "접기 ∧" : "상세 보기 ∨"}</em>
                    </button>
                    
                    {isOpen && (
                      <div className="accordion-content benefit-content-layout">
                        <p className="benefit-summary-text">{benefit.summary}</p>
                        <div className="benefit-action-area">
                          <button 
                            className="benefit-link-btn" 
                            onClick={() => window.open(benefit.link || "https://restoreai.store/", "_blank", "noopener,noreferrer")}
                          >
                            공고 링크 열기
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        ) : (
          <section className="support-card notice-board public-board-card">
            <div className="support-card-title">
              <div><small>운영 소식</small><h2>공지사항</h2></div>
              <span>{noticeItems.length}건</span>
            </div>
            <div className="notice-list public-board-list-accordion">
              {noticeItems.map((notice) => {
                const isOpen = expandedId === notice.id;
                return (
                  <div 
                    key={notice.id} 
                    className={`accordion-item ${notice.pinned ? "is-pinned" : ""} ${isOpen ? "is-open" : ""}`}
                  >
                    <button className="accordion-trigger" onClick={() => handleToggle(notice.id)}>
                      {/* scope 요소 제거, pinned일 때만 '중요' 배지 표시 */}
                      {notice.pinned && <span className="notice-pinned-badge">중요</span>}
                      <div className="accordion-title-block">
                        <b>{notice.title}</b>
                        <small>{notice.createdAt} · 노출 {notice.period}</small>
                      </div>
                      <em className="accordion-arrow">{isOpen ? "접기 ∧" : "상세 보기 ∨"}</em>
                    </button>
                    
                    {isOpen && (
                      <div className="accordion-content">
                        <p className="notice-main-content">{notice.content}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </main>
    </div>

      <style>{`
        .public-board-list-accordion {
          display: flex;
          flex-direction: column;
          gap: 8px;
          width: 100%;
        }

        .accordion-item {
          border: 1px solid #e5e5e0;
          border-radius: 8px;
          background-color: #ffffff;
          overflow: hidden;
          transition: all 0.2s ease;
        }

        /* 📌 상단 고정(pinned) 게시물 브라운/베이지 톤 테마 적용 */
        .accordion-item.is-pinned {
          background-color: #f7f5f0; /* 연한 베이지 아이보리 바탕 */
          border-color: #e3ded5;
        }

        /* 아코디언 트리거 버튼 */
        .accordion-trigger {
          display: flex;
          align-items: center;
          width: 100%;
          padding: 16px;
          background: none;
          border: none;
          text-align: left;
          cursor: pointer;
          gap: 16px;
        }

        .accordion-title-block {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .accordion-title-block b {
          font-size: 16px;
          color: #2b2621;
        }

        .accordion-title-block small {
          color: #7a7267;
        }

        /* 공지사항 중요 배지 스타일 - 브라운 계열 포인트 고정 */
        .notice-pinned-badge {
          background-color: #a67c52; /* 딥 브라운 포인트 */
          color: white;
          padding: 4px 8px;
          border-radius: 4px;
          font-size: 12px;
          font-weight: bold;
          vertical-align: middle;
        }

        /* 정부 지원 혜택 상태 배지 */
        .benefit-status {
          background-color: #8c7662;
          color: white;
          padding: 4px 8px;
          border-radius: 4px;
          font-size: 12px;
        }

        .accordion-arrow {
          font-style: normal;
          font-size: 14px;
          color: #a8a096;
          white-space: nowrap;
        }

        /* 아코디언 내부 본문 영역 */
        .accordion-content {
          padding: 16px;
          background-color: #fcfbfa;
          border-top: 1px solid #f2eee9;
          font-size: 15px;
          line-height: 1.6;
          color: #443e38;
        }

        /* 📌 고정 게시물이 열렸을 때 내부 디자인 톤 매칭 (초록빛 제거) */
        .accordion-item.is-pinned .accordion-content {
          background-color: #ede8dc; /* 조금 더 짙은 밀크티 브라운 톤 */
          border-top: 1px solid #dfd8cb;
        }

        .notice-main-content {
          white-space: pre-wrap;
        }

        /* 📌 정부 지원 혜택 본문 및 버튼 레이아웃 구조 다듬기 */
        .benefit-content-layout {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .benefit-summary-text {
          margin: 0;
          flex: 1;
        }

        .benefit-action-area {
          display: flex;
          justify-content: flex-end; /* 우측 정렬 */
          width: 100% !important;
        }

        /* 📌 아담하고 정갈하게 변경한 링크 버튼 */
        .benefit-link-btn {
          background-color: #8c7662 !important;
          color: #ffffff;
          border: none;
          border-radius: 4px;
          padding: 6px 14px;
          font-size: 13px;
          font-weight: 500;
          cursor: pointer;
          transition: background-color 0.15s ease;
          width: auto !important;
          max-width: max-content !important;
          display: inline-block !important;
        }

        .benefit-link-btn:hover {
          background-color: #736050 !important;
        }
      `}</style>
    </>
  );
}
