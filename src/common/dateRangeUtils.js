function padDatePart(value) {
  return String(value).padStart(2, "0");
}

export function formatDateInput(date = new Date()) {
  return [
    date.getFullYear(),
    padDatePart(date.getMonth() + 1),
    padDatePart(date.getDate()),
  ].join("-");
}

export function getCurrentMonthRange(baseDate = new Date()) {
  const start = new Date(baseDate.getFullYear(), baseDate.getMonth(), 1);
  const end = new Date(baseDate.getFullYear(), baseDate.getMonth() + 1, 0);

  return {
    start: formatDateInput(start),
    end: formatDateInput(end),
  };
}

export function getCurrentWeekRange(baseDate = new Date()) {
  const day = baseDate.getDay();
  const mondayOffset = day === 0 ? -6 : 1 - day;
  const start = new Date(baseDate);
  start.setDate(baseDate.getDate() + mondayOffset);

  const end = new Date(start);
  end.setDate(start.getDate() + 6);

  return {
    start: formatDateInput(start),
    end: formatDateInput(end),
  };
}

export function getTodayRange(baseDate = new Date()) {
  const today = formatDateInput(baseDate);

  return {
    start: today,
    end: today,
  };
}

export function getLedgerPeriodRanges(baseDate = new Date()) {
  return {
    월: getCurrentMonthRange(baseDate),
    주: getCurrentWeekRange(baseDate),
    일: getTodayRange(baseDate),
  };
}

export const getTodayDateInput = formatDateInput;
