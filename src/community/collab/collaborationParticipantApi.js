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

export const getSentApplications = (businessId, page = 0, size = 10) =>
  communityApi.get("/collaboration-participants/sent", { params: { businessId, page, size } });

export const getReceivedApplications = (businessId, page = 0, size = 10) =>
  communityApi.get("/collaboration-participants/received", { params: { businessId, page, size } });
