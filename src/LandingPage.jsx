import { useEffect, useMemo } from "react";
import { useNavigate } from "react-router";
import { defaultNotices, ensureSharedContent, readStoredList } from "./sharedContent";
import PublicHeader from "./PublicHeader";
import "./LandingPage.css";

const featureCards = [
  ["장부 관리", "매출과 지출을 기록하고 기간별 운영 흐름을 한 화면에서 확인합니다."],
  ["AI 경영 진단", "선택한 기간과 고민을 기준으로 확인 포인트와 관련 지표를 정리합니다."],
  ["실행 계획", "AI 진단 결과를 바탕으로 4주 실행 체크리스트를 생성합니다."],
  ["상권 분석", "현재 사업장 주변의 동일·유사 업종과 주요 상권 지표를 비교합니다."],
  ["사업장 관리", "여러 사업장을 등록하고 목록에서 현재 관리할 사업장을 선택합니다."],
  ["회원 전용 커뮤니티", "로그인 후 업종별·지역별 소통과 재고거래, 협업, 1:1 메시지를 이용합니다."],
];


export default function LandingPage() {
  const navigate = useNavigate();
  const loggedIn = localStorage.getItem("restore-demo-login") === "true";
  const role = localStorage.getItem("restore-demo-role");
  const isOwner = loggedIn && role === "owner";
  ensureSharedContent();
  const notices = useMemo(
    () => readStoredList("restore-notices", defaultNotices).slice(0, 3),
    []
  );

  useEffect(() => {
    if (window.location.hash === "#features") {
      requestAnimationFrame(() => {
        document.getElementById("features")?.scrollIntoView({ block: "start" });
      });
    }
  }, []);

  return (
    <div className="landing-page">
      <PublicHeader activePage="features" />

      <main>
        <section className="landing-hero">
          <div className="hero-copy">
            <span className="hero-label">소상공인을 위한 경영 관리 서비스</span>
            <h1>장부에서 진단과<br />실행까지 한 흐름으로</h1>
            <p>
              흩어진 매출·지출·상품 데이터를 한곳에서 관리하고,
              실제 운영에 활용할 수 있는 진단과 실행 계획을 확인하세요.
            </p>

            <div className="hero-actions">
              <button className="landing-primary large" onClick={() => navigate("/signup")}>무료로 시작하기</button>
              <button className="landing-ghost large" onClick={() => navigate("/support")}>고객센터 문의하기</button>
            </div>

            <div className="hero-trust">
              <span>✓ 카드 등록 없이 시작</span>
              <span>✓ 사업장별 데이터 분리</span>
              <span>✓ 입력 데이터 범위 내 분석</span>
            </div>
          </div>

          <div className="hero-preview">
            <div className="preview-window">
              <div className="preview-topbar"><span className="preview-logo">re:store</span><span>리본카페 연남점</span></div>
              <div className="preview-content">
                <aside>
                  <span className="active">대시보드</span><span>장부</span><span>AI 진단</span><span>실행 계획</span><span>상권 분석</span>
                </aside>
                <div className="preview-main">
                  <h3>오늘의 사업장 현황</h3>
                  <div className="preview-kpis">
                    <div><small>오늘 매출</small><b>1,845,000원</b></div>
                    <div><small>이번 달 매출</small><b>38,450,000원</b></div>
                    <div><small>진행 중 계획</small><b>1개</b></div>
                  </div>
                  <div className="preview-panels">
                    <article><small>최근 AI 진단</small><h4>매출 흐름과 손실 항목을 함께 확인해야 합니다.</h4><p>원가율과 폐기 금액을 같은 기준으로 확인해 보세요.</p></article>
                    <article><small>오늘 할 일</small><ul><li>14:00 평일 프로모션 게시</li><li>18:00 폐기 원인 기록</li><li>마감 전 리뷰 답변</li></ul></article>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="landing-section" id="features">
          <div className="section-heading"><span>주요 기능</span><h2>사장님의 일상적인 운영 흐름에 맞췄습니다.</h2><p>복잡한 분석보다 지금 확인하고 실행할 수 있는 정보를 제공합니다.</p></div>
          <div className="feature-grid">
            {featureCards.map(([title, description], index) => (
              <article className="feature-card" key={title}><span className="feature-number">{String(index + 1).padStart(2, "0")}</span><h3>{title}</h3><p>{description}</p></article>
            ))}
          </div>
        </section>

        <section className="landing-section workflow-section" id="workflow">
          <div className="section-heading"><span>이용 흐름</span><h2>데이터 입력부터 실행까지 이어집니다.</h2><button className="section-link-button" onClick={() => navigate("/support")}>고객센터에서 문의하기 →</button></div>
          <div className="workflow-grid">
            {[
              ["1", "사업장 등록", "사업장 기본 정보와 홍보용 SNS 링크를 등록합니다."],
              ["2", "장부 데이터 입력", "매출·지출·상품 데이터를 기록하고 기간별로 조회합니다."],
              ["3", "AI 진단 요청", "분석 기간과 현재 고민, 실행 계획 단위를 선택합니다."],
              ["4", "실행 계획 수행", "생성된 할 일을 일정에 맞춰 실행하고 완료 처리합니다."],
            ].map(([number, title, description]) => <article className="workflow-card" key={number}><span>{number}</span><h3>{title}</h3><p>{description}</p></article>)}
          </div>
        </section>

        <section className="landing-section notice-preview-section">
          <div className="section-heading split-heading"><div><span>공지사항</span><h2>가입 전에도 주요 운영 소식을 확인하세요.</h2></div><button className="landing-ghost" onClick={() => navigate("/notices")}>전체 공지 보기</button></div>
          <div className="landing-notice-list">
            {notices.map((notice) => (
              <button key={notice.id} onClick={() => navigate("/notices")}>
                <span>{notice.pinned ? "중요" : "안내"}</span><strong>{notice.title}</strong><small>{notice.createdAt}</small>
              </button>
            ))}
          </div>
        </section>

        <section className="landing-section benefit-section" id="benefits">
          <div className="benefit-copy"><span>왜 re:store인가요?</span><h2>데이터를 보여주는 데서 끝나지 않습니다.</h2><p>현재 상태를 진단하고, 무엇을 먼저 해야 하는지 정리한 뒤, 실제 일정에 배치하고 완료 여부까지 관리할 수 있습니다.</p></div>
          <div className="benefit-list">
            <article><b>근거 중심 분석</b><p>입력된 데이터 범위 안에서 분석하고, 없는 수치를 임의로 만들지 않도록 요청합니다.</p></article>
            <article><b>선택한 형식으로 한 번만 생성</b><p>AI 진단 결과를 바탕으로 4주 실행 체크리스트를 생성하고, 생성 후 주차 구조는 고정합니다.</p></article>
            <article><b>비회원 고객센터</b><p>가입 전에도 공지사항과 정부 지원 혜택을 확인하고, 이메일과 조회용 비밀번호로 문의를 남길 수 있습니다.</p></article>
          </div>
        </section>

        <section className="landing-trust-section">
          <article><span>01</span><div><h3>화면별 도움말</h3><p>관리 화면의 ? 버튼으로 현재 화면에 맞는 사용 방법을 바로 확인합니다.</p></div><button onClick={() => navigate("/support")}>문의하기</button></article>
          <article><span>02</span><div><h3>고객센터</h3><p>회원과 비회원 모두 문의를 남길 수 있으며, 비회원은 이메일과 조회용 비밀번호로 답변 상태를 확인합니다.</p></div><button onClick={() => navigate("/support")}>문의하기</button></article>
        </section>

        <section className="landing-cta"><div><span>지금 시작해 보세요</span><h2>우리 가게 데이터를 실제 행동으로 바꿔보세요.</h2></div><button className="landing-primary large" onClick={() => navigate("/signup")}>무료로 시작하기</button></section>
      </main>

      <footer className="landing-footer">
        <div><b>re:store</b><p>소상공인을 위한 경영 관리 서비스</p></div>
        <div className="footer-links">
          <button onClick={() => navigate("/notices")}>공지사항</button>{isOwner && <button onClick={() => navigate("/benefits")}>정부 지원 혜택</button>}<button onClick={() => navigate("/support")}>고객센터</button><button onClick={() => navigate("/terms")}>이용약관</button><button onClick={() => navigate("/privacy")}>개인정보 처리방침</button><span>© 2026 re:store</span>
        </div>
      </footer>
    </div>
  );
}
