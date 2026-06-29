import UserHeader from "../../user/common/UserHeader";
import CommunitySidebar from "./CommunitySidebar";

export default function CommunityLayoutFrame({ children, floatingChat = null, headerProps, showBanner = false, sidebarProps }) {
  return (
    <div className="community-page community-flow-page v80">
      <UserHeader {...headerProps} />

      <div className="community-center-wrap">
        {showBanner && (
          <div className="community-banner">
            <img src="/community-banner.png" alt="RE:STORE 커뮤니티 배너" className="community-banner-img" />
          </div>
        )}

        <div className="community-layout">
          <CommunitySidebar {...sidebarProps} />
          <main className="community-main">{children}</main>
        </div>
      </div>

      {floatingChat}
    </div>
  );
}
