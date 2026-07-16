import { useEffect, useState } from "react";
import { getFreePost, FREE_TYPE_LABEL } from "../free/freeApi";
import { formatRelativeDate } from "../common/dateFormat";

function getAddressParts(address = "") {
  return String(address).split(/\s+/).map((part) => part.trim()).filter(Boolean);
}

function getDistrict(address) {
  const parts = getAddressParts(address);
  return (
    parts.find((part) => /[가-힣A-Za-z0-9]+(구|군)$/.test(part)) ||
    parts.find((part) => /[가-힣A-Za-z0-9]+시$/.test(part) && !/(특별시|광역시)$/.test(part)) ||
    ""
  );
}

function getDong(address) {
  const parts = getAddressParts(address);
  return (
    parts.find((part) => /[가-힣A-Za-z0-9]+(동|읍|면|리)$/.test(part)) ||
    getDistrict(address)
  );
}

function toFreeDetailItem(res) {
  return {
    id: res.postId,
    freePostId: res.freePostId,
    type: FREE_TYPE_LABEL[res.postTag] ?? res.postTag,
    industry: res.industry,
    title: res.title,
    content: res.content,
    author: res.authorNickname,
    business: res.authorBusinessName,
    place: getDong(res.authorRegion),
    district: getDistrict(res.authorRegion),
    createdAt: formatRelativeDate(res.createdAt),
    views: res.viewCount ?? 0,
    commentCount: res.commentCount ?? 0,
    isOwner: res.isOwner,
    isLiked: res.isLiked ?? false,
    likeCount: res.likeCount ?? 0,
    files: res.files ?? [],
  };
}

export function useFreeDetail(activeId, refreshKey = 0) {
  const [state, setState] = useState({ id: null, refreshKey: null, data: null });

  useEffect(() => {
    if (!activeId) return;
    let cancelled = false;
    getFreePost(activeId)
      .then((res) => {
        if (cancelled) return;
        setState({ id: activeId, refreshKey, data: toFreeDetailItem(res) });
      })
      .catch((error) => console.error("자유글 상세 조회 실패", error));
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
