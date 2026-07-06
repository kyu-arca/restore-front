// 커뮤니티 화면에서 사용하는 게시판/거래/협업 더미데이터입니다.

export const tabItems = [
  ["all", "전체글"],
  ["free", "자유게시판"],
  ["trade", "재고거래게시판"],
  ["collab", "협업게시판"],
  ["applications", "내가 작성한 글 목록"],
  ["messages", "다이렉트 채팅방"],
];

export function uniquePostsById(posts) {
  const seen = new Set();
  return posts.filter((post) => {
    if (!post?.id || seen.has(post.id)) return false;
    seen.add(post.id);
    return true;
  });
}

export function ownedPostsWithFallback(posts, nickname) {
  const mine = posts.filter((post) => (post.owner || post.author) === nickname);
  return uniquePostsById(mine.length > 0 ? mine : posts.slice(0, 1));
}

export const myPostTabs = [
  ["posts", "작성글"],
  ["comments", "작성댓글"],
  ["commented", "댓글단 글"],
  ["liked", "좋아요한 글"],
];

export const ownedPostStatusOptions = {
  trade: ["모집 중", "예약 중", "거래 중", "완료", "취소"],
  collab: ["모집 중", "문의 중", "진행 중", "확정", "완료", "취소"],
};
