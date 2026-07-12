import apiClient from "../../common/apiClient";

export const createReport = (reportType, targetId, reason) => {
  const body = { reportType, reason };
  if (reportType === "POST") {
    body.postId = targetId;
  } else {
    body.commentId = targetId;
  }
  return apiClient.post("/reports", body);
};
