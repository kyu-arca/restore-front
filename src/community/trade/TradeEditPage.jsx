import { useState } from "react";
import TiptapEditor from "../write/TiptapEditor";
import { getTradeStatusClassName, getTradeStatusLabel } from "./tradeStatus";

export default function TradeEditPage({ post, onSave, onCancel }) {
  const [form, setForm] = useState({
    title: post.title || "",
    product: post.item || "",
    quantity: post.quantity || "",
    price: post.price || "",
    region: post.place || "",
    status: post.status || "판매중",
    content: post.description || "",
    images: [], // 기존 이미지는 URL이라 File 객체 없음
  });

  const update = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    update("images", [file]);
  };

  const removeImage = () => update("images", []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return alert("제목을 입력하세요.");
    const isEmpty = !form.content || form.content === "<p></p>" || form.content.trim() === "";
    if (isEmpty) return alert("상세 설명을 입력하세요.");
    onSave(post.id, form);
  };

  // 기존 이미지 미리보기: 새 파일이면 createObjectURL, 아니면 기존 URL
  const previewSrc = form.images.length > 0
    ? URL.createObjectURL(form.images[0])
    : post.image || null;

  return (
    <main className="community-write-page-main">
      <section className="community-write-page card">

        {/* 헤더 */}
        <div className="write-page-head">
          <div>
            <span className="write-badge">✏️ 게시글 수정</span>
            <h1>재고거래 게시글 수정</h1>
            <p className="write-description">내용을 수정한 후 저장하세요.</p>
          </div>
          <button type="button" className="outline" onClick={onCancel}>
            ← 돌아가기
          </button>
        </div>

        <form className="community-write-panel" onSubmit={handleSubmit}>

          {/* 제목 */}
          <div className="form-group">
            <label>제목</label>
            <input
              value={form.title}
              onChange={(e) => update("title", e.target.value)}
              placeholder="예) 일회용 컵 재고 판매합니다."
            />
          </div>

          {/* 품목 / 수량 */}
          <div className="write-category-row">
            <div className="form-group">
              <label>품목</label>
              <input
                value={form.product}
                onChange={(e) => update("product", e.target.value)}
                placeholder="예) 일회용 컵"
              />
            </div>
            <div className="form-group">
              <label>수량</label>
              <input
                type="number"
                value={form.quantity}
                onChange={(e) => update("quantity", e.target.value)}
                placeholder="100"
              />
            </div>
          </div>

          {/* 가격 / 거래지역 */}
          <div className="write-category-row">
            <div className="form-group">
              <label>가격</label>
              <input
                type="number"
                value={form.price}
                onChange={(e) => update("price", e.target.value)}
                placeholder="50000"
              />
            </div>
            <div className="form-group">
              <label>거래지역</label>
              <input
                value={form.region}
                onChange={(e) => update("region", e.target.value)}
                placeholder="예) 수원시 영통구"
              />
            </div>
          </div>

          {/* 상태 */}
          <div className="form-group">
            <label>거래 상태</label>
            <span className={`trade-status-badge trade-status-${getTradeStatusClassName(post)}`}>
              {getTradeStatusLabel(post)}
            </span>
            <p className="write-form-hint">
              거래 상태는 채팅방에서 자동으로 변경됩니다.
            </p>
          </div>

          {/* 이미지 */}
          <div className="form-group">
            <label>상품 이미지 <small style={{ color: "#aaa", fontWeight: 400 }}>1장</small></label>
            <div className="trade-image-upload">
              {!previewSrc ? (
                <label className="trade-upload-box">
                  <span className="upload-icon">📷</span>
                  <span>사진 추가</span>
                  <small>JPG, PNG</small>
                  <input
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={handleImageChange}
                  />
                </label>
              ) : (
                <div className="trade-image-single">
                  <img
                    src={previewSrc}
                    alt="상품 이미지"
                    className="trade-image-preview"
                  />
                  <button
                    type="button"
                    className="trade-image-remove"
                    onClick={removeImage}
                  >
                    ✕
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* 상세 설명 */}
          <div className="form-group">
            <label>상세 설명</label>
            <div className="editor-wrapper trade-editor">
              <TiptapEditor
                value={form.content}
                onChange={(value) => update("content", value)}
                showAttachment={false}
              />
            </div>
          </div>

          {/* 안내 */}
          <div className="write-form-notice">
            <p>📦 재고거래 수정 안내</p>
            <ul>
              <li>실제 상품 사진을 등록해주세요.</li>
              <li>수량과 가격을 정확하게 입력해주세요.</li>
              <li>상품 상태를 상세 설명에 함께 작성해주세요.</li>
              <li>거래 완료 시 상태를 "거래완료"로 변경해주세요.</li>
            </ul>
          </div>

          {/* 버튼 */}
          <div className="community-modal-actions">
            <button type="button" className="secondary" onClick={onCancel}>
              취소
            </button>
            <button type="submit" className="primary">
              수정 완료
            </button>
          </div>

        </form>
      </section>
    </main>
  );
}
