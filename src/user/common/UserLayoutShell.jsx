import UserHeader from "./UserHeader";
import UserSidebar from "./UserSidebar";
import OwnerWorkspaceScreens from "./UserScreens";
import UserContextHelpPanel from "./UserContextHelpPanel";
import UserLayoutModals from "./UserLayoutModals";
import { getPageHelp } from "./pageHelp";

const LEDGER_THEME_PAGES = new Set([
  "ledger",
  "ledger-main",
  "ledger-entry",
  "ledger-sales",
  "ledger-expense",
  "ledger-loss",
  "ledger-factor-detail",
  "sales-input",
  "sales-mapping-review",
  "expense-input",
  "loss-input",
]);

export default function UserLayoutShell({
  layout,
  modals,
  navItems,
  screenContext,
}) {
  const currentPageHelp = getPageHelp(layout.page);
  const workspaceThemeClass = LEDGER_THEME_PAGES.has(layout.page)
    ? "owner-ledger-theme"
    : "owner-brown-theme";

  return (
    <div
      className={`restore-app ${layout.sidebarOpen ? "sidebar-overlay-open" : ""} ${!layout.sidebarOpen && layout.sidebarHoverOpen ? "sidebar-hover-open" : ""}`.trim()}
    >
      {!layout.sidebarOpen && (
        <div
          className="sidebar-hover-strip"
          aria-hidden="true"
          onMouseEnter={layout.openSidebarPreview}
          onMouseLeave={layout.closeSidebarPreview}
        />
      )}
      <UserSidebar
        page={layout.page}
        openMenu={layout.openMenu}
        setOpenMenu={layout.setOpenMenu}
        go={layout.go}
        goLedger={layout.goLedger}
        diagnosisRequested={layout.diagnosisRequested}
        savedPlan={layout.savedPlan}
        currentPlanResult={layout.currentPlanResult}
        sidebarOpen={layout.sidebarOpen}
        onSidebarHoverEnter={layout.openSidebarPreview}
        onSidebarHoverLeave={layout.closeSidebarPreview}
      />
      <main className="main">
        <UserHeader
          account={layout.account}
          business={layout.business}
          businesses={layout.businesses}
          businessSwitcherOpen={layout.businessSwitcherOpen}
          go={layout.go}
          helpPopupOpen={layout.helpPopupOpen}
          logout={layout.logout}
          markAllNotificationsRead={layout.markAllNotificationsRead}
          notificationOpen={layout.notificationOpen}
          notifications={layout.notifications}
          notices={layout.notices}
          openNotification={layout.openNotification}
          page={layout.page}
          profileMenuOpen={layout.profileMenuOpen}
          selectedBusinessId={layout.selectedBusinessId}
          selectBusiness={layout.selectBusiness}
          setBusinessSwitcherOpen={layout.setBusinessSwitcherOpen}
          setHelpPopupOpen={layout.setHelpPopupOpen}
          setNotificationOpen={layout.setNotificationOpen}
          setProfileMenuOpen={layout.setProfileMenuOpen}
          setSidebarOpen={layout.setSidebarOpen}
          sidebarOpen={layout.sidebarOpen}
          unreadNotificationCount={layout.unreadNotificationCount}
        />

        {layout.helpPopupOpen && (
          <UserContextHelpPanel
            currentPageHelp={currentPageHelp}
            helpPanelPosition={layout.helpPanelPosition}
            onClose={() => layout.setHelpPopupOpen(false)}
          />
        )}

        <div
          className={`owner-workspace-content owner-page-${layout.page} ${workspaceThemeClass}`}
        >
          <OwnerWorkspaceScreens
            key={screenContext.selectedBusinessId || "no-business"}
            screenContext={screenContext}
            page={layout.page}
            navItems={navItems}
          />
        </div>
      </main>

      <div id="owner-modal-root" className="owner-modal-root" />
      <UserLayoutModals {...modals} />
    </div>
  );
}
