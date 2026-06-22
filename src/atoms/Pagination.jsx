import clsx from "clsx";

export default function Pagination({ page, onChange }) {
  return (
    <div className="pagination-buttons">
      {[1, 2, 3].map((number) => (
        <button key={number} className={clsx(page === number && "active")} onClick={() => onChange(number)}>{number}</button>
      ))}
    </div>
  );
}
