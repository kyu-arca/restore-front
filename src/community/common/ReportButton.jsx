import { useState } from "react";
import { createPortal } from "react-dom";
import { createReport } from "./reportApi";
import { AppIcon } from "../../atoms";

const REPORT_REASON_OPTIONS = [
  ["ABUSE", "욕설/비방"],
  ["SPAM", "광고/도배"],
  ["INAPPROPRIATE", "부적절한 내용"],
  ["FALSE_INFO", "허위 정보"],
  ["ETC", "기타"],
];

export default function ReportButton({ label = "신고", targetType, targetId, className = "" }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleOpen = () => {
    setReason("");
    setOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!reason) {
      alert("신고 사유를 선택해주세요.");
      return;
    }
    setSubmitting(true);
    try {
      await createReport(targetType, targetId, reason);
      alert("신고가 접수되었습니다.");
      setOpen(false);
    } catch (error) {
      console.error("신고 제출 실패", error);
      alert(error?.message ?? "신고 접수에 실패했습니다.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <button
        type="button"
        className={`community-report-button community-detail-action-button is-danger ${className}`.trim()}
        onClick={handleOpen}
      >
        <AppIcon name="report" size={15} />
        <span>{label}</span>
      </button>

      {open &&
        createPortal(
          <div className="report-modal-overlay" onClick={() => setOpen(false)}>
            <div className="report-modal" onClick={(e) => e.stopPropagation()}>
              <h3 className="report-modal-title">신고하기</h3>
              <p className="report-modal-desc">신고 사유를 선택해주세요.</p>

              <form onSubmit={handleSubmit}>
                <div className="report-reason-list">
                  {REPORT_REASON_OPTIONS.map(([value, text]) => (
                    <label key={value} className="report-reason-item">
                      <input
                        type="radio"
                        name="reportReason"
                        value={value}
                        checked={reason === value}
                        onChange={() => setReason(value)}
                        className="report-reason-radio"
                      />
                      <span className="report-reason-text">{text}</span>
                    </label>
                  ))}
                </div>

                <div className="report-modal-actions">
                  <button type="button" className="report-cancel-btn" onClick={() => setOpen(false)}>
                    취소
                  </button>
                  <button type="submit" className="report-submit-btn" disabled={submitting}>
                    {submitting ? "제출 중..." : "제출"}
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
