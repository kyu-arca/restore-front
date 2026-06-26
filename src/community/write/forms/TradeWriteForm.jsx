import TiptapEditor from "../TiptapEditor";

export default function TradeWriteForm({
  form,
  update,
}) {
  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    update("images", files);
  };

  return (
    <>
      {/* 제목 */}
      <div className="form-group">
        <label>제목</label>
        <input
          value={form.title}
          onChange={(e) =>
            update("title", e.target.value)
          }
          placeholder="예) 일회용 컵 재고 판매합니다."
        />
      </div>

      {/* 품목 / 수량 */}
      <div className="write-category-row">
        <div className="form-group">
          <label>품목</label>
          <input
            value={form.product}
            onChange={(e) =>
              update("product", e.target.value)
            }
            placeholder="예) 일회용 컵"
          />
        </div>

        <div className="form-group">
          <label>수량</label>
          <input
            type="number"
            value={form.quantity}
            onChange={(e) =>
              update("quantity", e.target.value)
            }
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
            onChange={(e) =>
              update("price", e.target.value)
            }
            placeholder="50000"
          />
        </div>

        <div className="form-group">
          <label>거래지역</label>
          <input
            value={form.region}
            onChange={(e) =>
              update("region", e.target.value)
            }
            placeholder="예) 수원시 영통구"
          />
        </div>
      </div>

      {/* 상태 */}
      <div className="form-group">
        <label>상태</label>
        <select
          value={form.status}
          onChange={(e) =>
            update("status", e.target.value)
          }
        >
          <option value="판매중">
            판매중
          </option>
          <option value="예약중">
            예약중
          </option>
          <option value="거래완료">
            거래완료
          </option>
        </select>
      </div>

      {/* 이미지 */}
      <div className="form-group">
        <label>상품 이미지</label>
        <div className="trade-image-upload">
          <label className="trade-upload-box">
            <span className="upload-icon">
              📷
            </span>
            <span>
              사진 추가
            </span>
            <small>
              JPG, PNG (최대 10장)
            </small>
            <input
              type="file"
              accept="image/*"
              multiple
              hidden
              onChange={handleImageChange}
            />
          </label>

          {form.images.length > 0 && (
            <div className="trade-image-list">
              {form.images.map((image, index) => (
                <div
                  key={index}
                  className="trade-image-item"
                >
                  <img
                    src={URL.createObjectURL(image)}
                    alt=""
                  />
                </div>
              ))}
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
            onChange={(value) =>
              update("content", value)
            }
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
