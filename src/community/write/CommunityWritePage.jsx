import { useState } from "react";
import { ImageSlot } from "../common";

export default function CommunityWritePage({ mode, nickname, currentBusinessName, currentDistrict, onSubmit, onCancel }) {
  const [form, setForm] = useState({
    title: "",
    content: "",
    type: "제공",
    item: "",
    quantity: "",
    price: "",
    category: "공동 마케팅",
    role: "",
    place: currentDistrict,
    image: "",
  });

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
        <div className="write-page-head">
          <div>
            <small>{nickname} · {currentBusinessName}</small>
            <h1>{title}</h1>
            <p>작성한 글은 커뮤니티와 내가 작성한 글 목록에서 확인할 수 있습니다.</p>
          </div>
          <button type="button" onClick={onCancel}>목록으로</button>
        </div>
        <form className="community-write-panel page-mode" onSubmit={submit}>
          <label>
            제목
            <input value={form.title} onChange={(event) => update("title", event.target.value)} placeholder="제목을 입력하세요." />
          </label>

          {mode === "trade" && (
            <div className="write-grid">
              <label>구분<select value={form.type} onChange={(event) => update("type", event.target.value)}><option>제공</option><option>요청</option></select></label>
              <label>품목<input value={form.item} onChange={(event) => update("item", event.target.value)} /></label>
              <label>수량<input value={form.quantity} onChange={(event) => update("quantity", event.target.value)} /></label>
              <label>가격<input value={form.price} onChange={(event) => update("price", event.target.value)} placeholder="무료 또는 협의" /></label>
            </div>
          )}

          {mode === "collab" && (
            <div className="write-grid">
              <label>협업 분야<select value={form.category} onChange={(event) => update("category", event.target.value)}><option>공동 마케팅</option><option>공동 상품</option><option>공동 행사</option><option>콘텐츠 제작</option></select></label>
              <label>모집 대상<input value={form.role} onChange={(event) => update("role", event.target.value)} placeholder="예: 카페 2곳" /></label>
              <label>지역<input value={form.place} onChange={(event) => update("place", event.target.value)} /></label>
            </div>
          )}

          <label>
            상세 내용
            <textarea value={form.content} onChange={(event) => update("content", event.target.value)} placeholder="상세 내용을 입력하세요." />
          </label>
          {mode !== "collab" && <label className="image-upload-line">이미지 첨부<input type="file" accept="image/*" onChange={onImageChange} /></label>}
          {form.image && <ImageSlot src={form.image} alt="첨부 이미지 미리보기" />}
          <div className="community-modal-actions">
            <button type="button" onClick={onCancel}>취소</button>
            <button className="primary" type="submit">등록</button>
          </div>
        </form>
      </section>
    </main>
  );
}
