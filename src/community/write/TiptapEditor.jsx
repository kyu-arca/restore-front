import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";

export default function TiptapEditor({
  value,
  onChange,
  showAttachment = true,
}) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Image,
    ],

    content: value,

    onUpdate({ editor }) {
      onChange(editor.getHTML());
    },
  });

  const addImage = (event) => {
    const file = event.target.files?.[0];
    if (!file || !editor) return;

    const imageUrl = URL.createObjectURL(file);

    editor
      .chain()
      .focus()
      .setImage({ src: imageUrl })
      .run();
  };

  if (!editor) return null;

  return (
    <div className="tiptap-wrapper">

      {showAttachment && (
        <div className="tiptap-toolbar">

          <label className="image-btn">
            파일첨부
            <input
              type="file"
              accept="image/*"
              hidden
              onChange={addImage}
            />
          </label>

        </div>
      )}

      <EditorContent
        editor={editor}
        className="tiptap-content"
      />
    </div>
  );
}
