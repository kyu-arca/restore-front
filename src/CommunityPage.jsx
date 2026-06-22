import { useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router";
import { ownerAccountsSeed } from "./data/restoreMockData";
import "./CommunityPage.css";
import "./community-flow-v78.css";
import "./community-flow-v80.css";

const tabItems = [
  ["free", "자유게시판"],
  ["trade", "재고거래"],
  ["collab", "협업"],
  ["applications", "내가 작성한 글 목록"],
  ["messages", "다이렉트 채팅방"],
];

function uniquePostsById(posts) {
  const seen = new Set();
  return posts.filter((post) => {
    if (!post?.id || seen.has(post.id)) return false;
    seen.add(post.id);
    return true;
  });
}

function ownedPostsWithFallback(posts, nickname) {
  const mine = posts.filter((post) => (post.owner || post.author) === nickname);
  return uniquePostsById(mine.length > 0 ? mine : posts.slice(0, 1));
}

const initialFreePosts = [
  { id:"FREE-001", board:"자유글", industry:"카페", district:"마포구", dong:"연남동", title:"평일 오후 방문객을 늘린 프로모션 사례 공유합니다.", author:"연남커피지기", business:"리본카페 연남점", createdAt:"10분 전", summary:"오후 2시부터 5시까지 디저트 세트를 운영한 사례를 공유합니다.", content:"디저트 세트를 너무 복잡하게 구성하지 않고 대표 메뉴 2개만 묶었습니다. 손님이 고민할 시간을 줄이고 주문 흐름을 단순하게 만드는 것이 목적이었습니다. 적용 전후 매출은 아직 더 확인 중이라 단정하지는 않습니다.", likes:31, views:142, comments:[{ id:"C-1", author:"라떼연구소", business:"모어댄커피", time:"8분 전", text:"저희도 오후 시간대가 약해서 참고해보겠습니다." }, { id:"C-2", author:"골목알리미", business:"연남상권 알림", time:"5분 전", text:"행사 있는 주말에는 더 잘 맞을 것 같아요." }], image:"https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=520&q=60" },
  { id:"FREE-002", board:"자유글", industry:"카페", district:"마포구", dong:"연남동", title:"우유 단가가 올랐을 때 라떼 원가를 조정한 방법", author:"라떼연구소", business:"모어댄커피", createdAt:"45분 전", summary:"사이즈와 옵션 구성을 바꾸고 공급처를 비교하면서 가격 인상 폭을 줄인 과정을 공유합니다.", content:"라떼 메뉴만 가격을 올리기보다 옵션 구성을 조정했습니다. 고객 반응은 아직 더 확인이 필요합니다.", likes:39, views:198, comments:[{ id:"C-3", author:"카페선배", business:"카페 온더웨이", time:"30분 전", text:"옵션 조정 방식이 현실적인 것 같습니다." }] },
  { id:"FREE-003", board:"자유글", industry:"미용실", district:"광진구", dong:"화양동", title:"예약 취소율을 낮춘 안내 메시지 문구 공유", author:"살롱봄", business:"봄헤어", createdAt:"1시간 전", summary:"예약 하루 전 확인 메시지와 취소 규정을 간결하게 정리해 노쇼를 줄인 사례입니다.", content:"예약 하루 전 안내와 당일 변경 가능 시간을 함께 보냈습니다. 실제 효과는 기간을 더 두고 확인 중입니다.", likes:44, views:235, comments:[] },
  { id:"FREE-004", board:"자유글", industry:"카페", district:"성동구", dong:"성수동", title:"성수동 카페 사장님들 우천 시 매출 흐름 어때요?", author:"드롭준", business:"블렌어", createdAt:"어제", summary:"비 오는 날 포장 주문과 매장 주문 비중이 많이 달라지는지 궁금합니다.", content:"저희는 우천일에 배달앱 주문은 늘지만 객단가가 낮아지는 흐름이 있습니다. 다른 매장 사례도 궁금합니다.", likes:18, views:156, comments:[{ id:"C-4", author:"서울숲로스터", business:"숲길커피", time:"어제", text:"저희는 오전 포장이 오히려 늘었습니다." }] },
];

const initialTradePosts = [
  { id:"TRADE-001", type:"제공", title:"미개봉 바닐라 시럽 3병 제공합니다.", item:"바닐라 시럽", quantity:"3병", price:"무료 나눔", status:"모집 중", distanceKm:.35, owner:"연남커피지기", business:"리본카페 연남점", place:"연남동", createdAt:"25분 전", description:"메뉴 개편으로 남은 미개봉 상품입니다. 유통기한과 보관 상태를 확인한 뒤 거래할 수 있습니다.", inquiries:2, image:"https://images.unsplash.com/photo-1589733955941-5eeaf752f6dd?auto=format&fit=crop&w=520&q=60" },
  { id:"TRADE-002", type:"요청", title:"12온스 종이컵 200개를 요청합니다.", item:"12온스 종이컵", quantity:"200개", price:"협의", status:"모집 중", distanceKm:.62, owner:"모어사장", business:"모어댄커피", place:"연남동", createdAt:"3시간 전", description:"배송 지연으로 이번 주 사용할 컵이 부족합니다. 가까운 거리에서 직접 수령 가능합니다.", inquiries:1 },
  { id:"TRADE-003", type:"제공", title:"냉동 크루아상 생지 30개 판매합니다.", item:"크루아상 생지", quantity:"30개", price:"20,000원", status:"예약 중", distanceKm:1.2, owner:"디어대표", business:"디어모먼트", place:"송정동", createdAt:"어제", description:"발주 수량 착오로 남은 상품입니다. 냉동 상태로 보관 중입니다.", inquiries:4, image:"https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=520&q=60" },
];

const initialCollabPosts = [
  { id:"COLLAB-001", category:"공동 마케팅", title:"연남동 디저트 지도 공동 제작할 매장을 모집합니다.", role:"지도 참여 매장 4곳", period:"2026-06-18 ~ 2026-07-05", place:"연남동", owner:"리본사장", business:"리본카페 연남점", status:"모집 중", inquiries:2, description:"참여 매장의 대표 메뉴를 한 장의 지도로 제작해 각 매장과 SNS에서 함께 홍보하려고 합니다." },
  { id:"COLLAB-002", category:"공동 상품", title:"꽃집과 카페가 함께 만드는 여름 선물 세트 파트너를 찾습니다.", role:"꽃집 또는 소품점 1곳", period:"2026-07-01 ~ 2026-08-15", place:"마포구", owner:"온더웨이", business:"카페 온더웨이", status:"모집 중", inquiries:1, description:"음료 쿠폰과 미니 꽃다발을 결합한 선물 세트를 기획하고 판매 채널을 함께 운영합니다." },
  { id:"COLLAB-003", category:"공동 행사", title:"주말 플리마켓 부스를 함께 운영할 사장님을 구합니다.", role:"현장 운영 파트너 2명", period:"2026-06-27 ~ 2026-06-28", place:"서울숲", owner:"꽃길대표", business:"서울꽃집", status:"협의 중", inquiries:3, description:"부스 비용과 운영 시간을 나누고 각 매장의 상품을 함께 판매하는 방식입니다." },
];

function makeRoom(kind, target, nickname, businessName) {
  const owner = target.owner || target.author || "작성자";
  return {
    id: `ROOM-${target.id}-${Date.now()}`,
    kind,
    targetId: target.id,
    title: target.title,
    participants: [nickname, owner],
    partner: owner,
    updatedAt: "방금",
    unread: 0,
    messages: [
      { id: `SYS-${Date.now()}`, sender: "system", text: `${kind} 문의 대화방이 생성되었습니다.`, createdAt: "방금" },
      { id: `MSG-${Date.now()}`, sender: nickname, text: `${businessName}입니다. 글 보고 문의드립니다.`, createdAt: "방금" },
    ],
  };
}

function ReportButton({ label = "신고" }) {
  return <button type="button" className="community-report-button" onClick={() => alert("신고 사유를 선택합니다: 욕설/비방, 광고/도배, 사기 의심, 부적절한 내용, 기타")}>{label}</button>;
}

function ImageSlot({ src, alt, compact = false }) {
  return <div className={`community-image-slot right-image-slot ${compact ? "compact" : ""} ${src ? "has-image" : "empty"}`}>{src && <img src={src} alt={alt} />}</div>;
}

function CommunityHeader({ nickname, currentBusinessName, currentIndustry, currentDistrict, navigate, activeTab, onTabChange }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const openCommunityTab = (tab) => {
    onTabChange?.(tab);
    setMenuOpen(false);
  };

  return (
    <header className="community-header community-owner-header-v86 community-owner-header-v88">
      <div className="community-owner-header-inner-v86">
        <div className="header-left-zone community-header-left-v86">
          <div className="community-menu-wrap-v88">
            <button
              className="header-menu-button community-header-menu-v86 community-header-menu-v88"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="커뮤니티 게시판 메뉴 열기"
              aria-expanded={menuOpen}
            >
              <span className="material-symbols-outlined text-2xl" aria-hidden="true">menu</span>
            </button>
            {menuOpen && (
              <div className="community-header-dropdown-v88" role="menu" aria-label="커뮤니티 게시판 바로가기">
                <div className="community-header-dropdown-title-v88">게시판 바로가기</div>
                {tabItems.map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    role="menuitem"
                    className={activeTab === key ? "active" : ""}
                    onClick={() => openCommunityTab(key)}
                  >
                    <span>{label}</span>
                    {activeTab === key && <b>현재</b>}
                  </button>
                ))}
              </div>
            )}
          </div>
          <button className="header-logo-button community-header-logo-v86 community-header-logo-v87 community-header-logo-v88" onClick={() => navigate("/community")} aria-label="re:store 커뮤니티로 이동">
            <span className="community-logo-lockup-v87 community-logo-lockup-v88">
              <span className="header-logo-text community-logo-main-v87 community-logo-main-v88">RE:STORE<span className="community-logo-dot-v87 community-logo-dot-v88">·</span></span>
              <span className="community-logo-sub-v87 community-logo-sub-v88">community</span>
            </span>
          </button>
          <div className="header-primary-actions community-header-actions-v86">
            <button className="header-action-button" onClick={() => navigate("/app")}>내 관리 화면</button>
          </div>
        </div>
        <div className="header-right-zone community-header-right-v86">
          <div className="header-notification-wrap">
            <button className="header-icon-button header-bell-button" aria-label="커뮤니티 알림">
              <span className="material-symbols-outlined text-2xl" aria-hidden="true">notifications</span>
              <span className="header-alert-dot" aria-hidden="true" />
            </button>
          </div>
          <div className="header-business-switcher header-business-summary-wrap">
            <button className="header-business-summary" type="button" aria-label="현재 사업장 정보">
              <span className="header-business-text">
                <small>현재 사업장</small>
                <b>{currentBusinessName}</b>
              </span>
              <span className="header-business-chevron material-symbols-outlined" aria-hidden="true">unfold_more</span>
            </button>
          </div>
          <div className="header-profile-wrap">
            <button className="header-profile-button reference-avatar-button" aria-label={`${nickname} 프로필`}>
              <img
                alt="User Avatar"
                className="reference-user-avatar"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuB6LiBq7LMvZXlaM9Yp7xixb9RiEB0Z1eWV1sxmXVM1kh5Sn539iyxdWPvcRDetRk4WvHiN4V0jqqhBnshkCMgYsDz9iKvuAyfOANjx0hF6SOiDsmwyRH9daSMHdQS-kEpsfBVnb3CpbCkqkRx8T0nmAIxSjoYag-noYbT4w3VUHi5uiEU3lPoro8LtdGhHB-SZzBWJF58_96ak4fLzGFZpf-PZxIFColMXrVSqYbfCg4TJcg9yGvjGebaitFy14-Og8C7a7YHGgS-FW3A"
              />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}

function WritePage({ mode, nickname, currentBusinessName, currentIndustry, currentDistrict, currentDong, onSubmit, onCancel }) {
  const [form, setForm] = useState({ title:"", content:"", type:"제공", item:"", quantity:"", price:"", category:"공동 마케팅", role:"", place:currentDistrict, image:"" });
  const update = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));
  const title = mode === "trade" ? "재고거래 글 작성" : mode === "collab" ? "협업 글 작성" : "자유게시판 글 작성";
  const submit = (event) => {
    event.preventDefault();
    if (!form.title.trim() || !form.content.trim()) return alert("제목과 내용을 입력하세요.");
    onSubmit(form);
  };
  const onImageChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return update("image", "");
    update("image", URL.createObjectURL(file));
  };
  return (
    <main className="community-write-page-main">
      <section className="community-write-page card">
        <div className="write-page-head"><div><small>{nickname} · {currentBusinessName}</small><h1>{title}</h1><p>작성한 글은 커뮤니티와 내가 작성한 글 목록에서 확인할 수 있습니다.</p></div><button type="button" onClick={onCancel}>목록으로</button></div>
        <form className="community-write-panel page-mode" onSubmit={submit}>
          <label>제목<input value={form.title} onChange={(event) => update("title", event.target.value)} placeholder="제목을 입력하세요." /></label>
          {mode === "trade" && <div className="write-grid"><label>구분<select value={form.type} onChange={(event) => update("type", event.target.value)}><option>제공</option><option>요청</option></select></label><label>품목<input value={form.item} onChange={(event) => update("item", event.target.value)} /></label><label>수량<input value={form.quantity} onChange={(event) => update("quantity", event.target.value)} /></label><label>가격<input value={form.price} onChange={(event) => update("price", event.target.value)} placeholder="무료 또는 협의" /></label></div>}
          {mode === "collab" && <div className="write-grid"><label>협업 분야<select value={form.category} onChange={(event) => update("category", event.target.value)}><option>공동 마케팅</option><option>공동 상품</option><option>공동 행사</option><option>콘텐츠 제작</option></select></label><label>모집 대상<input value={form.role} onChange={(event) => update("role", event.target.value)} placeholder="예: 카페 2곳" /></label><label>지역<input value={form.place} onChange={(event) => update("place", event.target.value)} /></label></div>}
          <label>상세 내용<textarea value={form.content} onChange={(event) => update("content", event.target.value)} placeholder="상세 내용을 입력하세요." /></label>
          {mode !== "collab" && <label className="image-upload-line">이미지 첨부<input type="file" accept="image/*" onChange={onImageChange} /></label>}
          {form.image && <ImageSlot src={form.image} alt="첨부 이미지 미리보기" />}
          <div className="community-modal-actions"><button type="button" onClick={onCancel}>취소</button><button className="primary" type="submit">등록</button></div>
        </form>
      </section>
    </main>
  );
}

function FreeDetailPage({ post, liked, likeCount, onLike, onBack, canEdit = false, onUpdate }) {
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({ title: "", summary: "", content: "" });

  if (!post) return null;

  const openEdit = () => {
    setEditForm({ title: post.title || "", summary: post.summary || "", content: post.content || "" });
    setEditing(true);
  };
  const updateEditForm = (key, value) => setEditForm((prev) => ({ ...prev, [key]: value }));
  const saveEdit = (event) => {
    event.preventDefault();
    const title = editForm.title.trim();
    const content = editForm.content.trim();
    if (!title || !content) return alert("제목과 내용을 입력하세요.");
    onUpdate?.(post.id, { title, summary: editForm.summary.trim() || content.slice(0, 90), content });
    setEditing(false);
  };

  return (
    <main className="community-detail-main">
      <article className="free-detail-page card">
        <div className="detail-page-head free-detail-actions-v87">
          <button onClick={onBack}>← 목록으로</button>
          <div>
            {canEdit && <button className="primary-soft" onClick={openEdit}>수정하기</button>}
            <ReportButton label="게시글 신고" />
          </div>
        </div>

        {editing ? (
          <form className="free-detail-edit-panel-v87" onSubmit={saveEdit}>
            <div className="write-panel-head">
              <div>
                <small>자유게시판 글 수정</small>
                <h2>작성한 글을 수정합니다</h2>
              </div>
              <button type="button" onClick={() => setEditing(false)}>닫기</button>
            </div>
            <label>제목<input value={editForm.title} onChange={(event) => updateEditForm("title", event.target.value)} /></label>
            <label>목록 요약<input value={editForm.summary} onChange={(event) => updateEditForm("summary", event.target.value)} placeholder="비워두면 상세 내용을 기준으로 자동 표시됩니다." /></label>
            <label>상세 내용<textarea value={editForm.content} onChange={(event) => updateEditForm("content", event.target.value)} /></label>
            <div className="community-modal-actions">
              <button type="button" onClick={() => setEditing(false)}>취소</button>
              <button className="primary" type="submit">수정 완료</button>
            </div>
          </form>
        ) : (
          <>
            <div className="free-detail-layout">
              <div className="free-detail-body">
                <div className="community-post-top"><span className="community-badge free">{post.industry}</span><span>{post.createdAt}</span></div>
                <h1>{post.title}</h1>
                <div className="community-author"><b>{post.author}</b><span>{post.business}</span><span>{post.district} {post.dong}</span></div>
                <p>{post.content}</p>
                <div className="detail-action-row detail-like-row"><span>조회 {post.views}</span><span>댓글 {post.comments.length}</span><button className={`like-button ${liked ? "liked" : ""}`} onClick={onLike}>♡ 좋아요 {likeCount}</button></div>
              </div>
              <ImageSlot src={post.image} alt={post.title} />
            </div>
            <section className="comment-section"><h2>댓글 {post.comments.length}</h2>{post.comments.map((comment) => <div className="comment-row" key={comment.id}><div><b>{comment.author}</b><small>{comment.business} · {comment.time}</small><p>{comment.text}</p></div><ReportButton label="댓글 신고" /></div>)}<form className="comment-compose" onSubmit={(event) => event.preventDefault()}><input placeholder="댓글을 입력하세요." /><button className="primary">댓글 등록</button></form></section>
          </>
        )}
      </article>
    </main>
  );
}

function ActionRow({ onDetail, onInquiry, isMine = false }) {
  return <div className="trade-card-actions compact-actions"><button onClick={onDetail}>상세보기</button>{!isMine && <button className="primary" onClick={onInquiry}>문의</button>}</div>;
}

export default function CommunityPage() {
  const navigate = useNavigate();
  const loggedIn = localStorage.getItem("restore-demo-login") === "true";
  const role = localStorage.getItem("restore-demo-role");
  const currentOwnerId = localStorage.getItem("restore-account-id") || ownerAccountsSeed[0].id;
  const currentOwner = ownerAccountsSeed.find((item) => item.id === currentOwnerId) || ownerAccountsSeed[0];
  const nickname = localStorage.getItem("restore-nickname") || currentOwner.nickname;
  const currentIndustry = currentOwner.community.industry;
  const currentDistrict = currentOwner.community.district;
  const currentDong = currentOwner.community.dong;
  const currentBusinessName = currentOwner.community.mainBusiness;

  const [activeTab, setActiveTab] = useState(() => {
    const stored = localStorage.getItem("restore-community-tab");
    return tabItems.some(([key]) => key === stored) ? stored : "free";
  });
  const [keyword, setKeyword] = useState("");
  const [filterMyIndustry, setFilterMyIndustry] = useState(false);
  const [filterMyRegion, setFilterMyRegion] = useState(false);
  const [freePosts, setFreePosts] = useState(initialFreePosts);
  const [tradePosts, setTradePosts] = useState(initialTradePosts);
  const [collabPosts, setCollabPosts] = useState(initialCollabPosts);
  const [expanded, setExpanded] = useState(null);
  const [freeDetailId, setFreeDetailId] = useState(null);
  const [likedIds, setLikedIds] = useState([]);
  const [writeMode, setWriteMode] = useState(null);
  const [myPostTab, setMyPostTab] = useState("free");
  const [chatFilter, setChatFilter] = useState("전체");
  const [rooms, setRooms] = useState([]);
  const [selectedRoomId, setSelectedRoomId] = useState(null);
  const [draft, setDraft] = useState("");

  const requireOwner = (callback) => {
    if (!loggedIn || role !== "owner") {
      alert("사장님 로그인 후 이용할 수 있습니다.");
      navigate("/login");
      return;
    }
    callback();
  };

  const changeTab = (tab) => {
    localStorage.removeItem("restore-community-tab");
    setActiveTab(tab);
    setExpanded(null);
    setFreeDetailId(null);
    setKeyword("");
    setWriteMode(null);
  };

  const toggleLike = (id) => setLikedIds((prev) => prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]);
  const currentLike = (post) => post.likes + (likedIds.includes(post.id) ? 1 : 0);

  // eslint-disable-next-line react-hooks/preserve-manual-memoization
  const filteredFreePosts = useMemo(() => freePosts.filter((post) => {
    const industryMatch = !filterMyIndustry || post.industry === currentIndustry;
    const regionMatch = !filterMyRegion || post.district === currentDistrict;
    const keywordMatch = !keyword || [post.title, post.summary, post.author, post.business].some((value) => value?.includes(keyword));
    return industryMatch && regionMatch && keywordMatch;
  }), [freePosts, filterMyIndustry, filterMyRegion, currentIndustry, currentDistrict, keyword]); // eslint-disable-line react-hooks/preserve-manual-memoization

  const filteredTradePosts = useMemo(() => tradePosts.filter((post) => !keyword || [post.title, post.item, post.owner, post.business].some((value) => value?.includes(keyword))), [tradePosts, keyword]);
  const filteredCollabPosts = useMemo(() => collabPosts.filter((post) => !keyword || [post.title, post.category, post.owner, post.business].some((value) => value?.includes(keyword))), [collabPosts, keyword]);

  const openInquiryChat = (kind, target) => requireOwner(() => {
    if ((target.owner || target.author) === nickname) {
      setActiveTab("applications");
      setMyPostTab(kind === "협업" ? "collab" : "trade");
      alert("내가 작성한 글입니다. 내가 작성한 글 목록에서 상태를 변경하세요.");
      return;
    }
    const existing = rooms.find((room) => room.targetId === target.id && room.kind === kind);
    if (existing) {
      setSelectedRoomId(existing.id);
    } else {
      const room = makeRoom(kind, target, nickname, currentBusinessName);
      setRooms((prev) => [room, ...prev]);
      setSelectedRoomId(room.id);
      if (kind === "재고거래") setTradePosts((prev) => prev.map((item) => item.id === target.id ? { ...item, inquiries: (item.inquiries || 0) + 1 } : item));
      if (kind === "협업") setCollabPosts((prev) => prev.map((item) => item.id === target.id ? { ...item, inquiries: (item.inquiries || 0) + 1 } : item));
    }
    setActiveTab("messages");
  });

  const sendMessage = (event) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text || !selectedRoomId) return;
    setRooms((prev) => prev.map((room) => room.id === selectedRoomId ? { ...room, updatedAt:"방금", messages:[...room.messages, { id:`MSG-${Date.now()}`, sender:nickname, text, createdAt:"방금" }] } : room));
    setDraft("");
  };

  const leaveRoom = (roomId) => {
    setRooms((prev) => prev.filter((room) => room.id !== roomId));
    if (selectedRoomId === roomId) setSelectedRoomId(null);
  };

  const addPost = (form) => {
    if (writeMode === "trade") {
      setTradePosts((prev) => [{ id:`TRADE-${Date.now()}`, type:form.type, title:form.title, item:form.item || "미입력", quantity:form.quantity || "협의", price:form.price || "협의", status:"모집 중", distanceKm:0, owner:nickname, business:currentBusinessName, place:currentDong, createdAt:"방금", description:form.content, inquiries:0, image:form.image }, ...prev]);
      setActiveTab("trade");
    } else if (writeMode === "collab") {
      setCollabPosts((prev) => [{ id:`COLLAB-${Date.now()}`, category:form.category, title:form.title, role:form.role || "협의", period:"일정 협의", place:form.place || currentDistrict, owner:nickname, business:currentBusinessName, status:"모집 중", inquiries:0, description:form.content }, ...prev]);
      setActiveTab("collab");
    } else {
      setFreePosts((prev) => [{ id:`FREE-${Date.now()}`, board:"자유글", industry:currentIndustry, district:currentDistrict, dong:currentDong, title:form.title, author:nickname, business:currentBusinessName, createdAt:"방금", summary:form.content, content:form.content, likes:0, views:0, comments:[], image:form.image }, ...prev]);
      setActiveTab("free");
    }
    setWriteMode(null);
  };

  const updateOwnedStatus = (kind, id, status) => {
    if (kind === "trade") setTradePosts((prev) => prev.map((item) => item.id === id ? { ...item, status } : item));
    if (kind === "collab") setCollabPosts((prev) => prev.map((item) => item.id === id ? { ...item, status } : item));
  };

  const updateOwnedPost = (kind, id, changes) => {
    if (kind === "trade") setTradePosts((prev) => prev.map((item) => item.id === id ? { ...item, ...changes } : item));
    if (kind === "collab") setCollabPosts((prev) => prev.map((item) => item.id === id ? { ...item, ...changes } : item));
  };

  const updateFreePost = (id, changes) => {
    setFreePosts((prev) => prev.map((item) => item.id === id ? { ...item, ...changes } : item));
  };

  const selectedRoom = rooms.find((room) => room.id === selectedRoomId) || rooms.filter((room) => chatFilter === "전체" || room.kind === chatFilter)[0];
  const visibleRooms = rooms.filter((room) => chatFilter === "전체" || room.kind === chatFilter);
  const myFreePosts = freePosts.filter((post) => post.author === nickname).concat(freePosts.slice(0, 1));
  const myTradePosts = ownedPostsWithFallback(tradePosts, nickname);
  const myCollabPosts = ownedPostsWithFallback(collabPosts, nickname);
  const freeDetailPost = freePosts.find((post) => post.id === freeDetailId);

  if (writeMode) {
    return <div className="community-page community-flow-page v80"><CommunityHeader nickname={nickname} currentBusinessName={currentBusinessName} currentIndustry={currentIndustry} currentDistrict={currentDistrict} navigate={navigate} activeTab={activeTab} onTabChange={changeTab} /><WritePage mode={writeMode} nickname={nickname} currentBusinessName={currentBusinessName} currentIndustry={currentIndustry} currentDistrict={currentDistrict} currentDong={currentDong} onSubmit={addPost} onCancel={() => setWriteMode(null)} /></div>;
  }

  if (freeDetailId) {
    return <div className="community-page community-flow-page v80"><CommunityHeader nickname={nickname} currentBusinessName={currentBusinessName} currentIndustry={currentIndustry} currentDistrict={currentDistrict} navigate={navigate} activeTab={activeTab} onTabChange={changeTab} /><FreeDetailPage post={freeDetailPost} liked={likedIds.includes(freeDetailId)} likeCount={freeDetailPost ? currentLike(freeDetailPost) : 0} onLike={() => toggleLike(freeDetailId)} onBack={() => setFreeDetailId(null)} canEdit={freeDetailPost?.author === nickname || myFreePosts.some((post) => post.id === freeDetailId)} onUpdate={updateFreePost} /></div>;
  }

  return (
    <div className="community-page community-flow-page v80">
      <CommunityHeader nickname={nickname} currentBusinessName={currentBusinessName} currentIndustry={currentIndustry} currentDistrict={currentDistrict} navigate={navigate} activeTab={activeTab} onTabChange={changeTab} />
      <nav className="community-section-nav community-section-nav-v86" aria-label="커뮤니티 게시판 탭"><div>{tabItems.map(([key, label]) => <button key={key} className={activeTab === key ? "active" : ""} onClick={() => changeTab(key)}>{label}{key === "messages" && rooms.length > 0 && <b>{rooms.length}</b>}</button>)}</div></nav>

      <main>
        <section className="community-hero compact-community-hero"><div className="community-hero-copy"><span className="community-eyebrow">사장님 커뮤니티</span><h1>{tabItems.find(([key]) => key === activeTab)?.[1]}</h1><p>게시글, 재고거래, 협업 문의와 대화방을 한 흐름에서 확인합니다.</p>{!["applications", "messages"].includes(activeTab) && <div className="community-search"><input value={keyword} onChange={(event) => setKeyword(event.target.value)} placeholder="제목, 작성자, 사업장 검색" /><button>검색</button></div>}</div></section>

        <section className="community-container community-one-column">
          {activeTab === "free" && <>
            <div className="free-board-toolbar"><div className="free-board-tabs checkbox-filter-tabs clean-checkbox-tabs"><span className="free-all-label">전체 게시글</span><label className={filterMyIndustry ? "active" : ""}><input type="checkbox" checked={filterMyIndustry} onChange={(event) => setFilterMyIndustry(event.target.checked)} />내 업종</label><label className={filterMyRegion ? "active" : ""}><input type="checkbox" checked={filterMyRegion} onChange={(event) => setFilterMyRegion(event.target.checked)} />내 지역</label></div><button className="community-write-button" onClick={() => requireOwner(() => setWriteMode("free"))}>글 작성</button></div>
            <div className="community-filter-bar compact-auto-filter"><span>내 업종은 <b>{currentIndustry}</b>, 내 지역은 <b>{currentDistrict}</b> 기준으로 자동 적용됩니다.</span></div>
            <div className="community-post-list full-width card-list-v80">{filteredFreePosts.map((post) => <article className="community-post-card unified-community-card list-card-v80" key={post.id}><div className="community-card-row right-image-card"><div className="community-post-main"><div className="community-post-top"><span className="community-badge free">{post.industry}</span><span>{post.createdAt}</span></div><h3>{post.title}</h3><p>{post.summary}</p><div className="community-author"><b>{post.author}</b><span>{post.business}</span><span>{post.district} {post.dong}</span></div><div className="community-post-footer aligned-footer v80-footer"><span>조회 {post.views}</span><span>댓글 {post.comments.length}</span><button className={`like-button ${likedIds.includes(post.id) ? "liked" : ""}`} onClick={() => toggleLike(post.id)}>♡ {currentLike(post)}</button><button onClick={() => setFreeDetailId(post.id)}>상세보기</button></div></div><ImageSlot src={post.image} alt={post.title} /></div></article>)}</div>
          </>}

          {activeTab === "trade" && <>
            <div className="community-filter-bar trade-filters"><span>문의 버튼을 누르면 바로 다이렉트 채팅방이 생성됩니다.</span><button onClick={() => requireOwner(() => setWriteMode("trade"))}>재고거래 등록</button></div>
            <div className="trade-community-list card-list-v80">{filteredTradePosts.map((post) => { const open = expanded === post.id; const mine = post.owner === nickname; return <article className="trade-community-card unified-community-card trade-card-v80" key={post.id}><div className="trade-card-content"><div className="trade-community-card-main"><div className="trade-card-head"><span className={`trade-type-badge ${post.type}`}>{post.type}</span><span>{post.status}</span><span>{post.distanceKm < 1 ? `${Math.round(post.distanceKm * 1000)}m` : `${post.distanceKm}km`}</span></div><h3>{post.title}</h3><p>{post.description}</p><div className="trade-info-row"><span>{post.item}</span><span>{post.quantity}</span><span>{post.price}</span><span>{post.owner} · {post.place}</span><b>문의 {post.inquiries || 0}명</b></div></div><ImageSlot src={post.image} alt={post.title} compact /></div><ActionRow isMine={mine} onDetail={() => setExpanded(open ? null : post.id)} onInquiry={() => openInquiryChat("재고거래", post)} />{open && <div className="community-accordion-detail clean-detail-v80"><dl className="detail-dl"><div><dt>품목</dt><dd>{post.item}</dd></div><div><dt>수량</dt><dd>{post.quantity}</dd></div><div><dt>가격</dt><dd>{post.price}</dd></div><div><dt>상태</dt><dd>{post.status}</dd></div></dl><p>{post.description}</p></div>}</article>; })}</div>
          </>}

          {activeTab === "collab" && <>
            <div className="community-filter-bar collab-filters"><span>협업 문의도 다이렉트 채팅방으로 이어집니다.</span><button onClick={() => requireOwner(() => setWriteMode("collab"))}>협업 글 등록</button></div>
            <div className="trade-community-list card-list-v80">{filteredCollabPosts.map((post) => { const open = expanded === post.id; const mine = post.owner === nickname; return <article className="trade-community-card collab-as-trade unified-community-card trade-card-v80" key={post.id}><div className="trade-community-card-main"><div className="trade-card-head"><span className="trade-type-badge 협업">{post.category}</span><span>{post.status}</span><span>{post.place}</span></div><h3>{post.title}</h3><p>{post.description}</p><div className="trade-info-row"><span>{post.role}</span><span>{post.period}</span><span>{post.owner} · {post.business}</span><b>문의 {post.inquiries || 0}명</b></div></div><ActionRow isMine={mine} onDetail={() => setExpanded(open ? null : post.id)} onInquiry={() => openInquiryChat("협업", post)} />{open && <div className="community-accordion-detail clean-detail-v80"><dl className="detail-dl"><div><dt>모집 내용</dt><dd>{post.description}</dd></div><div><dt>업종/지역</dt><dd>{post.category} · {post.place}</dd></div><div><dt>진행 상태</dt><dd>{post.status}</dd></div></dl></div>}</article>; })}</div>
          </>}

          {activeTab === "applications" && <section className="my-posts-community card my-posts-v80"><div className="structure-tabs">{[["free","자유게시판"],["trade","재고거래"],["collab","협업"]].map(([key,label]) => <button key={key} className={myPostTab === key ? "active" : ""} onClick={() => setMyPostTab(key)}>{label}</button>)}</div>{myPostTab === "free" && <div className="application-list">{myFreePosts.map((post) => <article key={post.id}><div className="application-main"><h3>{post.title}</h3><small>자유게시판 · 댓글 {post.comments.length} · 신고 없음</small></div><button onClick={() => { setActiveTab("free"); setFreeDetailId(post.id); }}>자유게시판에서 보기</button></article>)}</div>}{myPostTab === "trade" && <EditableOwnedList items={myTradePosts} kind="trade" onStatus={updateOwnedStatus} onUpdate={updateOwnedPost} />}{myPostTab === "collab" && <EditableOwnedList items={myCollabPosts} kind="collab" onStatus={updateOwnedStatus} onUpdate={updateOwnedPost} />}</section>}

          {activeTab === "messages" && <section className="messenger-layout"><aside className="messenger-room-list"><div className="messenger-room-heading"><div><small>다이렉트 채팅방</small><h2>대화방</h2></div><b>{visibleRooms.length}</b></div><div className="structure-tabs compact-tabs">{["전체","재고거래","협업"].map((item) => <button key={item} className={chatFilter === item ? "active" : ""} onClick={() => setChatFilter(item)}>{item}</button>)}</div>{visibleRooms.length === 0 ? <div className="messenger-empty-small"><b>아직 대화방이 없습니다.</b><p>재고거래나 협업 글에서 문의를 누르면 대화방이 생성됩니다.</p></div> : visibleRooms.map((room) => <button key={room.id} className={`messenger-room-item ${selectedRoom?.id === room.id ? "active" : ""}`} onClick={() => setSelectedRoomId(room.id)}><span className="messenger-avatar">{room.partner.slice(0,1)}</span><span><b>{room.partner}</b><small>{room.kind}</small><em>{room.title}</em></span><time>{room.updatedAt}</time></button>)}</aside><div className="messenger-conversation">{selectedRoom ? <><div className="messenger-conversation-head"><div><span className="messenger-avatar">{selectedRoom.partner.slice(0,1)}</span><div><h3>{selectedRoom.title}</h3><p>{selectedRoom.kind} 문의 대화방입니다.</p></div></div><button className="danger-soft" onClick={() => leaveRoom(selectedRoom.id)}>채팅방 나가기</button></div><div className="messenger-messages">{selectedRoom.messages.map((message) => message.sender === "system" ? <div className="messenger-system" key={message.id}>{message.text}</div> : <div className={`messenger-bubble-row ${message.sender === nickname ? "mine" : ""}`} key={message.id}><div className="messenger-bubble"><b>{message.sender}</b><p>{message.text}</p><time>{message.createdAt}</time></div></div>)}</div><form className="messenger-composer" onSubmit={sendMessage}><textarea value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="메시지를 입력하세요." /><button className="primary">전송</button></form></> : <div className="messenger-empty"><b>대화방을 선택하세요.</b></div>}</div></section>}
        </section>
      </main>
    </div>
  );
}

function EditableOwnedList({ items, kind, onStatus, onUpdate }) {
  const [editing, setEditing] = useState(null);
  const options = kind === "trade" ? ["모집 중", "예약 중", "거래 중", "완료", "취소"] : ["모집 중", "문의 중", "진행 중", "확정", "완료", "취소"];

  const openEdit = (event, item) => {
    event.preventDefault();
    event.stopPropagation();
    setEditing({
      id: item.id,
      title: item.title || "",
      description: item.description || "",
      status: item.status || options[0],
      meta: kind === "trade"
        ? `${item.item || "품목 미입력"} · ${item.quantity || "수량 협의"} · ${item.price || "가격 협의"}`
        : `${item.category || "협업"} · ${item.role || "모집 대상 협의"} · ${item.place || "지역 협의"}`,
    });
  };

  const closeEdit = () => setEditing(null);
  const updateEditing = (key, value) => setEditing((prev) => ({ ...prev, [key]: value }));
  const saveEdit = (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (!editing?.title.trim() || !editing?.description.trim()) return alert("제목과 상세 내용을 입력하세요.");
    onUpdate(kind, editing.id, {
      title: editing.title.trim(),
      description: editing.description.trim(),
      status: editing.status,
    });
    closeEdit();
  };

  const editDialog = editing ? (
    <div
      className="owned-edit-overlay-v89"
      role="dialog"
      aria-modal="true"
      aria-label="내가 작성한 글 상세 수정"
      onMouseDown={(event) => event.stopPropagation()}
      onClick={(event) => event.stopPropagation()}
    >
      <form className="owned-edit-dialog-v89" onSubmit={saveEdit} onMouseDown={(event) => event.stopPropagation()}>
        <div className="write-panel-head">
          <div>
            <small>{kind === "trade" ? "재고거래" : "협업"} 상세/수정</small>
            <h3>{editing.title}</h3>
            <p>{editing.meta}</p>
          </div>
          <button type="button" onClick={closeEdit}>닫기</button>
        </div>
        <label>제목<input value={editing.title} onChange={(event) => updateEditing("title", event.target.value)} /></label>
        <label>상세 내용<textarea value={editing.description} onChange={(event) => updateEditing("description", event.target.value)} /></label>
        <label>상태<select value={editing.status} onChange={(event) => updateEditing("status", event.target.value)}>{options.map((status) => <option key={status}>{status}</option>)}</select></label>
        <div className="community-modal-actions">
          <button type="button" onClick={closeEdit}>취소</button>
          <button className="primary" type="submit">수정 완료</button>
        </div>
      </form>
    </div>
  ) : null;

  return (
    <div className="application-list owned-list-v80 owned-list-v89">
      {items.map((item) => (
        <article key={`${kind}-${item.id}`}>
          <div className="application-main">
            <h3>{item.title}</h3>
            <small>{kind === "trade" ? "재고거래" : "협업"} · 문의 {item.inquiries || 0}명 · 신고 없음</small>
          </div>
          <span className={`application-status ${item.status}`}>{item.status}</span>
          <select value={item.status} onChange={(event) => onStatus(kind, item.id, event.target.value)}>
            {options.map((status) => <option key={status}>{status}</option>)}
          </select>
          <button type="button" onClick={(event) => openEdit(event, item)}>상세/수정</button>
        </article>
      ))}
      {editDialog && typeof document !== "undefined" ? createPortal(editDialog, document.body) : editDialog}
    </div>
  );
}

