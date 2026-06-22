export default function AdminSimpleTable({ rows }) {
  return (
    <div className="simple-admin-table">
      {rows.length === 0 ? (
        <div className="empty-state small">조회 결과가 없습니다.</div>
      ) : (
        rows.map((row, index) => (
          <div className="simple-admin-row" key={index}>
            {row.map((cell, cellIndex) => <span key={cellIndex}>{cell}</span>)}
          </div>
        ))
      )}
    </div>
  );
}
