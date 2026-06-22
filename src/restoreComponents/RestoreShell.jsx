import { SidebarGroup, SidebarSubItem } from "./uiComponents";

const PAGE_HELP_ITEMS = [
  {
    match: (page) => page === "dashboard",
    title: "대시보드 사용 방법",
    summary: "현재 사업장의 운영 현황과 실행 단계만 빠르게 확인하는 화면입니다.",
    steps: ["상단 요약 카드에서 매출, 손실, 진단 상태를 먼저 확인합니다.", "실행 계획이 생성된 사업장만 이번 주 실행 항목이 표시됩니다.", "사업장을 전환하면 해당 사업장의 데이터와 단계가 함께 바뀝니다."],
    note: "생성 전 사업장은 실행 항목이 비어 있는 것이 정상입니다.",
  },
  {
    match: (page) => page.startsWith("business"),
    title: "사업장 관리 사용 방법",
    summary: "사업장 등록, 수정, 전환을 관리하는 화면입니다.",
    steps: ["사업장 등록 전 사업자등록번호, 대표자명, 개업일을 확인합니다.", "업종, 주소, 운영 방식, 홍보용 SNS 링크를 입력합니다.", "사업장이 여러 개면 헤더의 현재 사업장 선택에서 관리 대상을 바꿉니다."],
    note: "사업장별로 장부, 진단, 실행 계획 데이터가 따로 표시됩니다.",
  },
  {
    match: (page) => page.startsWith("ledger") || page.startsWith("sales-") || page.startsWith("expense-"),
    title: "장부 관리 사용 방법",
    summary: "매출, 지출, 손실을 분리해서 입력하고 조회하는 화면입니다.",
    steps: ["장부 메인에서 전체 흐름을 먼저 확인합니다.", "매출 입력·내역, 지출 입력·내역, 손실 입력·내역을 각각 분리해서 관리합니다.", "POS 사용 사업장은 매출 직접 입력 대신 POS 매출 파일 업로드 흐름을 사용합니다."],
    note: "매출/지출/손실을 섞지 않아야 AI 진단 결과가 더 명확해집니다.",
  },
  {
    match: (page) => page.startsWith("product") || page.startsWith("waste"),
    title: "상품 관리 사용 방법",
    summary: "상품 원가, 판매가, 판매 상태와 목표 마진을 관리하는 화면입니다.",
    steps: ["상품명, 카테고리, 판매가, 원가를 입력합니다.", "목표 마진과 실제 마진을 비교합니다.", "폐기, 환불·보상, 분실·파손 손실은 장부 관리의 손실 입력·내역에서 따로 기록합니다."],
    note: "상품 관리는 가격과 마진 기준만 다루고, 손실/폐기 흐름은 장부에서 관리합니다.",
  },
  {
    match: (page) => page.startsWith("diagnosis"),
    title: "AI 진단 사용 방법",
    summary: "입력된 데이터로 확인 가능한 현상과 가능성 있는 원인 후보를 보는 화면입니다.",
    steps: ["분석 기간과 진단 목적을 선택합니다.", "데이터 요약을 확인한 뒤 진단을 요청합니다.", "결과에서는 확인 가능, 확인 필요, 아직 단정 불가 항목을 구분해서 봅니다."],
    note: "AI 진단은 없는 숫자를 만들거나 원인을 단정하지 않는 방향으로 구성되어 있습니다.",
  },
  {
    match: (page) => page.startsWith("plan"),
    title: "실행 계획 사용 방법",
    summary: "AI 진단 이후 4주 실행 계획을 생성하고 결과를 확인하는 화면입니다.",
    steps: ["1차 AI 진단을 완료한 뒤 실행 계획을 생성합니다.", "생성된 계획은 현재 실행 조회에서 주차별 체크리스트로 확인합니다.", "성과 추적에서는 최근 3개월 실행 계획과 관련 지표 흐름을 함께 확인합니다."],
    note: "진단 전에는 실행 계획 생성이 비활성화되고, 계획 생성 전에는 조회 화면이 비어 있습니다.",
  },
  {
    match: (page) => page.startsWith("market"),
    title: "상권 분석 사용 방법",
    summary: "내 사업장과 주변 상권 데이터를 비교해서 확인하는 화면입니다.",
    steps: ["현재 사업장 주소 기준의 상권 요약을 확인합니다.", "업종, 인구, 매출, 점포 흐름을 비교합니다.", "내 데이터와 외부 데이터를 같은 기준으로 볼 수 있는 항목만 참고합니다."],
    note: "상권 데이터는 판단 참고용이며, AI 진단 결과와 함께 보는 것이 좋습니다.",
  },
  {
    match: (page) => page === "points",
    title: "포인트 관리 사용 방법",
    summary: "충전한 포인트와 AI 진단 사용 차감 내역을 확인하는 화면입니다.",
    steps: ["현재 보유 포인트를 확인합니다.", "포인트 충전 내역과 AI 진단 차감 내역을 확인합니다.", "환불이나 관리자 조정 내역이 있는 경우 같은 표에서 함께 확인합니다."],
    note: "구독 방식 대신 포인트 충전 후 AI 진단 이용 시 차감되는 구조입니다.",
  },
  {
    match: (page) => page.startsWith("account"),
    title: "계정 관리 사용 방법",
    summary: "개인정보, 비밀번호, 소셜 연동을 한곳에서 관리하는 화면입니다.",
    steps: ["기본 정보를 확인하고 필요한 항목을 수정합니다.", "비밀번호 변경과 소셜 계정 연동 상태를 확인합니다.", "혜택 및 이벤트 알림 수신 동의는 상세보기에서 안내 내용을 확인합니다."],
    note: "로그아웃과 고객센터 이동은 사장님 프로필 메뉴에서 사용할 수 있습니다.",
  },
];

// eslint-disable-next-line react-refresh/only-export-components
export function getPageHelp(page) {
  return PAGE_HELP_ITEMS.find((item) => item.match(page)) || {
    title: "현재 화면 사용 방법",
    summary: "이 화면에서 확인할 항목을 순서대로 살펴보세요.",
    steps: ["화면 제목과 안내 문구를 먼저 확인합니다.", "필수 입력값이 있는 경우 빠짐없이 입력합니다.", "저장, 조회, 이동 버튼을 눌러 다음 단계로 진행합니다."],
    note: "더 자세한 문의는 사장님 프로필 메뉴의 고객센터에서 남길 수 있습니다.",
  };
}


export function AppSidebar({
  page,
  openMenu,
  setOpenMenu,
  go,
  goLedger,
  diagnosisRequested = false,
  savedPlan = false,
  currentPlanResult = null,
  sidebarOpen = false,
  onSidebarHoverEnter = () => {},
  onSidebarHoverLeave = () => {},
}) {
  return (
      <aside
        className="sidebar"
        onMouseEnter={() => { if (!sidebarOpen) onSidebarHoverEnter(); }}
        onMouseLeave={() => { if (!sidebarOpen) onSidebarHoverLeave(); }}
      >
        <div className="brand-row">
          <div className="brand">re:store</div>
        </div>
        <nav className="sidebar-nav">
          <button className={`nav-item ${page === "dashboard" ? "active" : ""}`} onClick={() => go("dashboard")}><span className="nav-icon material-symbols-rounded">grid_view</span><span>대시보드</span></button>

          <SidebarGroup icon="clinical_notes" label="진단 및 계획" open={openMenu.diagnosisPlan} active={page.startsWith("diagnosis") || (page.startsWith("plan") && page !== "plan-result")} onToggle={() => setOpenMenu((prev) => ({ ...prev, diagnosisPlan: !prev.diagnosisPlan }))}>
            <SidebarSubItem active={page === "diagnosis-start" || page === "diagnosis-result" || page === "plan-generate" || page === "plan-assign" || page === "plan-preview" || page === "plan-detail"} onClick={() => go("diagnosis-start")}>진단 및 계획 생성하기</SidebarSubItem>
            <SidebarSubItem active={page === "diagnosis-history"} onClick={() => go("diagnosis-history")}>진단 이력 조회</SidebarSubItem>
            <SidebarSubItem active={page === "plan-history" || page === "plan-history-detail"} onClick={() => go("plan-history")}>계획 이력 조회</SidebarSubItem>
          </SidebarGroup>

          <button className={`nav-item ${page === "plan-result" ? "active" : ""}`} disabled={!currentPlanResult} onClick={() => go("plan-result")}><span className="nav-icon material-symbols-rounded">monitoring</span><span>성과추적</span></button>

          <button className={`nav-item ${page.startsWith("business") ? "active" : ""}`} onClick={() => go("business-list")}><span className="nav-icon material-symbols-rounded">storefront</span><span>사업장 관리</span></button>

          <SidebarGroup icon="menu_book" label="장부 관리" open={openMenu.ledger} active={page.startsWith("ledger") || page.startsWith("sales-") || page.startsWith("expense-")} onToggle={() => setOpenMenu((prev) => ({ ...prev, ledger: !prev.ledger }))}>
            <SidebarSubItem active={page === "ledger-main"} onClick={() => go("ledger-main")}>장부 메인</SidebarSubItem>
            <SidebarSubItem active={["ledger-sales", "ledger-entry", "sales-input"].includes(page)} onClick={() => goLedger("ledger-sales", "매출")}>매출 입력·내역</SidebarSubItem>
            <SidebarSubItem active={["ledger-expense", "expense-input"].includes(page)} onClick={() => goLedger("ledger-expense", "지출")}>지출 입력·내역</SidebarSubItem>
            <SidebarSubItem active={page === "ledger-loss"} onClick={() => goLedger("ledger-loss", "손실")}>손실 입력·내역</SidebarSubItem>
          </SidebarGroup>

          <SidebarGroup icon="inventory_2" label="상품 관리" open={openMenu.inventory} active={page.startsWith("product")} onToggle={() => setOpenMenu((prev) => ({ ...prev, inventory: !prev.inventory }))}>
            <SidebarSubItem active={page === "product-list"} onClick={() => go("product-list")}>상품 관리</SidebarSubItem>
            <SidebarSubItem active={page === "product-margin"} onClick={() => go("product-margin")}>목표 마진 관리</SidebarSubItem>
          </SidebarGroup>

          <button className={`nav-item ${page.startsWith("market") ? "active" : ""}`} onClick={() => go("market")}><span className="nav-icon material-symbols-rounded" aria-hidden="true">map</span><span>상권 분석</span></button>
          <button className={`nav-item ${page === "points" ? "active" : ""}`} onClick={() => go("points")}><span className="nav-icon material-symbols-rounded">toll</span><span>포인트 관리</span></button>
          <button className={`nav-item ${page.startsWith("account") ? "active" : ""}`} onClick={() => go("account-profile")}><span className="nav-icon material-symbols-rounded" aria-hidden="true">manage_accounts</span><span>마이페이지</span></button>
        </nav>

      </aside>
  );
}

export function AppHeader({
  account,
  business,
  businesses,
  businessSwitcherOpen,
  go,
  helpPopupOpen,
  logout,
  notificationOpen,
  notifications,
  notices,
  openNotification,
  page,
  ownerAccountsSeed,
  profileMenuOpen,
  selectedBusinessId,
  selectedOwnerId,
  selectBusiness,
  setBusinessSwitcherOpen,
  setHelpPopupOpen,
  setNotificationOpen,
  setNotifications,
  setProfileMenuOpen,
  setSidebarOpen,
  sidebarOpen,
  switchOwnerAccount,
  unreadNotificationCount,
}) {
  const unreadNotifications = notifications.filter((item) => !item.read);
  return (
        <header className="topbar app-header">
          <div className="header-left-zone">
            <button className={`header-menu-button ${sidebarOpen ? "active" : ""}`} onClick={() => setSidebarOpen((prev) => !prev)} aria-label={sidebarOpen ? "사이드바 닫기" : "사이드바 열기"}><span className="material-symbols-outlined text-2xl" aria-hidden="true">menu</span></button>
            <button className="header-logo-button" onClick={() => go("dashboard")} aria-label="re:store 대시보드로 이동">
              <span className="header-logo-text">RE:STORE</span>
            </button>
            <div className="header-primary-actions">
              <button className="header-action-button" onClick={() => { localStorage.setItem("restore-community-tab", "free"); window.location.href = "/community"; }}>커뮤니티 가기</button>
            </div>
          </div>
          <div className="header-right-zone">
            <div className="header-notification-wrap">
              <button className="header-icon-button header-bell-button" onClick={() => { setNotificationOpen((prev) => !prev); setHelpPopupOpen(false); setBusinessSwitcherOpen(false); setProfileMenuOpen(false); }} aria-label={`읽지 않은 알림 ${unreadNotificationCount}건`} aria-expanded={notificationOpen}>
                <span className="material-symbols-outlined text-2xl" aria-hidden="true">notifications</span>
                {unreadNotificationCount > 0 && <span className="header-alert-dot" aria-hidden="true" />}
              </button>
              {notificationOpen && (
                <section className="notification-popover header-notification-popover unified-notification-popover">
                  <div className="notification-popover-head">
                    <div><b>알림</b><small>읽지 않은 알림만 표시합니다.</small></div>
                    {unreadNotifications.length > 0 && <button onClick={() => setNotifications((prev) => prev.map((item) => ({ ...item, read: true })))}>모두 읽음</button>}
                  </div>
                  <div className="notification-list unread-only-list">
                    {unreadNotifications.length === 0 ? (
                      <div className="notification-empty-state">
                        <b>새 알림이 없습니다.</b>
                        <small>읽은 알림은 목록에서 숨겨집니다.</small>
                      </div>
                    ) : unreadNotifications.map((item) => (
                      <button key={item.id} className="unread" onClick={() => openNotification(item)}>
                        <span className="notification-dot" />
                        <span><b>{item.title}</b><small>{item.description}</small><time>{item.time}</time></span>
                      </button>
                    ))}
                  </div>
                  <div className="notification-popover-footer">
                    <button onClick={() => { setNotificationOpen(false); window.location.href = "/notices"; }}>공지사항 전체 보기</button>
                    <button onClick={() => { setNotificationOpen(false); window.location.href = "/support"; }}>고객센터 보기</button>
                  </div>
                </section>
              )}
            </div>
            <div className="header-business-switcher header-business-summary-wrap">
              {businessSwitcherOpen && (
                <div className="business-switcher-menu header-business-menu">
                  <div className="header-business-menu-title">
                    <b>사업장 선택</b>
                    <small>현재 관리할 사업장을 선택하세요.</small>
                  </div>
                  {businesses.map((item) => (
                    <button key={item.id} className={`header-business-option ${selectedBusinessId === item.id ? "selected" : ""}`} onClick={() => selectBusiness(item.id)}>
                      <span><b>{item.name}</b><small>{item.category} · {item.address}</small></span>
                      {selectedBusinessId === item.id && <strong>현재</strong>}
                    </button>
                  ))}
                  <button className="add-business-option" onClick={() => { setBusinessSwitcherOpen(false); go("business-register"); }}>＋ 사업장 추가</button>
                </div>
              )}
              <button className="header-business-summary" onClick={() => { setBusinessSwitcherOpen((prev) => !prev); setHelpPopupOpen(false); setNotificationOpen(false); setProfileMenuOpen(false); }} aria-expanded={businessSwitcherOpen}>
                <span className="header-business-text">
                  <small>현재 사업장</small>
                  <b>{businesses.find((item) => item.id === selectedBusinessId)?.name || business.name}</b>
                </span>
                <span className={`header-business-chevron material-symbols-outlined ${businessSwitcherOpen ? "open" : ""}`} aria-hidden="true">unfold_more</span>
              </button>
            </div>
            <div className="header-profile-wrap">
              <button className="header-profile-button reference-avatar-button" onClick={() => { setProfileMenuOpen((prev) => !prev); setHelpPopupOpen(false); setNotificationOpen(false); setBusinessSwitcherOpen(false); }} aria-expanded={profileMenuOpen} aria-label="사장님 프로필 메뉴">
                <img
                  alt="User Avatar"
                  className="reference-user-avatar"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuB6LiBq7LMvZXlaM9Yp7xixb9RiEB0Z1eWV1sxmXVM1kh5Sn539iyxdWPvcRDetRk4WvHiN4V0jqqhBnshkCMgYsDz9iKvuAyfOANjx0hF6SOiDsmwyRH9daSMHdQS-kEpsfBVnb3CpbCkqkRx8T0nmAIxSjoYag-noYbT4w3VUHi5uiEU3lPoro8LtdGhHB-SZzBWJF58_96ak4fLzGFZpf-PZxIFColMXrVSqYbfCg4TJcg9yGvjGebaitFy14-Og8C7a7YHGgS-FW3A"
                />
              </button>
              {profileMenuOpen && (
                <section className="header-profile-menu">
                  <div className="profile-menu-head">
                    <div><b>{account.nickname}</b><small>{account.email}</small></div>
                  </div>
                  <div className="profile-menu-account-list">
                    <small>계정 전환</small>
                    {ownerAccountsSeed.map((owner) => (
                      <button key={owner.id} className={selectedOwnerId === owner.id ? "selected" : ""} onClick={() => switchOwnerAccount(owner.id)}>
                        <span>{owner.nickname}</span><em>{owner.businessIds.length}개 사업장</em>
                      </button>
                    ))}
                  </div>
                  <button onClick={() => go("account-profile")}><span className="material-symbols-outlined" aria-hidden="true">account_circle</span>마이페이지</button>
                  <button onClick={() => { window.location.href = "/support"; }}><span className="material-symbols-outlined" aria-hidden="true">support_agent</span>고객센터</button>
                  <button className="logout" onClick={logout}><span className="material-symbols-outlined" aria-hidden="true">logout</span>로그아웃</button>
                </section>
              )}
            </div>
          </div>
        </header>
  );
}
