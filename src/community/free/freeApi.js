import communityApi from "../communityApi";
import { formatRelativeDate } from "../common/dateFormat";
import { dehydratePostImages } from "../common/postImageHtml";

const FREE_TYPE_MAP = {
  일상: "DAILY",
  질문: "QUESTION",
  정보공유: "INFO",
  후기: "REVIEW",
};

export const FREE_TYPE_LABEL = Object.fromEntries(
  Object.entries(FREE_TYPE_MAP).map(([kr, en]) => [en, kr]),
);

export const toFreeListItem = (res) => ({
  id: res.postId,
  type: FREE_TYPE_LABEL[res.freeType] ?? res.freeType,
  title: res.title,
  author: res.authorNickname,
  createdAt: formatRelativeDate(res.createdAt),
  views: res.viewCount ?? 0,
  likes: res.likeCount ?? 0,
  commentCount: res.commentCount ?? 0,
});

export const uploadFreePostImage = (file, memberId) => {
  const formData = new FormData();
  formData.append("file", file);
  return communityApi.post("/free-posts/images", formData, {
    params: { memberId },
  });
};

export const getFreePosts = (params) =>
  communityApi.get("/free-posts", { params });

export const getFreePost = (postId, memberId) =>
  communityApi.get(`/free-posts/${postId}`, { params: { memberId } });

export const getFreePostImageAccess = (postId) =>
  communityApi.get(`/free-posts/${postId}/images/access`);

export const createFreePost = (
  form,
  memberId,
  businessId,
  industry,
  fileIds = [],
) =>
  communityApi.post(
    "/free-posts",
    {
      title: form.title,
      content: dehydratePostImages(form.content),
      freeType: FREE_TYPE_MAP[form.type] || form.type || "DAILY",
      industry,
      fileIds,
    },
    { params: { memberId, businessId } },
  );

export const updateFreePost = (postId, form, industry) => {
  return communityApi.put(
    `/free-posts/${postId}`,
    {
      title: form.title,
      content: dehydratePostImages(form.content),
      freeType: FREE_TYPE_MAP[form.type] ?? "DAILY",
      industry: industry,
      fileIds: form.fileIds || [],
    });
};

export const deleteFreePost = (postId, memberId) =>
  communityApi.delete(`/free-posts/${postId}`, { params: { memberId } });

export const toggleFreePostLike = (postId) =>
  communityApi.post(`/cpost-likes/${postId}`)

export const getMyFreePosts = (params) =>
  communityApi.get("/free-posts/my", { params });
