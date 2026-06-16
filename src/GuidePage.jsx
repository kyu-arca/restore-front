import { useState } from "react";
import { useNavigate } from "react-router";
import PublicHeader from "./PublicHeader";
import "./SupportPage.css";

const guideSections = [
  { key: "start", title: "시작하기", summary: "회원가입, 닉네임 설정과 첫 사업장 등록", steps: ["회원가입 시 커뮤니티에서 사용할 닉네임을 입력합니다.", "사업장명·업종·주소·운영 정보와 홍보용 SNS 링크를 등록합니다.", "사업장이 여러 개면 사이드바 하단 현재 사업장 목록에서 관리 대상을 선택합니다."] },
  { key: "ledger", title: "장부 관리", summary: "매출·지출·손실을 분리해서 입력하고 조회", steps: ["장부 메인에서 매출, 지출, 손실 요약과 관리 손익을 확인합니다.", "사이드바에서 매출 입력·내역, 지출 입력·내역, 손실 입력·내역을 각각 선택해 따로 관리합니다.", "폐기 손실은 별도 폐기 메뉴가 아니라 장부의 손실 입력·내역에서 관리합니다."] },
  { key: "diagnosis", title: "AI 진단", summary: "기간과 고민을 선택해 경영 상태 확인", steps: ["최근 3개월·6개월·12개월 또는 직접 기간을 선택합니다.", "진단 가능 여부를 확인한 뒤 목적과 추가 고민을 입력합니다.", "결과의 점수와 분석 내용은 AI 응답값으로 표시하고 과거 진단에서는 새 실행 계획을 만들지 않습니다."] },
  { key: "plan", title: "실행 계획", summary: "선택한 형식으로 계획 생성과 오늘 할 일 관리", steps: ["생성 전에 1주 단위 또는 2주 단위와 시작일·실행 방향을 선택합니다.", "생성 요청 후 해당 조건은 잠기며, 바꾸려면 조건을 초기화하고 다시 생성합니다.", "오늘 배치된 항목을 대시보드 또는 실행 계획 조회에서 완료 처리합니다."] },
  { key: "community", title: "커뮤니티", summary: "회원 전용 업종·지역 소통과 거래", steps: ["커뮤니티는 로그인한 회원만 접근할 수 있습니다.", "업종별 공간은 현재 사업장과 같은 업종 사장님끼리 소통하고, 지역 게시글에는 작성 사업장 기준 동 정보가 표시됩니다.", "재고거래, 사장님 찾아보기, 품앗이, 정부 지원 혜택과 공지사항을 커뮤니티 안에서 확인합니다."] },
  { key: "support", title: "고객센터", summary: "공지사항 확인과 관리자 문의", steps: ["공개 화면 상단의 고객센터 또는 로그인 화면의 도움말에서 이동합니다.", "비회원은 이메일과 문의 조회용 비밀번호를 입력해 문의하고, 회원은 로그인 계정으로 문의합니다.", "문의 상태와 관리자 답변은 고객센터 안의 ‘내 문의’에서 확인합니다."] },
];

export default function GuidePage() {
  const navigate = useNavigate();
  const [active, setActive] = useState("start");
  const section = guideSections.find((item) => item.key === active) || guideSections[0];
  const loggedIn = localStorage.getItem("restore-demo-login") === "true";
  const role = localStorage.getItem("restore-demo-role");

  return (
    <div className="support-page">
      <PublicHeader activePage="guide" />
      <main className="support-main">
        <section className="support-hero">
          <span>기능별 이용 방법</span>
          <h1>필요한 기능을 선택해 사용 흐름을 확인하세요.</h1>
          <p>현재 프로토타입의 메뉴 구조와 버튼 동작을 기준으로 정리했습니다.</p>
        </section>
        <div className="guide-layout">
          <aside className="guide-menu">
            {guideSections.map((item) => (
              <button key={item.key} className={active === item.key ? "active" : ""} onClick={() => setActive(item.key)}>
                <b>{item.title}</b><small>{item.summary}</small>
              </button>
            ))}
          </aside>
          <section className="support-card guide-detail">
            <span>이용 가이드</span>
            <h2>{section.title}</h2>
            <p>{section.summary}</p>
            <ol>{section.steps.map((step, index) => <li key={step}><b>{index + 1}</b><span>{step}</span></li>)}</ol>
            <div className="guide-actions">
              <button onClick={() => navigate("/support")}>고객센터</button>
              {loggedIn ? (
                <button className="primary" onClick={() => navigate(role === "admin" ? "/admin" : "/app")}>관리 화면에서 확인</button>
              ) : (
                <button className="primary" onClick={() => navigate("/signup")}>무료로 시작하기</button>
              )}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
