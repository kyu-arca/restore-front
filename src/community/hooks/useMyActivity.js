import { useEffect, useState } from "react";
import { getMyLikedPosts } from "../posts/myPostApi";
import { FREE_TYPE_LABEL } from "../free/freeApi";
import { getMyComments, getPostsCommentedByMe } from "../free/commentApi";
import { formatRelativeDate } from "../common/dateFormat";

const BOARD_TYPE_MAP = {
  FREE: "free",
  TRADE: "trade",
  COLLABORATION: "collab",
};

function toActivityPostItem(res) {
  return {
    id: res.postId,
    boardType: BOARD_TYPE_MAP[res.type] ?? "free",
    type: res.freeType ? (FREE_TYPE_LABEL[res.freeType] ?? res.freeType) : null,
    title: res.title,
    author: res.writer,
    createdAt: formatRelativeDate(res.createdAt),
    views: res.viewCount ?? 0,
    likes: res.likeCount ?? 0,
    comments: { length: res.commentCount ?? 0 },
  };
}

function toMyCommentItem(res) {
  return {
    id: res.postId,
    commentId: res.commentId,
    boardType: BOARD_TYPE_MAP[res.boardType] ?? "free",
    title: res.postTitle,
    author: res.authorNickname,
    createdAt: formatRelativeDate(res.createdAt),
    text: res.content,
    likes: res.likeCount ?? 0,
  };
}

export function useMyActivity(myPostTab) {
  const [myComments, setMyComments] = useState([]);
  const [myCommentedPosts, setMyCommentedPosts] = useState([]);
  const [myLikedPosts, setMyLikedPosts] = useState([]);

  useEffect(() => {
    if (myPostTab === "comments") {
      getMyComments()
        .then((res) => setMyComments(res.content.map(toMyCommentItem)))
        .catch((error) => console.error("작성 댓글 조회 실패", error));
    }
    if (myPostTab === "commented") {
      getPostsCommentedByMe()
        .then((res) => setMyCommentedPosts(res.content.map(toActivityPostItem)))
        .catch((error) => console.error("댓글단 글 조회 실패", error));
    }
    if (myPostTab === "liked") {
      getMyLikedPosts()
        .then((res) => setMyLikedPosts(res.content.map(toActivityPostItem)))
        .catch((error) => console.error("좋아요한 글 조회 실패", error));
    }
  }, [myPostTab]);

  return { myComments, myCommentedPosts, myLikedPosts };
}
