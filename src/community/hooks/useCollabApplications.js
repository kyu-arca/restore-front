import { useEffect, useState } from "react";
import {
  getSentApplications,
  getReceivedApplications,
} from "../collab/collaborationParticipantApi";
import { formatRelativeDate } from "../common/dateFormat";

const STATUS_LABEL = {
  APPLIED: "대기",
  APPROVED: "승인",
  REJECTED: "거절",
  CANCELLED: "취소됨",
};

function toSentItem(res) {
  return {
    id: res.applicationId,
    postId: res.postId,
    business: res.receiverBusinessName,
    title: res.postTitle,
    message: res.message,
    status: STATUS_LABEL[res.status] ?? res.status,
    rawStatus: res.status,
    createdAt: formatRelativeDate(res.createdAt),
  };
}

function toReceivedItem(res) {
  return {
    id: res.applicationId,
    postId: res.postId,
    applicantId: res.applicantId,
    applicant: res.applicantNickname,
    business: res.applicantBusinessName,
    address: res.applicantAddress,
    title: res.postTitle,
    message: res.message,
    status: STATUS_LABEL[res.status] ?? res.status,
    rawStatus: res.status,
    createdAt: formatRelativeDate(res.createdAt),
  };
}

export function useCollabApplications(activeTab, refreshKey = 0) {
  const [sentApps, setSentApps] = useState([]);
  const [receivedApps, setReceivedApps] = useState([]);

  const refetchSent = () => {
    getSentApplications()
      .then((res) => setSentApps(res.content.map(toSentItem)))
      .catch((error) => console.error("보낸 신청 조회 실패", error));
  };

  const refetchReceived = () => {
    getReceivedApplications()
      .then((res) => setReceivedApps(res.content.map(toReceivedItem)))
      .catch((error) => console.error("받은 신청 조회 실패", error));
  };

  useEffect(() => {
    if (activeTab === "sent-applications") refetchSent();
    if (activeTab === "received-applications") refetchReceived();
  }, [activeTab, refreshKey]);

  return { sentApps, receivedApps };
}
