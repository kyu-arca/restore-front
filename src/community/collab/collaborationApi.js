import api from "../communityApi";

export const COLLABORATION_TYPE_MAP = {
  "공동마케팅": "marketing",
  "공동상품": "product",
  "공동행사": "event",
};

// 서버(marketing/product/event) → 화면 한글 라벨
export const COLLABORATION_TYPE_LABEL = Object.fromEntries(
  Object.entries(COLLABORATION_TYPE_MAP).map(([label, code]) => [code, label]),
);

export const COLLABORATION_STATUS_LABEL = {
  RECRUITING: "모집중",
  CLOSED: "마감",
  CANCELLED: "취소됨",
};

export const BUSINESS_CATEGORY_OPTIONS = [
  { value: "CAFE", label: "카페" },
  { value: "BAKERY", label: "베이커리" },
  { value: "KOREAN_RESTAURANT", label: "한식" },
  { value: "SNACK_FAST_FOOD", label: "분식·패스트푸드" },
  { value: "CHICKEN", label: "치킨" },
  { value: "CONVENIENCE_STORE", label: "편의점" },
  { value: "SUPERMARKET", label: "슈퍼마켓" },
  { value: "FASHION_STORE", label: "의류·잡화" },
  { value: "FLOWER_SHOP", label: "꽃집" },
  { value: "COSMETICS_STORE", label: "화장품" },
  { value: "BEAUTY_SALON", label: "미용실" },
  { value: "SKIN_CARE_SHOP", label: "피부관리" },
  { value: "NAIL_SHOP", label: "네일샵" },
  { value: "MASSAGE_SHOP", label: "마사지샵" },
  { value: "LAUNDRY", label: "세탁소" },
  { value: "ACADEMY", label: "학원" },
  { value: "LANGUAGE_ACADEMY", label: "어학원" },
  { value: "MUSIC_ACADEMY", label: "음악학원" },
  { value: "ART_ACADEMY", label: "미술학원" },
  { value: "COMPUTER_ACADEMY", label: "컴퓨터학원" },
  { value: "FITNESS_CENTER", label: "헬스장" },
  { value: "YOGA_PILATES", label: "요가·필라테스" },
  { value: "MARTIAL_ARTS", label: "무술도장" },
  { value: "GOLF_PRACTICE", label: "골프연습장" },
  { value: "BODY_CARE", label: "바디케어" },
];

const toCollaborationRequest = (form) => ({
  title: form.title,
  content: form.content,
  collaborationType: COLLABORATION_TYPE_MAP[form.type] ?? "marketing",
  recruitRole: form.recruitRole,
  recruitCount: Number(form.recruitCount),
  recruitDeadline: form.deadline,
  period: form.period,
  businessType: form.businessType,
  region: form.region,
});

export const getCollaborationPosts = (params) => api.get("/collaboration-posts", { params });

export const toCollabListItem = (res) => ({
  id: res.postId,
  type: COLLABORATION_TYPE_LABEL[res.collaborationType] ?? res.collaborationType,
  title: res.title,
  owner: res.authorNickname,
  place: res.region,
  status: COLLABORATION_STATUS_LABEL[res.status] ?? res.status,
  inquiries: res.applicationCount ?? 0,
});

export const getCollaborationPost = (postId) => api.get(`/collaboration-posts/${postId}`);

export const createCollaborationPost = (form, businessId) =>
  api.post("/collaboration-posts", toCollaborationRequest(form), { params: { businessId } });

export const updateCollaborationPost = (postId, form) =>
  api.put(`/collaboration-posts/${postId}`, toCollaborationRequest(form));

export const deleteCollaborationPost = (postId) =>
  api.delete(`/collaboration-posts/${postId}`);

export const cancelCollaborationPost = (postId) =>
  api.post(`/collaboration-posts/${postId}/cancel`);
