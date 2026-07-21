import { useState } from "react";

import FreeWriteForm from "./forms/FreeWriteForm";
import CollaborationWriteForm from "./forms/CollaborationWriteForm";
import TradeWriteForm from "./forms/TradeWriteForm";
import {
  isCollaborationContentEmpty,
  normalizeCollaborationContent,
} from "../collab/collaborationFormUtils";

const tagOptions = {
  free: ["일상", "질문", "정보공유", "후기"],
  collab: ["공동마케팅", "공동상품", "공동행사"],
  trade: ["요청", "제공"],
};

export default function CommunityWritePage({
  mode,
  nickname,
  currentBusinessName,
  currentDistrict,
  memberId,
  onSubmit,
  onCancel,
}) {

  const [form, setForm] = useState({
    // 공통
    category: mode || "free",
    type: tagOptions[mode || "free"]?.[0] || "일상",
    title: "",
    content: "",

    // 협업
    recruitRole: "",
    recruitCount: 1,
    deadline: "",
    periodStart: "",
    periodEnd: "",
    businessType: "",
    region: currentDistrict,

    // 재고거래
    product: "",
    quantity: "",
    price: "",
    images: [],
  });

  const update = (key, value) => {
    setForm((prev) => ({
      ...prev,
      [key]: value,
    }));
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
  };

  const submit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      alert("제목을 입력하세요.");
      return;
    }
    if (form.category === "collab") {
      if (isCollaborationContentEmpty(form.content)) {
        alert("모집 내용을 입력하세요.");
        return;
      }
      if (!form.periodStart || !form.periodEnd) {
        alert("진행 시작일과 종료일을 선택하세요.");
        return;
      }
      if (form.periodStart > form.periodEnd) {
        alert("진행 종료일은 시작일 이후로 선택하세요.");
        return;
      }
    }
    onSubmit(form);
  };

  return (
    <main className="community-write-page-main">
      <section className="community-write-page card">

        {/* 헤더 */}
        <div className="write-page-head">
          <div>
            <span className="write-badge">
              ✏️ 새 게시글
            </span>
            <h1>게시글 작성하기</h1>
            <p className="write-description">
              오늘 있었던 이야기나 궁금한 내용을
              다른 사장님들과 공유해보세요.
            </p>
          </div>
          <button
            type="button"
            className="outline"
            onClick={onCancel}
          >
            ← 목록으로
          </button>
        </div>

        {/* 작성 TIP */}
        <div className="write-tip">
          <h3>💡 작성 TIP</h3>
          <ul>
            <li>다른 사장님들도 이해하기 쉽게 작성해주세요.</li>
            <li>개인정보는 입력하지 않는 것을 권장합니다.</li>
            <li>서로 존중하는 커뮤니티 문화를 만들어주세요.</li>
          </ul>
        </div>
        <form
          className="community-write-panel"
          onSubmit={submit}
        >

          {/* 게시판 + 태그 */}
          <div className="write-category-row">
            <div className="form-group">
              <label>게시판</label>
              <select
                value={form.category}
                onChange={(e) =>
                  changeCategory(e.target.value)
                }
              >
                <option value="free">
                  자유게시판
                </option>
                <option value="collab">
                  협업게시판
                </option>
                <option value="trade">
                  재고거래게시판
                </option>
              </select>
            </div>

            <div className="form-group">
              <label>태그</label>
              <select
                value={form.type}
                onChange={(e) =>
                  update("type", e.target.value)
                }
              >
                {tagOptions[form.category].map((tag) => (
                  <option
                    key={tag}
                    value={tag}
                  >
                    {tag}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* 게시판별 입력폼 */}
          {form.category === "free" && (
            <FreeWriteForm
              form={form}
              update={update}
              memberId={memberId}
            />
          )}

          {form.category === "collab" && (
            <CollaborationWriteForm
              form={form}
              update={update}
              memberId={memberId}
            />
          )}

          {form.category === "trade" && (
            <TradeWriteForm
              form={form}
              update={update}
              memberId={memberId}
            />
          )}

          {/* 버튼 */}
          <div className="community-modal-actions">
            <button
              type="button"
              className="secondary"
              onClick={onCancel}
            >
              취소
            </button>
            <button
              className="primary"
              type="submit"
            >
              게시글 등록하기
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}
