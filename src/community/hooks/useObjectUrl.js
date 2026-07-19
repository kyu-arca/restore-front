import { useEffect, useState } from "react";

export default function useObjectUrl(file) {
  const [preview, setPreview] = useState({ file: null, objectUrl: null });

  useEffect(() => {
    if (!file) return undefined;
    const objectUrl = URL.createObjectURL(file);
    // The URL is a browser resource created after commit and revoked by this effect's cleanup.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPreview({ file, objectUrl });
    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);

  return preview.file === file ? preview.objectUrl : null;
}
