import TiptapEditor from "../TiptapEditor";

export default function FreeWriteForm({ form, update, memberId, errors = {} }) {
  return (
    <>
      <div className="form-group">
        <label className="community-required-label">제목 <span className="community-required-mark" aria-label="필수">*</span></label>
        <input
          value={form.title}
          onChange={(e) => update("title", e.target.value)}
          placeholder="예) 오늘 장사하면서 있었던 이야기를 공유합니다."
          aria-invalid={Boolean(errors.title)}
        />
        {errors.title && <p className="community-field-error">{errors.title}</p>}
      </div>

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
        {errors.content && <p className="community-field-error">{errors.content}</p>}
      </div>

      <div className="write-form-notice">
        <p>자유게시판 작성 안내</p>
        <ul>
          <li>오늘 있었던 일이나 경험 공유</li>
          <li>다른 사장님들에게 궁금한 점 질문</li>
          <li>운영 노하우 및 정보 공유</li>
          <li>후기 및 소소한 이야기</li>
        </ul>
      </div>
    </>
  );
}
