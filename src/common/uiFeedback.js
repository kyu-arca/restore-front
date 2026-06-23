export function notifyUser(message) {
  if (!message || typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent("restore:toast", { detail: { message } }));
}
