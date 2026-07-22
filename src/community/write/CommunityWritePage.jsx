import { useState } from "react";

import {
  normalizeCollaborationContent,
} from "../collab/collaborationFormUtils";
import CollaborationWriteForm from "./forms/CollaborationWriteForm";
import FreeWriteForm from "./forms/FreeWriteForm";
import TradeWriteForm from "./forms/TradeWriteForm";
import {
  getCommunityWriteCopy,
  validateCommunityWriteForm,
} from "./communityWriteForm";

const tagOptions = {
  free: ["일상", "질문", "정보공유", "후기"],
  collab: ["공동마케팅", "공동상품", "공동행사"],
  trade: ["요청", "제공"],
};

export default function CommunityWritePage({
  mode,
  currentDistrict,
  memberId,
  onSubmit,
  onCancel,
}) {
  const [form, setForm] = useState({
    category: mode || "free",
    type: tagOptions[mode || "free"]?.[0] || "일상",
    title: "",
    content: "",

    recruitRole: "",
    recruitCount: 1,
    deadline: "",
    periodStart: "",
    periodEnd: "",
    businessType: "",
    region: currentDistrict,

    product: "",
    quantity: "",
    price: "",
    images: [],
  });
  const [errors, setErrors] = useState({});
  const writeCopy = getCommunityWriteCopy(form.category);

  const update = (key, value) => {
    setForm((prev) => ({
      ...prev,
      [key]: value,
    }));
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const changeCategory = (category) => {
    setForm((prev) => ({
      ...prev,
      category,
      type: tagOptions[category][0],
      content:
        category === "collab"
          ? normalizeCollaborationContent(prev.content)
          : prev.content,
    }));
    setErrors({});
  };

  const submit = (event) => {
    event.preventDefault();
    const nextErrors = validateCommunityWriteForm(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    onSubmit(form);
  };

  return (
    <main className="community-write-page-main">
      <section className="community-write-page card">
        <div className="write-page-head">
          <div>
            <span className="write-badge">{writeCopy.badge}</span>
            <h1>{writeCopy.title}</h1>
            <p className="write-description">{writeCopy.description}</p>
          </div>
          <button type="button" className="outline" onClick={onCancel}>
            ← 목록으로
          </button>
        </div>

        <div className="write-tip">
          <h3>작성 안내</h3>
          <ul>
            <li>다른 사장님들도 이해하기 쉽게 작성해주세요.</li>
            <li>개인정보는 입력하지 않는 것을 권장합니다.</li>
            <li>서로 존중하는 커뮤니티 문화를 만들어주세요.</li>
          </ul>
        </div>

        <form className="community-write-panel" onSubmit={submit} noValidate>
          {Object.keys(errors).length > 0 && (
            <div className="community-write-error-summary" role="alert">
              <strong>필수 입력 항목을 확인해 주세요.</strong>
              <span>{Object.values(errors)[0]}</span>
            </div>
          )}

          <div className="write-category-row">
            <div className="form-group">
              <label className="community-required-label">게시판 <span className="community-required-mark" aria-label="필수">*</span></label>
              <select
                value={form.category}
                onChange={(event) => changeCategory(event.target.value)}
              >
                <option value="free">자유게시판</option>
                <option value="collab">협업게시판</option>
                <option value="trade">재고거래게시판</option>
              </select>
            </div>

            <div className="form-group">
              <label className="community-required-label">태그 <span className="community-required-mark" aria-label="필수">*</span></label>
              <select
                value={form.type}
                onChange={(event) => update("type", event.target.value)}
              >
                {tagOptions[form.category].map((tag) => (
                  <option key={tag} value={tag}>
                    {tag}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {form.category === "free" && (
            <FreeWriteForm
              form={form}
              update={update}
              memberId={memberId}
              errors={errors}
            />
          )}

          {form.category === "collab" && (
            <CollaborationWriteForm
              form={form}
              update={update}
              memberId={memberId}
              errors={errors}
            />
          )}

          {form.category === "trade" && (
            <TradeWriteForm
              form={form}
              update={update}
              memberId={memberId}
              errors={errors}
            />
          )}

          <div className="community-modal-actions">
            <button type="button" className="secondary" onClick={onCancel}>
              취소
            </button>
            <button className="primary" type="submit">
              게시글 등록하기
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}
