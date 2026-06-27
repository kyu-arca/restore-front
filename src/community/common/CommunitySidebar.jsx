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
  nickname,
  currentIndustry,
  currentDistrict,
  currentBusinessName,
  joinedAt,
}) {
  return (
    <aside className="community-sidebar">

      {/* 프로필 카드 */}
      <div className="sidebar-profile-card">
        <div className="sidebar-avatar">
          <span>{nickname?.[0] ?? "U"}</span>
        </div>
        <div className="sidebar-profile-info">
          <strong className="sidebar-nickname">{nickname}</strong>
          <span className="sidebar-joined">{joinedAt ?? "2024.11.26"}</span>
          <span className="sidebar-business">{currentBusinessName}</span>
          <span className="sidebar-region">{currentIndustry} · {currentDistrict}</span>
        </div>
      </div>

      <hr className="sidebar-divider" />

      {/* 게시판 */}
      <div className="sidebar-section">
        <div className="sidebar-section-title">★ 게시판</div>
        <ul className="sidebar-menu-list">
          {boardMenus.map(({ key, label }) => (
            <li key={key}>
              <button
                className={`sidebar-menu-item ${selectedMenu === key ? "active" : ""}`}
                onClick={() => setSelectedMenu(key)}
              >
                <span className="sidebar-menu-icon">▣</span>
                <span className="sidebar-menu-label">{label}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <hr className="sidebar-divider" />

      {/* 내 활동 */}
      <div className="sidebar-section">
        <div className="sidebar-section-title">내 활동</div>
        <ul className="sidebar-menu-list">
          {myActivityMenus.map(({ key, label }) => (
            <li key={key}>
              <button
                className={`sidebar-menu-item ${selectedMenu === key ? "active" : ""}`}
                onClick={() => setSelectedMenu(key)}
              >
                <span className="sidebar-menu-icon">▣</span>
                <span className="sidebar-menu-label">{label}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* 협업 신청 */}
      <hr className="sidebar-divider" />

      <div className="sidebar-section">
        <div className="sidebar-section-title">
          협업 신청
        </div>

        <ul className="sidebar-menu-list">
          {applicationMenus.map(({ key, label }) => (
            <li key={key}>
              <button
                className={`sidebar-menu-item ${
                  selectedMenu === key ? "active" : ""
                }`}
                onClick={() => setSelectedMenu(key)}
              >
                <span className="sidebar-menu-icon">▣</span>
                <span className="sidebar-menu-label">{label}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

    </aside>
  );
}
