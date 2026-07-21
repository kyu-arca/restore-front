import { createPortal } from "react-dom";

export default function OwnerModalPortal({ children }) {
  if (typeof document === "undefined") return children;

  const modalRoot = document.getElementById("owner-modal-root");
  return modalRoot ? createPortal(children, modalRoot) : children;
}
