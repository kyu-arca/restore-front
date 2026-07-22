import useObjectUrl from "../../hooks/useObjectUrl";
import DateField from "../../../atoms/DateField";
import TiptapEditor from "../TiptapEditor";

export default function TradeWriteForm({ form, update, errors = {} }) {
  const previewUrl = useObjectUrl(form.images[0] ?? null);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    update("images", [file]); // 1장만 저장
  };

  const removeImage = () => {
    update("images", []);
  };

  return (
    <>
      {/* 제목 */}
      <div className="form-group">
        <label className="community-required-label">제목 <span className="community-required-mark" aria-label="필수">*</span></label>
        <input
          value={form.title}
          onChange={(e) => update("title", e.target.value)}
          placeholder="예) 일회용 컵 재고 판매합니다."
          aria-invalid={Boolean(errors.title)}
        />
        {errors.title && <p className="community-field-error">{errors.title}</p>}
      </div>

      {/* 품목 / 수량 */}
      <div className="write-category-row">
        <div className="form-group">
          <label className="community-required-label">품목 <span className="community-required-mark" aria-label="필수">*</span></label>
          <input
            value={form.product}
            onChange={(e) => update("product", e.target.value)}
            placeholder="예) 일회용 컵"
            aria-invalid={Boolean(errors.product)}
          />
          {errors.product && <p className="community-field-error">{errors.product}</p>}
        </div>
        <div className="form-group">
          <label className="community-required-label">수량 <span className="community-required-mark" aria-label="필수">*</span></label>
          <input
            type="number"
            value={form.quantity}
            onChange={(e) => update("quantity", e.target.value)}
            placeholder="100"
            aria-invalid={Boolean(errors.quantity)}
          />
          {errors.quantity && <p className="community-field-error">{errors.quantity}</p>}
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
            aria-invalid={Boolean(errors.price)}
          />
          {errors.price && <p className="community-field-error">{errors.price}</p>}
        </div>
        <div className="form-group">
          <label className="community-required-label">거래지역 <span className="community-required-mark" aria-label="필수">*</span></label>
          <input
            value={form.region}
            onChange={(e) => update("region", e.target.value)}
            placeholder="예) 수원시 영통구"
            aria-invalid={Boolean(errors.region)}
          />
          {errors.region && <p className="community-field-error">{errors.region}</p>}
        </div>
      </div>

      {/* 유통기한 / 필요일자 — 타입에 따라 다르게 표시 */}
      {form.type === "제공" && (
        <div className="form-group">
          <DateField
            label="유통기한"
            value={form.expirationDate || ""}
            onChange={(value) => update("expirationDate", value)}
          />
        </div>
      )}
      {form.type === "요청" && (
        <div className="form-group">
          <DateField
            label="필요일자"
            value={form.requiredDate || ""}
            onChange={(value) => update("requiredDate", value)}
          />
        </div>
      )}

      {/* 이미지 — 1장 */}
      <div className="form-group">
        <label>상품 이미지 <small style={{ color: "#aaa", fontWeight: 400 }}>1장</small></label>
        <div className="trade-image-upload">
          {form.images.length === 0 ? (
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
                src={previewUrl}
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

      {/* 상세설명 */}
      <div className="form-group">
        <label className="community-required-label">상세 설명 <span className="community-required-mark" aria-label="필수">*</span></label>
        <div className="editor-wrapper trade-editor">
          <TiptapEditor
            value={form.content}
            onChange={(value) => update("content", value)}
            showAttachment={false}
          />
        </div>
        {errors.content && <p className="community-field-error">{errors.content}</p>}
      </div>

      {/* 안내 */}
      <div className="write-form-notice">
        <p>재고거래 작성 안내</p>
        <ul>
          <li>실제 상품 사진을 등록해주세요.</li>
          <li>수량과 가격을 정확하게 입력해주세요.</li>
          <li>상품 상태를 상세 설명에 함께 작성해주세요.</li>
          <li>거래 완료 시 상태를 "거래완료"로 변경해주세요.</li>
        </ul>
      </div>
    </>
  );
}
