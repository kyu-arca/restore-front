import api from "../communityApi";

export const getComments = (postId) => api.get("/comments", { params: { postId } });

export const createComment = (request, businessId) =>
  api.post("/comments", request, { params: { businessId } });

export const updateComment = (commentId, request) =>
  api.put(`/comments/${commentId}`, request);

export const deleteComment = (commentId) => api.delete(`/comments/${commentId}`);

export const toggleCommentLike = (commentId) => api.post(`/comments/${commentId}/like`);
