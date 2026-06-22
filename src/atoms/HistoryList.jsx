export default function HistoryList({ items, onOpen }) {
  return (
    <div className="table">
      <div className="tr th">
        <span>생성일</span>
        <span>분석 기간</span>
        <span>진단 목적</span>
        <span>점수</span>
        <span>요약</span>
        <span></span>
      </div>
      {items.map((item) => (
        <div className="tr" key={item.id}>
          <span>{item.createdAt}</span>
          <span>{item.period}</span>
          <span>{item.purpose}</span>
          <span>{item.score}점</span>
          <span>{item.summary}</span>
          <button className="ghost small" onClick={onOpen}>상세 보기</button>
        </div>
      ))}
    </div>
  );
}
