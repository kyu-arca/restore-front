export default function CommunitySidebar({
  selectedMenu,
  setSelectedMenu,
  nickname,
  currentIndustry,
  currentDistrict,
}) {
  return (
    <aside className="community-sidebar">

      <div className="profile-card">
        <h3>{nickname}</h3>
        <p>{currentIndustry}</p>
        <p>{currentDistrict}</p>
      </div>

      <div className="sidebar-menu">

        <button
          className={selectedMenu === "info" ? "active" : ""}
          onClick={() => setSelectedMenu("info")}
        >
          사용자 정보
        </button>

        <div className="menu-group">
          <div className="menu-title">
            활동 내역
          </div>

          <button
            className={selectedMenu === "free" ? "active" : ""}
            onClick={() => setSelectedMenu("free")}
          >
            자유게시판
          </button>

          <button
            className={selectedMenu === "collab" ? "active" : ""}
            onClick={() => setSelectedMenu("collab")}
          >
            협업게시판
          </button>

          <button
            className={selectedMenu === "trade" ? "active" : ""}
            onClick={() => setSelectedMenu("trade")}
          >
            재고거래게시판
          </button>
        </div>

      </div>
    </aside>
  );
}
