export default function PlanHistoryList({ items, onOpen }) {
  return (
    <div className="table">
      <div className="tr th">
        <span>계획명</span>
        <span>생성일</span>
        <span>형식</span>
        <span>상태</span>
        <span>완료율</span>
        <span></span>
      </div>
      {items.map((item) => (
        <div className="tr" key={item.id}>
          <span>{item.title}</span>
          <span>{item.createdAt}</span>
          <span>{item.format}</span>
          <span>{item.status}</span>
          <span>{item.progress}%</span>
          <button className="ghost small" onClick={() => onOpen(item)}>상세 보기</button>
        </div>
      ))}
    </div>
  );
}
