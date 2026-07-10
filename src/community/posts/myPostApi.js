import communityApi from "../communityApi";

export const getMyLikedPosts = (page = 0, size = 10) =>
  communityApi.get("/cpost-likes/my", { params: { page, size, sort: "createdAt,desc" } });
