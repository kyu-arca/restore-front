import communityApi from "../communityApi";

export const applyCollaboration = (collaborationId, message, businessId) =>
  communityApi.post(
    "/collaboration-participants",
    { collaborationId, message },
    { params: { businessId } },
  );

export const cancelCollaborationApplication = (applicationId) =>
  communityApi.post(`/collaboration-participants/${applicationId}/cancel`);

export const decideCollaborationApplication = (applicationId, decision) =>
  communityApi.post("/collaboration-participants/decide", { applicationId, decision });

export const getSentApplications = (page = 0, size = 10) =>
  communityApi.get("/collaboration-participants/sent", { params: { page, size } });

export const getReceivedApplications = (page = 0, size = 10) =>
  communityApi.get("/collaboration-participants/received", { params: { page, size } });
