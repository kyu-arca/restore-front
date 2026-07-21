import "../styles/common/Pagination.css";

const DEFAULT_WINDOW_SIZE = 5;

function createPageItems(currentPage, totalPages, windowSize) {
  if (totalPages <= windowSize + 2) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const half = Math.floor(windowSize / 2);
  let start = Math.max(2, currentPage - half);
  let end = Math.min(totalPages - 1, start + windowSize - 1);

  if (end - start + 1 < windowSize) {
    start = Math.max(2, end - windowSize + 1);
  }

  const items = [1];
  if (start > 2) items.push("start-ellipsis");
  for (let pageNumber = start; pageNumber <= end; pageNumber += 1) {
    items.push(pageNumber);
  }
  if (end < totalPages - 1) items.push("end-ellipsis");
  items.push(totalPages);
  return items;
}

export default function Pagination({
  page = 1,
  totalPages = 1,
  onChange,
  pageBase = 1,
  hideWhenSingle = true,
  disabled = false,
  className = "",
  ariaLabel = "페이지 이동",
  windowSize = DEFAULT_WINDOW_SIZE,
}) {
  const safeTotalPages = Math.max(1, Number(totalPages) || 1);
  const rawPage = Number(page);
  const oneBasedPage = pageBase === 0 ? rawPage + 1 : rawPage;
  const currentPage = Math.min(
    safeTotalPages,
    Math.max(1, Number.isFinite(oneBasedPage) ? oneBasedPage : 1),
  );

  if (hideWhenSingle && safeTotalPages <= 1) return null;

  const changePage = (nextPage) => {
    if (disabled || typeof onChange !== "function") return;
    const safePage = Math.min(safeTotalPages, Math.max(1, nextPage));
    onChange(pageBase === 0 ? safePage - 1 : safePage);
  };

  const pageItems = createPageItems(
    currentPage,
    safeTotalPages,
    Math.max(3, Number(windowSize) || DEFAULT_WINDOW_SIZE),
  );

  return (
    <nav
      className={`restore-pagination ${className}`.trim()}
      aria-label={ariaLabel}
    >
      <button
        type="button"
        className="restore-pagination-button restore-pagination-nav"
        disabled={disabled || currentPage <= 1}
        onClick={() => changePage(currentPage - 1)}
      >
        <span aria-hidden="true">‹</span>
        <span>이전</span>
      </button>

      <div className="restore-pagination-pages">
        {pageItems.map((item) =>
          typeof item === "number" ? (
            <button
              type="button"
              key={item}
              className={`restore-pagination-button ${item === currentPage ? "active" : ""}`.trim()}
              aria-current={item === currentPage ? "page" : undefined}
              disabled={disabled}
              onClick={() => changePage(item)}
            >
              {item}
            </button>
          ) : (
            <span
              className="restore-pagination-ellipsis"
              key={item}
              aria-hidden="true"
            >
              …
            </span>
          ),
        )}
      </div>

      <button
        type="button"
        className="restore-pagination-button restore-pagination-nav"
        disabled={disabled || currentPage >= safeTotalPages}
        onClick={() => changePage(currentPage + 1)}
      >
        <span>다음</span>
        <span aria-hidden="true">›</span>
      </button>
    </nav>
  );
}
