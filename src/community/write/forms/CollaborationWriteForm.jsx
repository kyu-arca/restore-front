import { BUSINESS_CATEGORY_OPTIONS } from "../../collab/collaborationApi";
import DateField from "../../../atoms/DateField";

export default function CollaborationWriteForm({ form, update }) {
  return (
    <>
      {/* 제목 */}
      <div className="form-group">
        <label>제목</label>
        <input
          value={form.title}
          onChange={(e) => update("title", e.target.value)}
          placeholder="예) SNS 공동 마케팅 참여하실 사장님을 모집합니다."
        />
      </div>

      {/* 모집 내용 */}
      <div className="form-group">
        <label>모집 내용</label>
        <textarea
          className="recruit-content"
          value={form.content}
          onChange={(e) => update("content", e.target.value)}
          placeholder={`예) \n\n참여 매장의 대표 메뉴 지도를 제작하여 SNS를 통해 공동 홍보를 진행하려고 합니다.\n\n- 진행 방식\n- 참여 조건\n- 기대 효과 등을 자유롭게 작성해주세요.`}
        />
      </div>

      {/* 모집 역할 / 모집 인원 */}
      <div className="write-category-row">
        <div className="form-group">
          <label>모집 역할</label>
          <input
            value={form.recruitRole}
            onChange={(e) => update("recruitRole", e.target.value)}
            placeholder="예) 카페 운영자, 디자이너 등"
          />
        </div>
        <div className="form-group">
          <label>모집 인원</label>
          <input
            type="number"
            min={1}
            value={form.recruitCount}
            onChange={(e) => update("recruitCount", e.target.value)}
            placeholder="예) 3"
          />
        </div>
      </div>

      {/* 마감일 / 진행기간 */}
      <div className="write-category-row">
        <div className="form-group">
          <DateField
            label="모집 마감일"
            value={form.deadline}
            onChange={(value) => update("deadline", value)}
          />
        </div>
        <div className="form-group">
          <label>진행 기간</label>
          <div className="collaboration-period-range">
            <DateField
              value={form.periodStart}
              onChange={(value) => update("periodStart", value)}
              max={form.periodEnd || undefined}
              placeholder="시작일 선택"
              ariaLabel="협업 진행 시작일"
            />
            <span className="collaboration-period-separator" aria-hidden="true">
              ~
            </span>
            <DateField
              value={form.periodEnd}
              onChange={(value) => update("periodEnd", value)}
              min={form.periodStart || undefined}
              placeholder="종료일 선택"
              ariaLabel="협업 진행 종료일"
            />
          </div>
        </div>
      </div>

      {/* 업종 / 지역 */}
      <div className="write-category-row">
        <div className="form-group">
          <label>찾는 업종</label>
          <select
            value={form.businessType}
            onChange={(e) => update("businessType", e.target.value)}
          >
            <option value="">선택해주세요</option>
            {BUSINESS_CATEGORY_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label>지역</label>
          <input
            value={form.region}
            onChange={(e) => update("region", e.target.value)}
            placeholder="예) 수원시 영통구"
          />
        </div>
      </div>

      {/* 안내 */}
      <div className="write-form-notice">
        <p>🤝 협업 모집 작성 안내</p>
        <ul>
          <li>모집 목적과 진행 방식을 구체적으로 작성해주세요.</li>
          <li>참여 대상과 역할을 명확하게 작성하면 모집에 도움이 됩니다.</li>
          <li>협업 게시판은 이미지 등록을 지원하지 않습니다.</li>
        </ul>
      </div>
    </>
  );
}
