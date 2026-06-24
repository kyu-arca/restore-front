export const DEFAULT_BUSINESS_DAYS = ["월", "화", "수", "목", "금", "토", "일"];

export function toggleBusinessDay(days = DEFAULT_BUSINESS_DAYS, day) {
  const current = days.length ? days : DEFAULT_BUSINESS_DAYS;
  if (!current.includes(day)) return [...current, day];
  const next = current.filter((item) => item !== day);
  return next.length ? next : current;
}

export function getBusinessOperatingDays(business = {}) {
  if (business.operatingDays?.length) return business.operatingDays;
  if (business.closedDays?.length) return DEFAULT_BUSINESS_DAYS.filter((day) => !business.closedDays.includes(day));
  return DEFAULT_BUSINESS_DAYS;
}

export function getClosedDaysFromOperatingDays(days = DEFAULT_BUSINESS_DAYS) {
  return DEFAULT_BUSINESS_DAYS.filter((day) => !days.includes(day));
}
