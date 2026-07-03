import communityApi from "../communityApi";

export const getComments = (postId, memberId) =>
  communityApi.get("/comments", { params: { postId, memberId } });

export const createComment = (request, memberId, businessId) =>
  communityApi.post("/comments", request, {
    params: { memberId, businessId },
  });

export const updateComment = (commentId, request, memberId) =>
  communityApi.put(`/comments/${commentId}`, request, {
    params: { memberId },
  });

export const deleteComment = (commentId, memberId) =>
  communityApi.delete(`/comments/${commentId}`, { params: { memberId } });
