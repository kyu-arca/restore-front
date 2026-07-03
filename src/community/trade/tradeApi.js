import communityApi from "../communityApi";
export { TRADE_STATUS_LABEL } from "./tradeStatus";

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
    new Blob([JSON.stringify(requestBody)], { type: "application/json" }),
  );
  if (form.images?.[0]) {
    formData.append("image", form.images[0]);
  }
  return formData;
}

export const getTradePosts = (params) =>
  communityApi.get("/trade-posts", { params });

export const getTradePost = (postId, memberId) =>
  communityApi.get(`/trade-posts/${postId}`, { params: { memberId } });

export const createTradePost = (form, tradeTagLabel, memberId, businessId) =>
  communityApi.post(
    "/trade-posts",
    buildTradeFormData(form, tradeTagLabel),
    {
      params: { memberId, businessId },
    },
  );

export const updateTradePost = (postId, form, tradeTagLabel, memberId) =>
  communityApi.put(
    `/trade-posts/${postId}`,
    buildTradeFormData(form, tradeTagLabel),
    {
      params: { memberId },
    },
  );

export const deleteTradePost = (postId, memberId) =>
  communityApi.delete(`/trade-posts/${postId}`, { params: { memberId } });
