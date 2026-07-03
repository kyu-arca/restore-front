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
}) {
  // src(URL) → fileId 매핑을 기억해둠 (본문에서 지워진 이미지를 걸러내기 위해)
  const uploadedFilesRef = useRef(new Map());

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

    console.log("memberId =", memberId); // 추가
    console.log("file =", file);         // 추가

    try {
      const response = await uploadFreePostImage(file, memberId);
      console.log(response);             // 추가
      const { fileId, fileUrl } = response.data;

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

  useEffect(() => {
    return () => {
      // 언마운트 시 정리할 게 있다면 여기에 (지금은 없음)
    };
  }, []);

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
