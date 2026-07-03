import api from "../communityApi";

const TRADE_TYPE_MAP = {
  "재고 요청": "REQUEST",
  "재고 등록": "OFFER",
};

function buildTradeFormData(form, tradeTagLabel) {
  const requestBody = {
    title: form.title,
    tradeType: TRADE_TYPE_MAP[tradeTagLabel] ?? "OFFER",
    productName: form.product,
    quantity: form.quantity,
    price: form.price,
    location: form.region,
    content: form.content,
    requiredDate: form.requiredDate ?? null,
    expirationDate: form.expirationDate ?? null,
  };

  const formData = new FormData();
  formData.append(
    "request",
    new Blob([JSON.stringify(requestBody)], { type: "application/json" })
  );
  if (form.images?.[0]) {
    formData.append("image", form.images[0]);
  }
  return formData;
}

export const getTradePosts = (params) => api.get("/trade-posts", { params });

export const getTradePost = (postId, memberId) =>
  api.get(`/trade-posts/${postId}`, { params: { memberId } });

export const createTradePost = (form, tradeTagLabel, memberId, businessId) =>
  api.post("/trade-posts", buildTradeFormData(form, tradeTagLabel), {
    params: { memberId, businessId },
    headers: { "Content-Type": "multipart/form-data" },
  });

export const updateTradePost = (postId, form, tradeTagLabel, memberId) =>
  api.put(`/trade-posts/${postId}`, buildTradeFormData(form, tradeTagLabel), {
    params: { memberId },
    headers: { "Content-Type": "multipart/form-data" },
  });

export const deleteTradePost = (postId, memberId) =>
  api.delete(`/trade-posts/${postId}`, { params: { memberId } });

export const TRADE_STATUS_LABEL = {
  OPEN: "판매중",
  RESERVED: "예약중",
  COMPLETED: "거래완료",
};
