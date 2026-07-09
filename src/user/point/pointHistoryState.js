export const EMPTY_POINT_PAGE_INFO = Object.freeze({
  page: 1,
  size: 0,
  totalPages: 1,
  totalElements: 0,
  first: true,
  last: true,
});

function normalizeCompactText(value) {
  return String(value || "").replace(/\s+/g, "");
}

function matchesHistoryType(row, historyType) {
  return (
    historyType === "all" ||
    (historyType === "point" && row.source === "point") ||
    (historyType === "payment" && row.source === "payment") ||
    (historyType === "usage" && row.type === "사용") ||
    (historyType === "charge" &&
      (row.type === "충전" || row.source === "payment")) ||
    (historyType === "refund" &&
      (row.type === "환불" || row.type === "환불완료"))
  );
}

function matchesPaymentStatus(row, paymentStatus) {
  if (paymentStatus === "all") return true;
  if (row.source !== "payment") return false;
  return normalizeCompactText(row.balanceOrStatus).includes(
    normalizeCompactText(paymentStatus),
  );
}

function matchesPeriod(row, period = {}) {
  return (
    (!period.start || !row.rowDate || row.rowDate >= period.start) &&
    (!period.end || !row.rowDate || row.rowDate <= period.end)
  );
}

export function filterUnifiedPointRows(
  rows,
  { historyType = "all", paymentStatus = "all", period = {}, query = "" } = {},
) {
  const normalizedQuery = String(query || "").trim();
  return rows.filter((row) => {
    const matchesQuery =
      !normalizedQuery || row.searchText.includes(normalizedQuery);
    return (
      matchesHistoryType(row, historyType) &&
      matchesPaymentStatus(row, paymentStatus) &&
      matchesPeriod(row, period) &&
      matchesQuery
    );
  });
}

export function getUnifiedFetchSize(currentPage, itemsPerPage) {
  return (
    Math.max(1, Number(currentPage || 1)) *
    Math.max(1, Number(itemsPerPage || 1))
  );
}

export function shouldFetchPointRows({
  historyType = "all",
  paymentStatus = "all",
} = {}) {
  if (paymentStatus !== "all") return false;
  return historyType !== "payment";
}

export function shouldFetchPaymentRows({ historyType = "all" } = {}) {
  return (
    historyType === "all" ||
    historyType === "charge" ||
    historyType === "payment"
  );
}

export function getUnifiedTotalElements(historyPageInfo, paymentPageInfo) {
  return (
    Number(historyPageInfo?.totalElements || 0) +
    Number(paymentPageInfo?.totalElements || 0)
  );
}

export function getUnifiedTotalPages(totalElements, itemsPerPage) {
  return Math.max(
    1,
    Math.ceil(
      Number(totalElements || 0) / Math.max(1, Number(itemsPerPage || 1)),
    ),
  );
}
