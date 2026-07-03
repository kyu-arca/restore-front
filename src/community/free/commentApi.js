import api from "../communityApi";

export const getComments = (postId, memberId) =>
  api.get("/comments", { params: { postId, memberId } });

export const createComment = (request, memberId, businessId) =>
  api.post("/comments", request, { params: { memberId, businessId } });

export const updateComment = (commentId, request, memberId) =>
  api.put(`/comments/${commentId}`, request, { params: { memberId } });

export const deleteComment = (commentId, memberId) =>
  api.delete(`/comments/${commentId}`, { params: { memberId } });
