import api from "../communityApi";
import { formatRelativeDate } from "../common/dateFormat";
import { removePostImages } from "../common/postImageHtml";
import { formatCollaborationPeriod } from "./collaborationFormUtils";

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
  COMPLETED: "협업완료",
  CANCELLED: "취소됨",
};

export function getCollaborationStatusLabel(value) {
  const raw = String(value ?? "").trim();
  if (!raw) return "모집중";
  return COLLABORATION_STATUS_LABEL[raw.toUpperCase()] ?? raw;
}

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

const BUSINESS_CATEGORY_CODE_LABEL = {
  I21201: "카페",
  I21001: "베이커리",
  I201: "한식",
  I21007: "분식·패스트푸드",
  I21006: "치킨",
  G20405: "편의점",
  G20404: "슈퍼마켓",
  G209: "의류·잡화",
  G21901: "꽃집",
  G21503: "화장품",
  S20701: "미용실",
  S20702: "피부관리",
  S20703: "네일샵",
  S20802: "마사지샵",
  S20901: "세탁소",
  P10501: "학원",
  P10615: "어학원",
  P10609: "음악학원",
  P10611: "미술학원",
  P10627: "컴퓨터학원",
  R10307: "헬스장",
  P10603: "요가·필라테스",
  P10601: "무술도장",
  R10311: "골프연습장",
  S20803: "바디케어",
};

export const BUSINESS_CATEGORY_LABEL = BUSINESS_CATEGORY_CODE_LABEL;

export const BUSINESS_CATEGORY_CODE_TO_NAME = {
  I21201: "CAFE",
  I21001: "BAKERY",
  I201: "KOREAN_RESTAURANT",
  I21007: "SNACK_FAST_FOOD",
  I21006: "CHICKEN",
  G20405: "CONVENIENCE_STORE",
  G20404: "SUPERMARKET",
  G209: "FASHION_STORE",
  G21901: "FLOWER_SHOP",
  G21503: "COSMETICS_STORE",
  S20701: "BEAUTY_SALON",
  S20702: "SKIN_CARE_SHOP",
  S20703: "NAIL_SHOP",
  S20802: "MASSAGE_SHOP",
  S20901: "LAUNDRY",
  P10501: "ACADEMY",
  P10615: "LANGUAGE_ACADEMY",
  P10609: "MUSIC_ACADEMY",
  P10611: "ART_ACADEMY",
  P10627: "COMPUTER_ACADEMY",
  R10307: "FITNESS_CENTER",
  P10603: "YOGA_PILATES",
  P10601: "MARTIAL_ARTS",
  R10311: "GOLF_PRACTICE",
  S20803: "BODY_CARE",
};

const toCollaborationRequest = (form) => ({
  title: form.title,
  content: removePostImages(form.content),
  collaborationType: COLLABORATION_TYPE_MAP[form.type] ?? "marketing",
  recruitRole: form.recruitRole,
  recruitCount: Number(form.recruitCount),
  recruitDeadline: form.deadline,
  period:
    formatCollaborationPeriod(form.periodStart, form.periodEnd) || form.period || "",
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
  status: getCollaborationStatusLabel(res.status ?? res.collaborationStatus),
  inquiries: res.applicationCount ?? 0,
  views: res.viewCount ?? 0,
  likes: res.likeCount ?? 0,
  createdAt: formatRelativeDate(res.createdAt),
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

export const toggleCollaborationPostLike = (postId) =>
  api.post(`/cpost-likes/${postId}`);

export const getMyCollaborationPosts = (params) =>
  api.get("/collaboration-posts/my", { params });
