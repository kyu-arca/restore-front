import useObjectUrl from "../../hooks/useObjectUrl";
import TiptapEditor from "../TiptapEditor";

export default function TradeWriteForm({ form, update }) {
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

      {/* 유통기한 / 필요일자 — 타입에 따라 다르게 표시 */}
      {form.type === "제공" && (
        <div className="form-group">
          <label>유통기한</label>
          <input
            type="date"
            value={form.expirationDate || ""}
            onChange={(e) => update("expirationDate", e.target.value)}
          />
        </div>
      )}
      {form.type === "요청" && (
        <div className="form-group">
          <label>필요일자</label>
          <input
            type="date"
            value={form.requiredDate || ""}
            onChange={(e) => update("requiredDate", e.target.value)}
          />
        </div>
      )}

      {/* 이미지 — 1장 */}
      <div className="form-group">
        <label>상품 이미지 <small style={{ color: "#aaa", fontWeight: 400 }}>1장</small></label>
        <div className="trade-image-upload">
          {form.images.length === 0 ? (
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
        <p>📦 재고거래 작성 안내</p>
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
