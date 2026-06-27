export default function CommunityApplicationPage({
  mode,
  receivedList,
  sentList,
}) {
  const list = mode === "received" ? receivedList : sentList;

  return (
    <div className="application-page">

      <div className="application-header">
        <h2>
          {mode === "received"
            ? "받은 협업 신청"
            : "보낸 협업 신청"}
        </h2>

        <span>{list.length}건</span>
      </div>

      <table className="application-table">
        <thead>
          {mode === "received" ? (
            <tr>
              <th>신청자</th>
              <th>업체명</th>
              <th>신청 게시글</th>
              <th>신청일</th>
              <th>상태</th>
              <th>관리</th>
            </tr>
          ) : (
            <tr>
              <th>게시글</th>
              <th>작성자</th>
              <th>신청일</th>
              <th>상태</th>
            </tr>
          )}
        </thead>

        <tbody>

          {list.length === 0 && (
            <tr>
              <td
                colSpan={mode === "received" ? 6 : 4}
                className="application-empty"
              >
                신청 내역이 없습니다.
              </td>
            </tr>
          )}

          {mode === "received" &&
            list.map((item) => (
              <tr key={item.id}>
                <td>{item.applicant}</td>
                <td>{item.business}</td>
                <td>{item.title}</td>
                <td>{item.createdAt}</td>
                <td>{item.status}</td>

                <td>
                  <button>승인</button>
                  <button>거절</button>
                </td>
              </tr>
            ))}

          {mode === "sent" &&
            list.map((item) => (
              <tr key={item.id}>
                <td>{item.title}</td>
                <td>{item.owner}</td>
                <td>{item.createdAt}</td>
                <td>{item.status}</td>
              </tr>
            ))}

        </tbody>
      </table>

    </div>
  );
}
