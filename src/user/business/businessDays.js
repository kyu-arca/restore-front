export const BUSINESS_WEEKDAYS = ["월", "화", "수", "목", "금", "토", "일"];

export function resolveBusinessOperatingDays(business = {}) {
  if (Array.isArray(business.operatingDays) && business.operatingDays.length) {
    return BUSINESS_WEEKDAYS.filter((day) => business.operatingDays.includes(day));
  }

  const closedDays = Array.isArray(business.closedDays) ? business.closedDays : [];
  return BUSINESS_WEEKDAYS.filter((day) => !closedDays.includes(day));
}

export function closedDaysFromOperatingDays(operatingDays = []) {
  return BUSINESS_WEEKDAYS.filter((day) => !operatingDays.includes(day));
}

export function toggleBusinessOperatingDay(business = {}, day) {
  const current = resolveBusinessOperatingDays(business);
  const nextDays = new Set(current);

  if (nextDays.has(day)) nextDays.delete(day);
  else nextDays.add(day);

  const next = BUSINESS_WEEKDAYS.filter((item) => nextDays.has(item));
  return next.length ? next : current;
}
