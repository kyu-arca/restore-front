import { SidebarGroup, SidebarSubItem } from "../../atoms";

const boardMenus = [
  { key: "all", label: "전체글보기" },
  { key: "free", label: "자유게시판" },
  { key: "collab", label: "협업게시판" },
  { key: "trade", label: "재고거래게시판" },
];

const myActivityMenus = [
  { key: "my-posts", label: "작성글" },
  { key: "my-comments", label: "작성댓글" },
  { key: "my-commented", label: "댓글단 글" },
  { key: "my-liked", label: "좋아요한 글" },
];

const applicationMenus = [
  { key: "received-applications", label: "받은 신청" },
  { key: "sent-applications", label: "보낸 신청" },
];

export default function CommunitySidebar({
  selectedMenu,
  setSelectedMenu,
  openMenu,
  setOpenMenu,
  sidebarOpen = false,
  onSidebarHoverEnter = () => {},
  onSidebarHoverLeave = () => {},
  nickname,
  currentIndustry,
  currentDistrict,
  currentBusinessName,
  joinedAt,
  profileImageUrl,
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

      <div className="sidebar-profile-card">
        <div className="sidebar-avatar">
          {profileImageUrl ? (
            <img
              src={`http://localhost:8080${profileImageUrl}`}
              alt={nickname}
              style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "12px" }}
            />
          ) : (
            <span>{nickname?.[0] ?? "U"}</span>
          )}
        </div>
        <div className="sidebar-profile-info">
          <strong className="sidebar-nickname">{nickname}</strong>
          <span className="sidebar-joined">{joinedAt ?? "2024.11.26"}</span>
          <span className="sidebar-business">{currentBusinessName}</span>
          <span className="sidebar-region">
            {currentIndustry} · {currentDistrict}
          </span>
        </div>
      </div>

      <hr className="sidebar-divider" />

      <nav className="sidebar-nav">
        <SidebarGroup
          icon="forum"
          label="게시판"
          open={openMenu.communityBoard}
          active={boardMenus.some(({ key }) => key === selectedMenu)}
          onToggle={() =>
            setOpenMenu((prev) => ({
              ...prev,
              communityBoard: !prev.communityBoard,
            }))
          }
        >
          {boardMenus.map(({ key, label }) => ( 
            <SidebarSubItem
              key={key}
              active={selectedMenu === key}
              onClick={() => setSelectedMenu(key)}
            >
              {label}
            </SidebarSubItem>
          ))}
        </SidebarGroup>

        <SidebarGroup
          icon="person"
          label="내 활동"
          open={openMenu.communityActivity}
          active={myActivityMenus.some(({ key }) => key === selectedMenu)}
          onToggle={() =>
            setOpenMenu((prev) => ({
              ...prev,
              communityActivity: !prev.communityActivity,
            }))
          }
        >
          {myActivityMenus.map(({ key, label }) => (
            <SidebarSubItem
              key={key}
              active={selectedMenu === key}
              onClick={() => setSelectedMenu(key)}
            >
              {label}
            </SidebarSubItem>
          ))}
        </SidebarGroup>

        <SidebarGroup
          icon="handshake"
          label="협업 신청"
          open={openMenu.communityApplications}
          active={applicationMenus.some(({ key }) => key === selectedMenu)}
          onToggle={() =>
            setOpenMenu((prev) => ({
              ...prev,
              communityApplications: !prev.communityApplications,
            }))
          }
        >
          {applicationMenus.map(({ key, label }) => (
            <SidebarSubItem
              key={key}
              active={selectedMenu === key}
              onClick={() => setSelectedMenu(key)}
            >
              {label}
            </SidebarSubItem>
          ))}
        </SidebarGroup>
      </nav>
    </aside>
  );
}
