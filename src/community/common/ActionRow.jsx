export default function ActionRow({ onDetail, onInquiry, isMine = false }) {
  return (
    <div className="trade-card-actions compact-actions">
      <button type="button" onClick={onDetail}>상세보기</button>
      {!isMine && <button type="button" className="primary" onClick={onInquiry}>문의</button>}
    </div>
  );
}
