import { useState } from "react";
import { hydratePostImages } from "../common/postImageHtml";
import TiptapEditor from "../write/TiptapEditor";
import { isCommunityContentEmpty } from "../common/communityContent";

export default function FreeEditPage({ post, onSave, onCancel, memberId }) {
  const [form, setForm] = useState({
    title: post.title || "",
    content: hydratePostImages(post.content, post.files),
    type: post.type || "일상",
    fileIds: (post.files || []).map((f) => f.fileId), // ← 추가
  });

  const update = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return alert("제목을 입력하세요.");
    if (isCommunityContentEmpty(form.content))
      return alert("내용을 작성해 주세요.");
    onSave(post.id, form);
  };

  return (
    <main className="community-write-page-main">
      <section className="community-write-page card">

        {/* 헤더 */}
        <div className="write-page-head">
          <div>
            <span className="write-badge">게시글 수정</span>
            <h1>자유게시판 게시글 수정</h1>
            <p className="write-description">내용을 수정한 후 저장하세요.</p>
          </div>
          <button type="button" className="outline community-edit-back-button" onClick={onCancel}>
            ← 돌아가기
          </button>
        </div>

        <form className="community-write-panel" onSubmit={handleSubmit}>

          {/* 제목 */}
          <div className="form-group">
            <label className="community-required-label">제목 <span className="community-required-mark" aria-label="필수">*</span></label>
            <input
              value={form.title}
              onChange={(e) => update("title", e.target.value)}
              placeholder="예) 오늘 장사하면서 있었던 이야기를 공유합니다."
            />
          </div>

          {/* 내용 */}
          <div className="form-group">
            <label className="community-required-label">내용 <span className="community-required-mark" aria-label="필수">*</span></label>
            <div className="editor-wrapper">
              <TiptapEditor
                value={form.content}
                onChange={(value) => update("content", value)}
                onFileIdsChange={(fileIds) => update("fileIds", fileIds)}
                memberId={memberId}
              />
            </div>
          </div>

          {/* 안내 */}
          <div className="write-form-notice">
            <p>자유게시판 작성 안내</p>
            <ul>
              <li>오늘 있었던 일이나 경험 공유</li>
              <li>다른 사장님들에게 궁금한 점 질문</li>
              <li>운영 노하우 및 정보 공유</li>
              <li>후기 및 소소한 이야기</li>
            </ul>
          </div>

          {/* 버튼 */}
          <div className="community-modal-actions">
            <button type="button" className="secondary" onClick={onCancel}>
              취소
            </button>
            <button type="submit" className="primary">
              수정 완료
            </button>
          </div>

        </form>
      </section>
    </main>
  );
}
