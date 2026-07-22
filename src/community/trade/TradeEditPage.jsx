import { useState } from "react";
import DateField from "../../atoms/DateField";
import { resolvePostImageUrl } from "../common/postImageHtml";
import useObjectUrl from "../hooks/useObjectUrl";
import TiptapEditor from "../write/TiptapEditor";
import { getTradeStatusClassName, getTradeStatusLabel } from "./tradeStatus";
import { updateTradePost } from "./tradeApi";
import { isCommunityContentEmpty } from "../common/communityContent";

export default function TradeEditPage({ post, onSave, onCancel }) {
  const [form, setForm] = useState({
    title: post.title || "",
    product: post.item || "",
    quantity: post.quantity || "",
    price: post.price || "",
    region: post.place || "",
    status: post.status || "모집중",
    content: post.description || "",
    images: [], // 기존 이미지는 URL이라 File 객체 없음
    removeImage: false, // ← 추가: 기존 이미지 삭제 여부
    requiredDate: post.requiredDate || "",    
    expirationDate: post.expirationDate || "", 
  });
  const [submitting, setSubmitting] = useState(false);
  const newImagePreview = useObjectUrl(form.images[0] ?? null);

  const update = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const removeImage = () => {
    setForm((prev) => ({ ...prev, images: [], removeImage: true }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setForm((prev) => ({ ...prev, images: [file], removeImage: false })); // 새로 첨부하면 삭제 플래그는 취소
  };

  // previewSrc도 removeImage 반영
  const previewSrc = form.images.length > 0
    ? newImagePreview
    : form.removeImage
      ? null
      : resolvePostImageUrl(post.image);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return alert("제목을 입력하세요.");
    if (isCommunityContentEmpty(form.content))
      return alert("내용을 작성해 주세요.");

    setSubmitting(true);
    try {
      await updateTradePost(post.id, form, post.type);
      onSave(post.id);
    } catch (error) {
      console.error("거래글 수정 실패", error);
      alert("본인이 작성한 글이 아니거나 서버 오류로 수정할 수 없습니다. 다시 시도해주세요");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="community-write-page-main">
      <section className="community-write-page card">

        {/* 헤더 */}
        <div className="write-page-head">
          <div>
            <span className="write-badge">게시글 수정</span>
            <h1>재고거래 게시글 수정</h1>
            <p className="write-description">내용을 수정한 후 저장하세요.</p>
          </div>
          <button type="button" className="outline community-edit-back-button" onClick={onCancel}>
            ← 돌아가기
          </button>
        </div>

        <form className="community-write-panel community-edit-panel" onSubmit={handleSubmit} noValidate>

          {/* 제목 */}
          <div className="form-group">
            <label className="community-required-label">제목 <span className="community-required-mark" aria-label="필수">*</span></label>
            <input
              value={form.title}
              onChange={(e) => update("title", e.target.value)}
              placeholder="예) 일회용 컵 재고 판매합니다."
            />
          </div>

          {/* 품목 / 수량 */}
          <div className="write-category-row">
            <div className="form-group">
              <label className="community-required-label">품목 <span className="community-required-mark" aria-label="필수">*</span></label>
              <input
                value={form.product}
                onChange={(e) => update("product", e.target.value)}
                placeholder="예) 일회용 컵"
              />
            </div>
            <div className="form-group">
              <label className="community-required-label">수량 <span className="community-required-mark" aria-label="필수">*</span></label>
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
              <label className="community-required-label">가격 <span className="community-required-mark" aria-label="필수">*</span></label>
              <input
                type="number"
                value={form.price}
                onChange={(e) => update("price", e.target.value)}
                placeholder="50000"
              />
            </div>
            <div className="form-group">
              <label className="community-required-label">거래지역 <span className="community-required-mark" aria-label="필수">*</span></label>
              <input
                value={form.region}
                onChange={(e) => update("region", e.target.value)}
                placeholder="예) 수원시 영통구"
              />
            </div>
          </div>

          {/* 유통기한 / 필요일자 — 타입에 따라 다르게 표시 */}
          {post.type === "제공" && (
            <div className="form-group">
              <DateField
                label="유통기한"
                required
                value={form.expirationDate}
                onChange={(value) => update("expirationDate", value)}
              />
            </div>
          )}
          {post.type === "요청" && (
            <div className="form-group">
              <DateField
                label="필요일자"
                required
                value={form.requiredDate}
                onChange={(value) => update("requiredDate", value)}
              />
            </div>
          )}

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
            <label className="community-required-label">상세 설명 <span className="community-required-mark" aria-label="필수">*</span></label>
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
            <p>재고거래 수정 안내</p>
            <ul>
              <li>실제 상품 사진을 등록해주세요.</li>
              <li>수량과 가격을 정확하게 입력해주세요.</li>
              <li>상품 상태를 상세 설명에 함께 작성해 주세요.</li>
              <li>거래 상태는 채팅방의 거래 진행 결과에 따라 자동으로 변경됩니다.</li>
            </ul>
          </div>

          {/* 버튼 */}
          <div className="community-modal-actions">
            <button type="button" className="secondary" onClick={onCancel} disabled={submitting}>
              취소
            </button>
            <button type="submit" className="primary" disabled={submitting}>
              {submitting ? "저장 중..." : "수정 완료"}
            </button>
          </div>

        </form>
      </section>
    </main>
  );
}
