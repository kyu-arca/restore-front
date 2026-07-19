import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import { resolvePostImageUrl } from "../common/postImageHtml";
import { uploadFreePostImage } from "../free/freeApi";

const PostImage = Image.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      fileId: {
        default: null,
        parseHTML: (element) => {
          const value = Number(element.getAttribute("data-file-id"));
          return Number.isSafeInteger(value) && value > 0 ? value : null;
        },
        renderHTML: ({ fileId }) =>
          Number.isSafeInteger(fileId) && fileId > 0
            ? { "data-file-id": String(fileId) }
            : {},
      },
    };
  },
});

export default function TiptapEditor({
  value,
  onChange,
  onFileIdsChange,
  memberId,
  showAttachment = true,
}) {
  const syncFileIds = (editorInstance) => {
    if (!onFileIdsChange) return;

    const fileIds = new Set();
    editorInstance.state.doc.descendants((node) => {
      if (
        node.type.name === "image" &&
        Number.isSafeInteger(node.attrs.fileId) &&
        node.attrs.fileId > 0
      ) {
        fileIds.add(node.attrs.fileId);
      }
    });
    onFileIdsChange([...fileIds]);
  };

  const editor = useEditor({
    extensions: [StarterKit, PostImage],
    content: value,
    onCreate({ editor }) {
      onChange(editor.getHTML());
      syncFileIds(editor);
    },
    onUpdate({ editor }) {
      onChange(editor.getHTML());
      syncFileIds(editor);
    },
  });

  const addImage = async (event) => {
    const file = event.target.files?.[0];
    if (!file || !editor) return;

    try {
      const { fileId, fileUrl } = await uploadFreePostImage(file, memberId);
      const previewUrl = resolvePostImageUrl(fileUrl);
      if (!previewUrl) throw new Error("Invalid post image URL");
      editor.chain().focus().setImage({ src: previewUrl, fileId }).run();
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
