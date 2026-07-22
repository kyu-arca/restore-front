import DateField from "../../../atoms/DateField";
import { BUSINESS_CATEGORY_OPTIONS } from "../../collab/collaborationApi";

function RequiredLabel({ htmlFor, children }) {
  return (
    <label className="community-field-label" htmlFor={htmlFor}>
      <span>{children}</span>
      <span className="community-required-mark" aria-label="필수">*</span>
    </label>
  );
}

function FieldError({ id, message }) {
  if (!message) return null;
  return (
    <p className="community-field-error" id={id}>
      {message}
    </p>
  );
}

export default function CollaborationWriteForm({ form, update, errors = {} }) {
  return (
    <>
      <div className="form-group">
        <RequiredLabel htmlFor="collab-write-title">제목</RequiredLabel>
        <input
          id="collab-write-title"
          value={form.title}
          onChange={(event) => update("title", event.target.value)}
          placeholder="예) SNS 공동 마케팅 참여하실 사장님을 모집합니다."
          aria-invalid={Boolean(errors.title)}
          aria-describedby={errors.title ? "collab-write-title-error" : undefined}
        />
        <FieldError id="collab-write-title-error" message={errors.title} />
      </div>

      <div className="form-group">
        <RequiredLabel htmlFor="collab-write-content">모집 내용</RequiredLabel>
        <textarea
          id="collab-write-content"
          className="recruit-content"
          value={form.content}
          onChange={(event) => update("content", event.target.value)}
          placeholder={`예) \n\n참여 매장의 대표 메뉴 지도를 제작하여 SNS를 통해 공동 홍보를 진행하려고 합니다.\n\n- 진행 방식\n- 참여 조건\n- 기대 효과 등을 자유롭게 작성해주세요.`}
          aria-invalid={Boolean(errors.content)}
          aria-describedby={errors.content ? "collab-write-content-error" : undefined}
        />
        <FieldError id="collab-write-content-error" message={errors.content} />
      </div>

      <div className="write-category-row">
        <div className="form-group">
          <RequiredLabel htmlFor="collab-write-role">모집 역할</RequiredLabel>
          <input
            id="collab-write-role"
            value={form.recruitRole}
            onChange={(event) => update("recruitRole", event.target.value)}
            placeholder="예) 카페 운영자, 디자이너 등"
            aria-invalid={Boolean(errors.recruitRole)}
            aria-describedby={errors.recruitRole ? "collab-write-role-error" : undefined}
          />
          <FieldError id="collab-write-role-error" message={errors.recruitRole} />
        </div>
        <div className="form-group">
          <RequiredLabel htmlFor="collab-write-count">모집 인원</RequiredLabel>
          <input
            id="collab-write-count"
            type="number"
            min={1}
            value={form.recruitCount}
            onChange={(event) => update("recruitCount", event.target.value)}
            placeholder="예) 3"
            aria-invalid={Boolean(errors.recruitCount)}
            aria-describedby={errors.recruitCount ? "collab-write-count-error" : undefined}
          />
          <FieldError id="collab-write-count-error" message={errors.recruitCount} />
        </div>
      </div>

      <div className="write-category-row">
        <div className="form-group">
          <RequiredLabel>모집 마감일</RequiredLabel>
          <DateField
            value={form.deadline}
            onChange={(value) => update("deadline", value)}
            ariaLabel="모집 마감일"
            ariaInvalid={Boolean(errors.deadline)}
            ariaDescribedBy={errors.deadline ? "collab-write-deadline-error" : undefined}
          />
          <FieldError id="collab-write-deadline-error" message={errors.deadline} />
        </div>
        <div className="form-group">
          <RequiredLabel>진행 기간</RequiredLabel>
          <div className="collaboration-period-range">
            <DateField
              value={form.periodStart}
              onChange={(value) => update("periodStart", value)}
              max={form.periodEnd || undefined}
              placeholder="시작일 선택"
              ariaLabel="협업 진행 시작일"
              ariaInvalid={Boolean(errors.periodStart)}
              ariaDescribedBy={
                errors.periodStart ? "collab-write-period-start-error" : undefined
              }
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
              ariaInvalid={Boolean(errors.periodEnd)}
              ariaDescribedBy={
                errors.periodEnd ? "collab-write-period-end-error" : undefined
              }
            />
          </div>
          <FieldError
            id="collab-write-period-start-error"
            message={errors.periodStart}
          />
          <FieldError
            id="collab-write-period-end-error"
            message={errors.periodEnd}
          />
        </div>
      </div>

      <div className="write-category-row">
        <div className="form-group">
          <RequiredLabel htmlFor="collab-write-business-type">
            찾는 업종
          </RequiredLabel>
          <select
            id="collab-write-business-type"
            value={form.businessType}
            onChange={(event) => update("businessType", event.target.value)}
            aria-invalid={Boolean(errors.businessType)}
            aria-describedby={
              errors.businessType ? "collab-write-business-type-error" : undefined
            }
          >
            <option value="">선택해주세요</option>
            {BUSINESS_CATEGORY_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <FieldError
            id="collab-write-business-type-error"
            message={errors.businessType}
          />
        </div>
        <div className="form-group">
          <RequiredLabel htmlFor="collab-write-region">지역</RequiredLabel>
          <input
            id="collab-write-region"
            value={form.region}
            onChange={(event) => update("region", event.target.value)}
            placeholder="예) 수원시 영통구"
            aria-invalid={Boolean(errors.region)}
            aria-describedby={errors.region ? "collab-write-region-error" : undefined}
          />
          <FieldError id="collab-write-region-error" message={errors.region} />
        </div>
      </div>

      <div className="write-form-notice">
        <p>협업 모집 작성 안내</p>
        <ul>
          <li>모집 목적과 진행 방식을 구체적으로 작성해주세요.</li>
          <li>참여 대상과 역할을 명확하게 작성하면 모집에 도움이 됩니다.</li>
          <li>협업 게시판은 이미지 등록을 지원하지 않습니다.</li>
        </ul>
      </div>
    </>
  );
}
