import { useEffect, useState } from "react";
import {
  getCollaborationPost,
  COLLABORATION_TYPE_LABEL,
  COLLABORATION_STATUS_LABEL,
  BUSINESS_CATEGORY_LABEL,
  BUSINESS_CATEGORY_CODE_TO_NAME,
} from "../collab/collaborationApi";
import { formatRelativeDate } from "../common/dateFormat";

function toCollabDetailItem(res) {
  return {
    id: res.postId,
    collaborationId: res.collaborationId,
    type: COLLABORATION_TYPE_LABEL[res.collaborationType] ?? res.collaborationType,
    title: res.title,
    owner: res.authorNickname,
    business: res.authorBusinessName,
    place: res.region,
    createdAt: formatRelativeDate(res.createdAt),
    views: res.viewCount ?? 0,
    inquiries: res.currentCount ?? 0, // 참고: 현재 참여/승인 인원 수. "신청 건수"와는 다를 수 있어요 (아래 설명 참고)
    role: res.recruitRole,
    period: res.period,
    category: BUSINESS_CATEGORY_CODE_TO_NAME[res.category] ?? res.category, 
    categoryLabel: BUSINESS_CATEGORY_LABEL[res.category] ?? res.category,   // 상세페이지 표시용 한글 라벨
    status: COLLABORATION_STATUS_LABEL[res.collaborationStatus] ?? res.collaborationStatus,
    collaborationStatus: res.collaborationStatus, // raw enum — 수정 가능 여부 판단용
    description: res.content,
    isOwner: res.isOwner,
    isLiked: res.isLiked ?? false,
    isApplied: res.isApplied ?? false,
    likeCount: res.likeCount ?? 0,
    recruitCount: res.recruitCount,
    deadline: res.recruitDeadline,
  };
}

export function useCollabDetail(activeId, refreshKey = 0) {
  const [state, setState] = useState({ id: null, refreshKey: null, data: null });

  useEffect(() => {
    if (!activeId) return;
    let cancelled = false;
    getCollaborationPost(activeId)
      .then((res) => {
        if (cancelled) return;
        setState({ id: activeId, refreshKey, data: toCollabDetailItem(res) });
      })
      .catch((error) => console.error("협업글 상세 조회 실패", error));
    return () => { cancelled = true; };
  }, [activeId, refreshKey]);

  const data = state.id === activeId && state.refreshKey === refreshKey ? state.data : null;
  const loading = !!activeId && (state.id !== activeId || state.refreshKey !== refreshKey);

  const patchData = (updater) => {
    setState((prev) => {
      if (prev.id !== activeId || !prev.data) return prev;
      const patch = typeof updater === "function" ? updater(prev.data) : updater;
      return { ...prev, data: { ...prev.data, ...patch } };
    });
  };

  return { data, loading, patchData };
}
