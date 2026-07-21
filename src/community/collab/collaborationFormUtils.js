const FULL_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const MONTH_PATTERN = /^(\d{4})[.-](\d{1,2})$/;

function pad2(value) {
  return String(value).padStart(2, "0");
}

function getMonthBoundary(value, boundary) {
  const match = String(value || "").trim().match(MONTH_PATTERN);
  if (!match) return "";

  const year = Number(match[1]);
  const month = Number(match[2]);
  if (!year || month < 1 || month > 12) return "";

  if (boundary === "end") {
    const lastDay = new Date(year, month, 0).getDate();
    return `${year}-${pad2(month)}-${pad2(lastDay)}`;
  }

  return `${year}-${pad2(month)}-01`;
}

function normalizeDatePart(value, boundary) {
  const trimmed = String(value || "").trim();
  if (FULL_DATE_PATTERN.test(trimmed)) return trimmed;
  return getMonthBoundary(trimmed, boundary);
}

export function parseCollaborationPeriod(period) {
  const [startValue = "", endValue = ""] = String(period || "")
    .split("~")
    .map((value) => value.trim());

  return {
    periodStart: normalizeDatePart(startValue, "start"),
    periodEnd: normalizeDatePart(endValue, "end"),
  };
}

export function formatCollaborationPeriod(periodStart, periodEnd) {
  if (!periodStart || !periodEnd) return "";
  return `${periodStart} ~ ${periodEnd}`;
}

export function normalizeCollaborationContent(value) {
  const source = String(value || "");
  if (!/<[a-z][\s\S]*>/i.test(source)) return source;

  return source
    .replace(/<br\s*\/?\s*>/gi, "\n")
    .replace(/<li[^>]*>/gi, "- ")
    .replace(/<\/(p|div|li|h[1-6])>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function isCollaborationContentEmpty(value) {
  return normalizeCollaborationContent(value).trim().length === 0;
}
