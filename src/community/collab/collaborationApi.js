import communityApi from "../communityApi";

export const COLLABORATION_TYPE_MAP = {
  "공동 마케팅": "marketing",
  "공동 상품": "product",
  "공동 행사": "event",
};

export const COLLABORATION_STATUS_LABEL = {
  RECRUITING: "모집중",
  CLOSED: "마감",
  CANCELLED: "취소됨",
};

// TODO: 실제 BusinessCategory enum 값으로 교체 필요
export const BUSINESS_CATEGORY_OPTIONS = [
  { value: "CAFE", label: "카페" },
  { value: "RESTAURANT", label: "음식점" },
  { value: "BAKERY", label: "베이커리" },
  { value: "RETAIL", label: "소매업" },
  { value: "BEAUTY", label: "미용업" },
  { value: "ETC", label: "기타" },
];

export const getCollaborationPosts = (params) =>
  communityApi.get("/collaboration-posts", { params });

export const getCollaborationPost = (postId, memberId) =>
  communityApi.get(`/collaboration-posts/${postId}`, {
    params: { memberId },
  });

const toCollaborationRequest = (form) => ({
  title: form.title,
  content: form.recruitContent,
  collaborationType: form.collaborationType ?? "MARKETING", // 태그(공동 마케팅 등) 매핑값
  recruitRole: form.recruitRole,
  recruitCount: Number(form.recruitCount),
  recruitDeadline: form.deadline,
  period: form.period,
  businessType: form.businessType,
  region: form.region,
});

export const createCollaborationPost = (form, memberId, businessId) =>
  communityApi.post(
    "/collaboration-posts",
    toCollaborationRequest(form),
    {
      params: { memberId, businessId },
    },
  );

export const updateCollaborationPost = (postId, form, memberId) =>
  communityApi.put(
    `/collaboration-posts/${postId}`,
    toCollaborationRequest(form),
    {
      params: { memberId },
    },
  );

export const deleteCollaborationPost = (postId, memberId) =>
  communityApi.delete(`/collaboration-posts/${postId}`, {
    params: { memberId },
  });

export const cancelCollaborationPost = (postId, memberId) =>
  communityApi.post(`/collaboration-posts/${postId}/cancel`, null, {
    params: { memberId },
  });
