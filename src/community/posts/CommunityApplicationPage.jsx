export default function CommunityApplicationPage({
  mode,
  receivedList,
  sentList,
  onAccept, // (item) => void — 승인 시 채팅방 생성
  onReject, // (itemId) => void
  onCancel, 
}) {
  const list = mode === "received" ? receivedList : sentList;

  return (
    <div className="application-page">
      <div className="application-header">
        <h2>{mode === "received" ? "받은 협업 신청" : "보낸 협업 신청"}</h2>
        <span>{list.length}건</span>
      </div>

      {list.length === 0 ? (
        <p className="application-empty">신청 내역이 없습니다.</p>
      ) : (
        <div className="application-card-list">
          {mode === "received" &&
            list.map((item) => (
              <div key={item.id} className="application-card">

                {/* 카드 상단: 신청자 정보 + 상태 뱃지 */}
                <div className="application-card-head">
                  <div className="application-card-avatar">
                    {item.applicant?.[0] ?? "U"}
                  </div>
                  <div className="application-card-info">
                    <strong>{item.applicant}</strong>
                    <span>{item.business}</span>
                  </div>
                  <StatusChip status={item.status} />
                </div>

                {/* 연결된 게시글 */}
                <div className="application-card-post">
                  <span className="material-symbols-outlined">article</span>
                  {item.title}
                </div>

                {/* 신청 메시지 */}
                <p className="application-card-message">
                  "{item.message}"
                </p>

                {/* 카드 하단: 날짜 + 버튼 */}
                <div className="application-card-foot">
                  <span className="application-card-date">{item.createdAt}</span>
                  {item.status === "대기" && (
                    <div className="application-card-actions">
                      <button
                        type="button"
                        className="app-btn-reject"
                        onClick={() => onReject?.(item.id)}
                      >
                        거절
                      </button>
                      <button
                        type="button"
                        className="app-btn-accept"
                        onClick={() => onAccept?.(item)}
                      >
                        수락 · 채팅방 개설
                      </button>
                    </div>
                  )}
                  {item.status === "승인" && (
                    <span className="app-status-note accepted">채팅방이 개설되었습니다.</span>
                  )}
                  {item.status === "거절" && (
                    <span className="app-status-note rejected">거절된 신청입니다.</span>
                  )}
                </div>

              </div>
            ))}

          {mode === "sent" &&
            list.map((item) => (
              <div key={item.id} className="application-card">

                <div className="application-card-head">
                  <div className="application-card-info" style={{ marginLeft: 0 }}>
                    <strong>{item.title}</strong>
                    <span>{item.business}</span>
                  </div>
                  <StatusChip status={item.status} />
                </div>

                <p className="application-card-message">
                  "{item.message}"
                </p>

                <div className="application-card-foot">
                  <span className="application-card-date">{item.createdAt}</span>
                  {item.status === "대기" && (
                    <div className="application-card-actions">
                      <button
                        type="button"
                        className="app-btn-reject"
                        onClick={() => onCancel?.(item.id)}
                      >
                        신청 취소
                      </button>
                    </div>
                  )}
                  {item.status === "승인" && (
                    <span className="app-status-note accepted">수락되었습니다. 채팅을 확인하세요.</span>
                  )}
                  {item.status === "거절" && (
                    <span className="app-status-note rejected">거절된 신청입니다.</span>
                  )}
                  {item.status === "취소됨" && (
                    <span className="app-status-note rejected">취소된 신청입니다.</span>
                  )}
                </div>

              </div>
            ))}
        </div>
      )}
    </div>
  );
}

function StatusChip({ status }) {
  const map = {
    "대기":  ["chip-pending",  "대기 중"],
    "승인":  ["chip-accepted", "수락됨"],
    "거절":  ["chip-rejected", "거절됨"],
    "확정":  ["chip-accepted", "확정"],
  };
  const [cls, label] = map[status] ?? ["chip-pending", status];
  return <span className={`application-chip ${cls}`}>{label}</span>;
}
