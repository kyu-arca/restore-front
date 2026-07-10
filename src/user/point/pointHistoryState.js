export const EMPTY_POINT_PAGE_INFO = Object.freeze({
  page: 1,
  size: 0,
  totalPages: 1,
  totalElements: 0,
  first: true,
  last: true,
});

export function getSafeHistoryPage(currentPage, totalPages) {
  return Math.min(
    Math.max(1, Number(currentPage || 1)),
    Math.max(1, Number(totalPages || 1)),
  );
}
