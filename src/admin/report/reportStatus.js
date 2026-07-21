export const REPORT_STATUS_LABELS = {
  PENDING: "검토 필요",
  PROCESSING: "처리 중",
  RESOLVED: "처리 완료",
  REJECTED: "반려",
};

export function getReportStatusLabel(status) {
  return REPORT_STATUS_LABELS[status] || status || "확인 필요";
}

export function isActionableReportStatus(status) {
  return status === "PENDING" || status === "PROCESSING";
}
