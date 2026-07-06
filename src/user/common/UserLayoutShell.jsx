import UserHeader from "./UserHeader";
import UserSidebar from "./UserSidebar";
import OwnerWorkspaceScreens from "./UserScreens";
import UserContextHelpPanel from "./UserContextHelpPanel";
import UserLayoutModals from "./UserLayoutModals";
import { getPageHelp } from "./pageHelp";

export default function UserLayoutShell({ layout, modals, navItems, screenContext }) {
  const currentPageHelp = getPageHelp(layout.page);

  return (
    <div className={`restore-app ${layout.sidebarOpen ? "sidebar-overlay-open" : ""} ${!layout.sidebarOpen && layout.sidebarHoverOpen ? "sidebar-hover-open" : ""}`.trim()}>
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
          ownerAccountsSeed={layout.ownerAccountsSeed}
          page={layout.page}
          profileMenuOpen={layout.profileMenuOpen}
          selectedBusinessId={layout.selectedBusinessId}
          selectedOwnerId={layout.selectedOwnerId}
          selectBusiness={layout.selectBusiness}
          setBusinessSwitcherOpen={layout.setBusinessSwitcherOpen}
          setHelpPopupOpen={layout.setHelpPopupOpen}
          setNotificationOpen={layout.setNotificationOpen}
          setProfileMenuOpen={layout.setProfileMenuOpen}
          setSidebarOpen={layout.setSidebarOpen}
          showAccountSwitcher={layout.showAccountSwitcher}
          sidebarOpen={layout.sidebarOpen}
          switchOwnerAccount={layout.switchOwnerAccount}
          unreadNotificationCount={layout.unreadNotificationCount}
        />

        {layout.helpPopupOpen && (
          <UserContextHelpPanel
            currentPageHelp={currentPageHelp}
            helpPanelPosition={layout.helpPanelPosition}
            onClose={() => layout.setHelpPopupOpen(false)}
          />
        )}

        <OwnerWorkspaceScreens
          key={screenContext.selectedBusinessId || "no-business"}
          screenContext={screenContext}
          page={layout.page}
          navItems={navItems}
        />
      </main>

      <UserLayoutModals {...modals} />
    </div>
  );
}
