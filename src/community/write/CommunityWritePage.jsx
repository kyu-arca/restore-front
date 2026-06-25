import { useState } from "react";
import TiptapEditor from "./TiptapEditor";

export default function CommunityWritePage({
  mode,
  nickname,
  currentBusinessName,
  currentDistrict,
  onSubmit,
  onCancel,
}) {

  const [form, setForm] = useState({
    title: "",
    content: "",
    category: "자유",
    place: currentDistrict,
  });

  const update = (key, value) =>
    setForm((prev) => ({
      ...prev,
      [key]: value,
    }));

  const submit = (e) => {
    e.preventDefault();

    if (!form.title.trim()) {
      alert("제목을 입력하세요.");
      return;
    }

    onSubmit(form);
  };

  return (
    <main className="community-write-page-main">
      <section className="community-write-page card">

        <div className="write-page-head">
          <div>
            <small>
              {nickname} · {currentBusinessName}
            </small>

            <h1>게시글 작성</h1>
          </div>

          <button
            type="button"
            onClick={onCancel}
          >
            목록으로
          </button>
        </div>

        <form
          className="community-write-panel"
          onSubmit={submit}
        >

          <div className="write-header-row">

            <select
              value={form.category}
              onChange={(e) =>
                update("category", e.target.value)
              }
            >
              <option value="자유">
                자유
              </option>

              <option value="협업">
                협업
              </option>

              <option value="재고거래">
                재고거래
              </option>
            </select>

            <input
              value={form.title}
              onChange={(e) =>
                update("title", e.target.value)
              }
              placeholder="제목을 입력하세요."
            />

          </div>

          <TiptapEditor
            value={form.content}
            onChange={(value) =>
              update("content", value)
            }
          />

          <div className="community-modal-actions">
            <button
              type="button"
              onClick={onCancel}
            >
              취소
            </button>

            <button
              className="primary"
              type="submit"
            >
              등록
            </button>
          </div>

        </form>

      </section>
    </main>
  );
}
