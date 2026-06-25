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
          <div className="write-page-info">
            <span className="write-author">
              {nickname} · {currentBusinessName}
            </span>

            <h1>{title}</h1>
          </div>
          <button type="button" onClick={onCancel}>목록으로</button>
        </div>
        <form className="community-write-panel page-mode" onSubmit={submit}>

          {/* 카테고리 */}
          <div className="write-category-row">
            <select
              value={form.category}
              onChange={(e) => update("category", e.target.value)}
            >
              <option>자유</option>
              <option>협업</option>
              <option>재고거래</option>
            </select>
          </div>

          {/* 제목 */}
          <div className="write-title-row">
            <input
              value={form.title}
              onChange={(e) => update("title", e.target.value)}
              placeholder="제목을 입력해 주세요."
            />
          </div>

          {/* 첨부파일 */}
          <div className="write-upload-row">
            <label htmlFor="uploadFile">
              📷 이미지 첨부
            </label>

            <input
              id="uploadFile"
              type="file"
              accept="image/*"
              onChange={onImageChange}
            />
          </div>

          {/* 내용 */}
          <div className="write-content-row">
            <textarea
              value={form.content}
              onChange={(e) => update("content", e.target.value)}
              placeholder="내용을 입력해 주세요."
            />
          </div>

          {form.image && (
            <ImageSlot
              src={form.image}
              alt="첨부 이미지"
            />
          )}

          <div className="community-modal-actions">
            <button type="button" onClick={onCancel}>
              취소
            </button>

            <button
              className="primary"
              type="submit"
            >
              등록
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}
