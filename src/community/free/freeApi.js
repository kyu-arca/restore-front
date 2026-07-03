import api from "../communityApi";

const FREE_TYPE_MAP = {
  일상: "DAILY",
  질문: "QUESTION",
  정보공유: "INFO",
  후기: "REVIEW",
};

export const uploadFreePostImage = (file, memberId) => {
  const formData = new FormData();
  formData.append("file", file);
  return api.post("/free-posts/images", formData, {
    params: { memberId },
    headers: { "Content-Type": "multipart/form-data" },
  });
};

export const getFreePosts = (params) => api.get("/free-posts", { params });

export const getFreePost = (postId, memberId) =>
  api.get(`/free-posts/${postId}`, { params: { memberId } });

export const createFreePost = (form, memberId, businessId, industry, fileIds = []) =>
  api.post(
    "/free-posts",
    {
      title: form.title,
      content: form.content,
      freeType: FREE_TYPE_MAP[form.tag] ?? "DAILY",
      industry,
      fileIds,
    },
    { params: { memberId, businessId } }
  );

export const updateFreePost = (postId, form, memberId, industry, fileIds = []) =>
  api.put(
    `/free-posts/${postId}`,
    {
      title: form.title,
      content: form.content,
      freeType: FREE_TYPE_MAP[form.tag] ?? "DAILY",
      industry,
      fileIds,
    },
    { params: { memberId } }
  );

export const deleteFreePost = (postId, memberId) =>
  api.delete(`/free-posts/${postId}`, { params: { memberId } });
