import { useEffect, useRef } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import { uploadFreePostImage } from "../free/freeApi";

export default function TiptapEditor({
  value,
  onChange,
  onFileIdsChange,
  memberId,
  showAttachment = true,
  initialFiles = [], // ← 추가: [{ fileId, fileUrl }] — 수정 시 기존 이미지 매핑
}) {
  const uploadedFilesRef = useRef(new Map());

  // 최초 마운트 시, 기존 이미지들의 (fileUrl → fileId) 매핑을 미리 심어둠
  useEffect(() => {
    initialFiles.forEach(({ fileId, fileUrl }) => {
      uploadedFilesRef.current.set(fileUrl, fileId);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const editor = useEditor({
    extensions: [StarterKit, Image],
    content: value,
    onUpdate({ editor }) {
      onChange(editor.getHTML());
      syncFileIds(editor);
    },
  });

  const syncFileIds = (editorInstance) => {
    if (!onFileIdsChange) return;

    const currentSrcs = new Set();
    editorInstance.state.doc.descendants((node) => {
      if (node.type.name === "image") {
        currentSrcs.add(node.attrs.src);
      }
    });

    const remainingFileIds = [...uploadedFilesRef.current.entries()]
      .filter(([src]) => currentSrcs.has(src))
      .map(([, fileId]) => fileId);

    onFileIdsChange(remainingFileIds);
  };

  const addImage = async (event) => {
    const file = event.target.files?.[0];
    if (!file || !editor) return;

    try {
      const { fileId, fileUrl } = await uploadFreePostImage(file, memberId);

      uploadedFilesRef.current.set(fileUrl, fileId);

      editor.chain().focus().setImage({ src: fileUrl }).run();
      syncFileIds(editor);
    } catch (error) {
      alert("이미지 업로드에 실패했습니다.");
      console.error(error);
    } finally {
      event.target.value = "";
    }
  };

  if (!editor) return null;

  return (
    <div className="tiptap-wrapper">
      {showAttachment && (
        <div className="tiptap-toolbar">
          <label className="image-btn">
            파일첨부
            <input type="file" accept="image/*" hidden onChange={addImage} />
          </label>
        </div>
      )}
      <EditorContent editor={editor} className="tiptap-content" />
    </div>
  );
}
