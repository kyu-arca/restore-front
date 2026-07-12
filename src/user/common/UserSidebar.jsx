import clsx from "clsx";
import { AppIcon, SidebarGroup, SidebarSubItem } from "../../atoms";

export default function UserSidebar({
  page,
  openMenu,
  setOpenMenu,
  go,
  goLedger,
  currentPlanResult = null,
  sidebarOpen = false,
  onSidebarHoverEnter = () => {},
  onSidebarHoverLeave = () => {},
}) {
  return (
    <aside
      className="sidebar"
      onMouseEnter={() => {
        if (!sidebarOpen) onSidebarHoverEnter();
      }}
      onMouseLeave={() => {
        if (!sidebarOpen) onSidebarHoverLeave();
      }}
    >
      <div className="brand-row">
        <div className="brand">re:store</div>
      </div>
      <nav className="sidebar-nav">
        <button
          className={clsx("nav-item", page === "dashboard" && "active")}
          onClick={() => go("dashboard")}
        >
          <AppIcon name="grid_view" className="nav-icon" />
          <span>대시보드</span>
        </button>

        <SidebarGroup
          icon="clinical_notes"
          label="진단 및 계획"
          open={openMenu.diagnosisPlan}
          active={
            page.startsWith("diagnosis") ||
            (page.startsWith("plan") && page !== "plan-result")
          }
          onToggle={() =>
            setOpenMenu((prev) => ({
              ...prev,
              diagnosisPlan: !prev.diagnosisPlan,
            }))
          }
        >
          <SidebarSubItem
            active={
              page === "diagnosis-start" ||
              page === "diagnosis-result" ||
              page === "diagnosis-loading" ||
              page === "plan-generate" ||
              page === "plan-assign" ||
              page === "plan-preview" ||
              page === "plan-detail"
            }
            onClick={() => go("diagnosis-start")}
          >
            진단 및 계획 생성하기
          </SidebarSubItem>
          <SidebarSubItem
            active={
              page === "diagnosis-history" ||
              page === "diagnosis-history-detail"
            }
            onClick={() => go("diagnosis-history")}
          >
            진단 이력 조회
          </SidebarSubItem>
          <SidebarSubItem
            active={page === "plan-history" || page === "plan-history-detail"}
            onClick={() => go("plan-history")}
          >
            계획 이력 조회
          </SidebarSubItem>
        </SidebarGroup>

        <SidebarGroup
          icon="monitoring"
          label="성과 확인"
          open={openMenu.performance}
          active={page.startsWith("performance") || page === "plan-result"}
          onToggle={() =>
            setOpenMenu((prev) => ({ ...prev, performance: !prev.performance }))
          }
        >
          <SidebarSubItem
            active={
              page === "performance" ||
              page === "performance-loading" ||
              page === "performance-result" ||
              page === "plan-result"
            }
            onClick={() => go("performance")}
          >
            성과 확인하기
          </SidebarSubItem>
          <SidebarSubItem
            active={
              page === "performance-history" ||
              page === "performance-detail" ||
              page === "performance-history-detail"
            }
            onClick={() => go("performance-history")}
          >
            성과 확인 이력
          </SidebarSubItem>
        </SidebarGroup>

        <button
          className={clsx("nav-item", page.startsWith("business") && "active")}
          onClick={() => go("business-list")}
        >
          <AppIcon name="storefront" className="nav-icon" />
          <span>사업장 관리</span>
        </button>

        <SidebarGroup
          icon="menu_book"
          label="장부 관리"
          open={openMenu.ledger}
          active={
            page.startsWith("ledger") ||
            page.startsWith("sales-") ||
            page.startsWith("expense-") ||
            page === "loss-input"
          }
          onToggle={() =>
            setOpenMenu((prev) => ({ ...prev, ledger: !prev.ledger }))
          }
        >
          <SidebarSubItem
            active={page === "ledger-main"}
            onClick={() => go("ledger-main")}
          >
            장부 메인
          </SidebarSubItem>
          <SidebarSubItem
            active={["ledger-sales", "ledger-entry", "sales-input"].includes(
              page,
            )}
            onClick={() => goLedger("ledger-sales", "매출")}
          >
            매출 입력·내역
          </SidebarSubItem>
          <SidebarSubItem
            active={["ledger-expense", "expense-input"].includes(page)}
            onClick={() => goLedger("ledger-expense", "지출")}
          >
            지출 입력·내역
          </SidebarSubItem>
          <SidebarSubItem
            active={["ledger-loss", "loss-input"].includes(page)}
            onClick={() => goLedger("ledger-loss", "손실")}
          >
            손실 입력·내역
          </SidebarSubItem>
        </SidebarGroup>

        <SidebarGroup
          icon="inventory_2"
          label="상품 관리"
          open={openMenu.inventory}
          active={page.startsWith("product")}
          onToggle={() =>
            setOpenMenu((prev) => ({ ...prev, inventory: !prev.inventory }))
          }
        >
          <SidebarSubItem
            active={page === "product-list"}
            onClick={() => go("product-list")}
          >
            상품 관리
          </SidebarSubItem>
          <SidebarSubItem
            active={page === "product-margin"}
            onClick={() => go("product-margin")}
          >
            목표 마진 관리
          </SidebarSubItem>
        </SidebarGroup>

        <SidebarGroup
          icon="map"
          label="상권 분석"
          open={openMenu.market}
          active={page.startsWith("market")}
          onToggle={() =>
            setOpenMenu((prev) => ({ ...prev, market: !prev.market }))
          }
        >
          <SidebarSubItem
            active={page === "market"}
            onClick={() => go("market")}
          >
            상권 분석
          </SidebarSubItem>
          <SidebarSubItem
            active={page === "market-history" || page === "market-detail"}
            onClick={() => go("market-history")}
          >
            상권분석 이력 조회
          </SidebarSubItem>
        </SidebarGroup>
        <button
          className={clsx("nav-item", page === "points" && "active")}
          onClick={() => go("points")}
        >
          <AppIcon name="toll" className="nav-icon" />
          <span>포인트 & 결제 관리</span>
        </button>
        <button
          className={clsx("nav-item", page.startsWith("account") && "active")}
          onClick={() => go("account-profile")}
        >
          <AppIcon name="manage_accounts" className="nav-icon" />
          <span>마이페이지</span>
        </button>
      </nav>
    </aside>
  );
}
