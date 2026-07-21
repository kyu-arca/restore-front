import { useEffect } from "react";
import Router from "./router";
import { AuthProvider } from "@/auth/AuthProvider";
import "./styles/legacy/index.css";
import "./styles/common/HeaderUnification.css";
import "./styles/common/OwnerBrownTheme.css";

const selectDefaultZero = (event) => {
  const input = event.target;
  if (!(input instanceof HTMLInputElement)) return;
  if (input.type !== "number" || input.value !== "0") return;

  window.requestAnimationFrame(() => {
    if (document.activeElement !== input || input.value !== "0") return;
    try {
      input.select();
    } catch {
      // Some browsers do not expose text selection for number inputs.
    }
  });
};

export default function App() {
  useEffect(() => {
    document.addEventListener("focusin", selectDefaultZero);
    document.addEventListener("click", selectDefaultZero);

    return () => {
      document.removeEventListener("focusin", selectDefaultZero);
      document.removeEventListener("click", selectDefaultZero);
    };
  }, []);

  return (
    <AuthProvider>
      <Router />
    </AuthProvider>
  );
}
