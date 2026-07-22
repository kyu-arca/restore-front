import communityApi from "../communityApi";
import { formatRelativeDate } from "../common/dateFormat";
import { sanitizeTextPostHtml } from "../common/postImageHtml";
import { getTradeStatusLabel } from "./tradeStatus";
export {
  TRADE_STATUS_LABEL,
  getTradeStatusClassName,
  getTradeStatusLabel,
} from "./tradeStatus";

const TRADE_TYPE_MAP = {
  "요청": "REQUEST",
  "제공": "OFFER",
};

// ── 거래글 조회 ──
export const TRADE_TYPE_LABEL = Object.fromEntries(
  Object.entries(TRADE_TYPE_MAP).map(([kr, en]) => [en, kr]),
);

export const toTradeListItem = (res) => ({
  id: res.postId,
  type: TRADE_TYPE_LABEL[res.tradeType] ?? res.tradeType,
  title: res.title,
  owner: res.authorNickname,
  place: res.location,
  item: res.productName,
  price: res.price,
  status: getTradeStatusLabel(res.tradeStatus ?? res.status),
  views: res.viewCount ?? 0,
  likes: res.likeCount ?? 0,
  createdAt: formatRelativeDate(res.createdAt),
});

function buildTradeFormData(form, tradeTagLabel) {
  const requestBody = {
    title: form.title,
    tradeType: TRADE_TYPE_MAP[tradeTagLabel] ?? "OFFER",
    productName: form.product,
    quantity: form.quantity,
    price: form.price,
    location: form.region,
    content: sanitizeTextPostHtml(form.content),
    requiredDate: form.requiredDate ?? null,
    expirationDate: form.expirationDate ?? null,
    removeImage: !!form.removeImage,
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

export const getTradePostImageAccess = (postId) =>
  communityApi.get(`/trade-posts/${postId}/image/access`);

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


export const toggleTradePostLike = (postId) =>
  communityApi.post(`/cpost-likes/${postId}`);

export const getMyTradePosts = (params) =>
  communityApi.get("/trade-posts/my", { params });
