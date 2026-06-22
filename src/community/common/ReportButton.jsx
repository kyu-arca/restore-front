export default function ReportButton({ label = "신고" }) {
  return (
    <button
      type="button"
      className="community-report-button"
      onClick={() => alert("신고 사유를 선택합니다: 욕설/비방, 광고/도배, 사기 의심, 부적절한 내용, 기타")}
    >
      {label}
    </button>
  );
}
