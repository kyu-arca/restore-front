import { useNavigate } from "react-router-dom";
import "./LandingPage.css";

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="landing-page">
      <header className="landing-header">
        <button className="landing-logo" onClick={() => navigate("/")}>
          re:store
        </button>

        <nav className="landing-nav">
          <a href="#features">주요 기능</a>
          <a href="#workflow">이용 방법</a>
          <a href="#benefits">서비스 장점</a>
        </nav>

        <div className="landing-header-actions">
          <button className="landing-ghost" onClick={() => navigate("/login")}>
            로그인
          </button>
          <button className="landing-primary" onClick={() => navigate("/signup")}>
            무료로 시작하기
          </button>
        </div>
      </header>

      <main>
        <section className="landing-hero">
          <div className="hero-copy">
            <span className="hero-label">소상공인을 위한 경영 관리 서비스</span>
            <h1>
              장부부터 AI 진단,
              <br />
              실행 계획과 상권 분석까지
            </h1>
            <p>
              흩어진 매출·지출·재고 데이터를 한곳에서 관리하고,
              실제 운영에 활용할 수 있는 진단과 실행 계획을 확인하세요.
            </p>

            <div className="hero-actions">
              <button className="landing-primary large" onClick={() => navigate("/signup")}>
                무료로 시작하기
              </button>
              <button className="landing-ghost large" onClick={() => navigate("/login")}>
                로그인
              </button>
            </div>

            <div className="hero-trust">
              <span>✓ 카드 등록 없이 시작</span>
              <span>✓ 사업장별 데이터 관리</span>
              <span>✓ 제공된 데이터 범위 내 분석</span>
            </div>
          </div>

          <div className="hero-preview">
            <div className="preview-window">
              <div className="preview-topbar">
                <span className="preview-logo">re:store</span>
                <span>리본카페 성수점</span>
              </div>

              <div className="preview-content">
                <aside>
                  <span className="active">대시보드</span>
                  <span>장부</span>
                  <span>AI 진단</span>
                  <span>실행 계획</span>
                  <span>상권 분석</span>
                </aside>

                <div className="preview-main">
                  <h3>오늘의 사업장 현황</h3>
                  <div className="preview-kpis">
                    <div><small>오늘 매출</small><b>1,845,000원</b></div>
                    <div><small>이번 달 매출</small><b>38,450,000원</b></div>
                    <div><small>AI 진단 점수</small><b>72점</b></div>
                  </div>

                  <div className="preview-panels">
                    <article>
                      <small>최근 AI 진단</small>
                      <h4>매출은 증가했지만 수익성 개선이 필요합니다.</h4>
                      <p>원가율과 폐기 금액을 우선 확인하세요.</p>
                    </article>
                    <article>
                      <small>오늘 할 일</small>
                      <ul>
                        <li>평일 프로모션 게시</li>
                        <li>재고 수량 확인</li>
                        <li>단골 쿠폰 발송</li>
                      </ul>
                    </article>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="landing-section" id="features">
          <div className="section-heading">
            <span>주요 기능</span>
            <h2>사장님의 일상적인 운영 흐름에 맞췄습니다.</h2>
            <p>복잡한 분석보다 지금 확인하고 실행할 수 있는 정보를 제공합니다.</p>
          </div>

          <div className="feature-grid">
            {[
              ["장부 관리", "매출, 지출, 원가, 재고 데이터를 사업장별로 관리합니다."],
              ["AI 경영 진단", "선택한 기간과 고민을 기준으로 핵심 문제와 원인을 분석합니다."],
              ["실행 계획", "진단 결과를 주차별 할 일로 바꾸고 원하는 날짜에 배치합니다."],
              ["상권 분석", "현재 사업장 주변의 동일·유사 업종과 상권 지표를 비교합니다."],
              ["사업장 관리", "여러 사업장을 추가하고 현재 관리할 사업장을 전환합니다."],
              ["통합 대시보드", "오늘 매출, 최근 진단, 오늘 할 일을 한 화면에서 확인합니다."],
            ].map(([title, description], index) => (
              <article className="feature-card" key={title}>
                <span className="feature-number">{String(index + 1).padStart(2, "0")}</span>
                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="landing-section workflow-section" id="workflow">
          <div className="section-heading">
            <span>이용 방법</span>
            <h2>데이터 입력부터 실행까지 이어집니다.</h2>
          </div>

          <div className="workflow-grid">
            {[
              ["1", "사업장 등록", "사업장 기본 정보와 운영 정보를 등록합니다."],
              ["2", "장부 데이터 입력", "매출, 지출, 상품, 재고 데이터를 기록합니다."],
              ["3", "AI 진단 요청", "분석 기간과 현재 고민을 선택해 진단을 요청합니다."],
              ["4", "실행 계획 관리", "추천 할 일을 선택하고 날짜별로 배치합니다."],
            ].map(([number, title, description]) => (
              <article className="workflow-card" key={number}>
                <span>{number}</span>
                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="landing-section benefit-section" id="benefits">
          <div className="benefit-copy">
            <span>왜 re:store인가요?</span>
            <h2>데이터를 보여주는 데서 끝나지 않습니다.</h2>
            <p>
              현재 상태를 진단하고, 무엇을 먼저 해야 하는지 정리한 뒤,
              실제 일정에 배치하고 완료 여부까지 관리할 수 있습니다.
            </p>
          </div>

          <div className="benefit-list">
            <article>
              <b>근거 중심 분석</b>
              <p>입력된 데이터 범위 안에서만 분석하고 없는 수치는 임의로 만들지 않습니다.</p>
            </article>
            <article>
              <b>주차별 실행 계획</b>
              <p>1주 또는 2주 단위로 실행 계획을 나누어 실제 운영 일정에 맞춥니다.</p>
            </article>
            <article>
              <b>사업장별 통합 관리</b>
              <p>여러 사업장의 장부, 진단, 실행 계획을 분리하여 관리합니다.</p>
            </article>
          </div>
        </section>

        <section className="landing-cta">
          <div>
            <span>지금 시작해 보세요</span>
            <h2>우리 가게 데이터를 실제 행동으로 바꿔보세요.</h2>
          </div>
          <button className="landing-primary large" onClick={() => navigate("/signup")}>
            무료로 시작하기
          </button>
        </section>
      </main>

      <footer className="landing-footer">
        <div>
          <b>re:store</b>
          <p>소상공인을 위한 경영 관리 서비스</p>
        </div>
        <div className="footer-links">
          <button onClick={() => navigate("/terms")}>이용약관</button>
          <button onClick={() => navigate("/privacy")}>개인정보 처리방침</button>
          <span>© 2025 re:store</span>
        </div>
      </footer>
    </div>
  );
}
