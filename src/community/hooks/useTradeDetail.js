import { useEffect, useState } from "react";
import { getTradePost, TRADE_TYPE_LABEL, TRADE_STATUS_LABEL } from "../trade/tradeApi";
import { formatRelativeDate } from "../common/dateFormat";

function toTradeDetailItem(res) {
  return {
    id: res.postId,
    tradePostId: res.tradePostId,
    type: TRADE_TYPE_LABEL[res.tradeType] ?? res.tradeType,
    title: res.title,
    owner: res.authorNickname,
    business: res.authorBusinessName,
    place: res.location,
    createdAt: formatRelativeDate(res.createdAt),
    views: res.viewCount ?? 0,
    inquiries: res.inquiryCount ?? 0,
    item: res.productName,
    quantity: res.quantity,
    price: res.price,
    status: TRADE_STATUS_LABEL?.[res.tradeStatus] ?? res.tradeStatus,
    image: res.imageUrl,
    description: res.content,
    isOwner: res.isOwner,
    isLiked: res.isLiked ?? false,
    likeCount: res.likeCount ?? 0,
    requiredDate: res.requiredDate,
    expirationDate: res.expirationDate,
  };
}

export function useTradeDetail(activeId, refreshKey = 0) {
  const [state, setState] = useState({ id: null, refreshKey: null, data: null });

  useEffect(() => {
    if (!activeId) return;
    let cancelled = false;
    getTradePost(activeId)
      .then((res) => {
        if (cancelled) return;
        setState({ id: activeId, refreshKey, data: toTradeDetailItem(res) });
      })
      .catch((error) => console.error("거래글 상세 조회 실패", error));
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
