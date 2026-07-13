export default function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null;
  return (
    <div className="board-pagination">
      <button type="button" disabled={page === 0} onClick={() => onChange(page - 1)}>이전</button>
      {Array.from({ length: totalPages }, (_, i) => (
        <button
          key={i}
          type="button"
          className={i === page ? "active" : ""}
          onClick={() => onChange(i)}
        >
          {i + 1}
        </button>
      ))}
      <button type="button" disabled={page === totalPages - 1} onClick={() => onChange(page + 1)}>다음</button>
    </div>
  );
}
