import { useState } from "react";
import DateField from "../../atoms/DateField";
import {
  BUSINESS_CATEGORY_OPTIONS,
  getCollaborationStatusLabel,
  updateCollaborationPost,
} from "./collaborationApi";
import {
  formatCollaborationPeriod,
  isCollaborationContentEmpty,
  normalizeCollaborationContent,
  parseCollaborationPeriod,
} from "./collaborationFormUtils";

export default function CollaborationEditPage({ post, onSave, onCancel }) {
  const initialPeriod = parseCollaborationPeriod(post.period);
  const [form, setForm] = useState({
    title: post.title || "",
    description: normalizeCollaborationContent(post.description),
    role: post.role || "",
    recruitCount: post.recruitCount || 1,
    periodStart: initialPeriod.periodStart,
    periodEnd: initialPeriod.periodEnd,
    deadline: post.deadline || "",
    category: post.category || "",
    place: post.place || "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  const isEditable = post.collaborationStatus === "RECRUITING";

  const update = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => (prev[key] ? { ...prev, [key]: "" } : prev));
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.title.trim()) nextErrors.title = "제목을 입력해 주세요.";
    if (isCollaborationContentEmpty(form.description))
      nextErrors.description = "모집 내용을 작성해 주세요.";
    if (!form.role.trim()) nextErrors.role = "모집 역할을 입력해 주세요.";
    if (!form.recruitCount || Number(form.recruitCount) < 1)
      nextErrors.recruitCount = "모집 인원은 1명 이상 입력해 주세요.";
    if (!form.deadline) nextErrors.deadline = "모집 마감일을 선택해 주세요.";
    if (!form.periodStart)
      nextErrors.periodStart = "진행 시작일을 선택해 주세요.";
    if (!form.periodEnd)
      nextErrors.periodEnd = "진행 종료일을 선택해 주세요.";
    if (form.periodStart && form.periodEnd && form.periodStart > form.periodEnd)
      nextErrors.periodEnd = "진행 종료일은 시작일 이후로 선택해 주세요.";
    if (!form.category) nextErrors.category = "업종을 선택해 주세요.";
    if (!form.place.trim()) nextErrors.place = "지역을 입력해 주세요.";
    return nextErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isEditable) return;
    const nextErrors = validate();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      alert(Object.values(nextErrors)[0]);
      return;
    }
    setErrors({});

    setSubmitting(true);
    try {
      await updateCollaborationPost(post.id, {
        title: form.title.trim(),
        content: form.description.trim(),
        type: post.type, // 타입 변경 미지원이므로 기존 값 유지 (COLLABORATION_TYPE_MAP 키 형태 필요)
        recruitRole: form.role.trim(),
        recruitCount: form.recruitCount,
        deadline: form.deadline,
        period: formatCollaborationPeriod(form.periodStart, form.periodEnd),
        periodStart: form.periodStart,
        periodEnd: form.periodEnd,
        businessType: form.category,
        region: form.place.trim(),
      });
      onSave(post.id);
    } catch (error) {
      console.error("협업글 수정 실패", error);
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
            <h1>협업 게시글 수정</h1>
            <p className="write-description">
              내용을 수정한 후 저장하세요.
            </p>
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
              aria-invalid={Boolean(errors.title)}
              disabled={!isEditable}
              placeholder="예) SNS 공동 마케팅 참여하실 사장님을 모집합니다."
            />
            {errors.title && <p className="community-field-error">{errors.title}</p>}
          </div>

          {/* 모집 내용 */}
          <div className="form-group">
            <label className="community-required-label">모집 내용 <span className="community-required-mark" aria-label="필수">*</span></label>
            <textarea
              className="recruit-content"
              value={form.description}
              onChange={(e) => update("description", e.target.value)}
              aria-invalid={Boolean(errors.description)}
              disabled={!isEditable}
              placeholder={`참여 매장의 대표 메뉴 지도를 제작하여 SNS를 통해 공동 홍보를 진행하려고 합니다.\n\n- 진행 방식\n- 참여 조건\n- 기대 효과 등을 자유롭게 작성해주세요.`}
              rows={6}
            />
            {errors.description && (
              <p className="community-field-error">{errors.description}</p>
            )}
          </div>

          {/* 모집 역할 / 모집 인원 */}
          <div className="write-category-row">
            <div className="form-group">
              <label className="community-required-label">모집 역할 <span className="community-required-mark" aria-label="필수">*</span></label>
              <input
                value={form.role}
                onChange={(e) => update("role", e.target.value)}
                aria-invalid={Boolean(errors.role)}
                disabled={!isEditable}
                placeholder="예) 카페 운영자, 디자이너 등"
              />
              {errors.role && <p className="community-field-error">{errors.role}</p>}
            </div>
            <div className="form-group">
              <label className="community-required-label">모집 인원 <span className="community-required-mark" aria-label="필수">*</span></label>
              <input
                type="number"
                min={1}
                value={form.recruitCount}
                onChange={(e) => update("recruitCount", e.target.value)}
                aria-invalid={Boolean(errors.recruitCount)}
                disabled={!isEditable}
                placeholder="예) 3"
              />
              {errors.recruitCount && (
                <p className="community-field-error">{errors.recruitCount}</p>
              )}
            </div>
          </div>

          {/* 마감일 / 진행기간 */}
          <div className="write-category-row">
            <div className="form-group">
              <DateField
                label="모집 마감일"
                required
                value={form.deadline}
                onChange={(value) => update("deadline", value)}
                disabled={!isEditable}
                ariaInvalid={Boolean(errors.deadline)}
                ariaDescribedBy="collaboration-edit-deadline-error"
              />
              {errors.deadline && (
                <p id="collaboration-edit-deadline-error" className="community-field-error">
                  {errors.deadline}
                </p>
              )}
            </div>
            <div className="form-group">
              <label className="community-required-label">진행 기간 <span className="community-required-mark" aria-label="필수">*</span></label>
              <div className="collaboration-period-range">
                <DateField
                  value={form.periodStart}
                  onChange={(value) => update("periodStart", value)}
                  max={form.periodEnd || undefined}
                  placeholder="시작일 선택"
                  ariaLabel="협업 진행 시작일"
                  disabled={!isEditable}
                  ariaInvalid={Boolean(errors.periodStart)}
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
                  disabled={!isEditable}
                  ariaInvalid={Boolean(errors.periodEnd)}
                />
              </div>
              {(errors.periodStart || errors.periodEnd) && (
                <p className="community-field-error">
                  {errors.periodStart || errors.periodEnd}
                </p>
              )}
            </div>
          </div>

          {/* 업종 / 지역 */}
          <div className="write-category-row">
            <div className="form-group">
              <label className="community-required-label">업종 <span className="community-required-mark" aria-label="필수">*</span></label>
              <select
                value={form.category}
                onChange={(e) => update("category", e.target.value)}
                aria-invalid={Boolean(errors.category)}
                disabled={!isEditable}
              >
                <option value="">선택해주세요</option>
                {BUSINESS_CATEGORY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              {errors.category && (
                <p className="community-field-error">{errors.category}</p>
              )}
            </div>
            <div className="form-group">
              <label className="community-required-label">지역 <span className="community-required-mark" aria-label="필수">*</span></label>
              <input
                value={form.place}
                onChange={(e) => update("place", e.target.value)}
                aria-invalid={Boolean(errors.place)}
                disabled={!isEditable}
                placeholder="예) 수원시 영통구"
              />
              {errors.place && <p className="community-field-error">{errors.place}</p>}
            </div>
          </div>

          {/* 진행 상태 — 읽기 전용 */}
          <div className="form-group">
            <label>진행 상태</label>
            <span className={`collab-status-badge collab-status-${post.collaborationStatus?.toLowerCase()}`}>
              {getCollaborationStatusLabel(post.collaborationStatus)}
            </span>
            {!isEditable && (
              <p className="write-form-hint">모집이 종료된 협업글은 수정할 수 없습니다.</p>
            )}
          </div>

          {/* 안내 */}
          <div className="write-form-notice">
            <p>협업 모집 수정 안내</p>
            <ul>
              <li>모집 목적과 진행 방식을 구체적으로 작성해주세요.</li>
              <li>참여 대상과 역할을 명확하게 작성하면 모집에 도움이 됩니다.</li>
              <li>협업 게시판은 이미지 등록을 지원하지 않습니다.</li>
            </ul>
          </div>

          {/* 버튼 */}
          <div className="community-modal-actions">
            <button type="button" className="secondary" onClick={onCancel}>
              취소
            </button>
            <button type="submit" className="primary" disabled={!isEditable}>
              수정 완료
            </button>
          </div>

        </form>
      </section>
    </main>
  );
}
