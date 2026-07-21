import { readStorage, writeStorage } from "./storage";

const SIDEBAR_OPEN_STORAGE_KEY = "restore-sidebar-open";

export function readSidebarOpenPreference() {
  const stored = readStorage(SIDEBAR_OPEN_STORAGE_KEY);
  if (stored === "false") return false;
  if (stored === "true") return true;
  return true;
}

export function writeSidebarOpenPreference(open) {
  writeStorage(SIDEBAR_OPEN_STORAGE_KEY, open ? "true" : "false");
}
