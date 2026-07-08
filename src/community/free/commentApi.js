import communityApi from "../communityApi";

export const getComments = (postId) => communityApi.get("/comments", { params: { postId } });

export const createComment = (request, businessId) =>
  communityApi.post("/comments", request, { params: { businessId } });

export const updateComment = (commentId, request) =>
  communityApi.put(`/comments/${commentId}`, request);

export const deleteComment = (commentId) => communityApi.delete(`/comments/${commentId}`);

export const toggleCommentLike = (commentId) => communityApi.post(`/comments/${commentId}/like`);

export const getMyComments = (page = 0, size = 10) =>
  communityApi.get("/comments/my", { params: { page, size, sort: "createdAt,desc" } });

export const getPostsCommentedByMe = (page = 0, size = 10) =>
  communityApi.get("/comments/my/posts", { params: { page, size, sort: "createdAt,desc" } });
