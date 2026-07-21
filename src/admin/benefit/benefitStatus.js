export const BENEFIT_STATUS_LABELS = {
  ACTIVE: "진행중",
  UPCOMING: "예정",
  CLOSED: "마감",
};

const STATUS_ALIASES = new Map([
  ["ACTIVE", "ACTIVE"],
  ["OPEN", "ACTIVE"],
  ["ONGOING", "ACTIVE"],
  ["IN_PROGRESS", "ACTIVE"],
  ["진행중", "ACTIVE"],
  ["접수중", "ACTIVE"],
  ["마감임박", "ACTIVE"],
  ["UPCOMING", "UPCOMING"],
  ["SCHEDULED", "UPCOMING"],
  ["예정", "UPCOMING"],
  ["CLOSED", "CLOSED"],
  ["ENDED", "CLOSED"],
  ["EXPIRED", "CLOSED"],
  ["마감", "CLOSED"],
]);

function toTime(value) {
  if (!value) return null;
  const time = new Date(value).getTime();
  return Number.isNaN(time) ? null : time;
}

function normalizeStatusKey(status) {
  return String(status || "")
    .trim()
    .replace(/\s+/g, "")
    .replace(/-/g, "_")
    .toUpperCase();
}

export function getBenefitStatusCode(
  status,
  { startAt, endAt, now = new Date() } = {},
) {
  const nowTime = toTime(now) ?? Date.now();
  const startTime = toTime(startAt);
  const endTime = toTime(endAt);

  if (endTime !== null && nowTime > endTime) return "CLOSED";
  if (startTime !== null && nowTime < startTime) return "UPCOMING";

  const mappedStatus = STATUS_ALIASES.get(normalizeStatusKey(status));
  if (mappedStatus) return mappedStatus;

  if (startTime !== null || endTime !== null) return "ACTIVE";
  return "ACTIVE";
}

export function getBenefitStatusLabel(status, dates) {
  return BENEFIT_STATUS_LABELS[getBenefitStatusCode(status, dates)];
}
