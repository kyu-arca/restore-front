import { useEffect, useState } from "react";
import {
  getComments,
  createComment,
  deleteComment,
  toggleCommentLike,
} from "../free/commentApi";
import { formatRelativeDate } from "../common/dateFormat";

function toCommentItem(res) {
  return {
    id: res.commentId,
    author: res.authorNickname,
    business: res.authorBusinessName,
    text: res.content,
    createdAt: formatRelativeDate(res.createdAt),
    likes: res.likeCount ?? 0,
    isOwner: res.isOwner,
    isLiked: res.isLiked ?? false,
    isDeleted: res.isDeleted ?? false,
    replies: (res.replies ?? []).map(toCommentItem),
  };
}

export function useComments(postId, businessId) {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(false);

  const refetch = () => {
    if (!postId) return;
    setLoading(true);
    getComments(postId)
      .then((res) => setComments(res.map(toCommentItem)))
      .catch((error) => console.error("댓글 조회 실패", error))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const timerId = window.setTimeout(() => {
      refetch();
    }, 0);

    return () => window.clearTimeout(timerId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [postId]);

  const addComment = async (content) => {
    await createComment({ postId, content, parentCommentId: null }, businessId);
    refetch();
  };

  const addReply = async (parentCommentId, content) => {
    await createComment({ postId, content, parentCommentId }, businessId);
    refetch();
  };

  const removeComment = async (commentId) => {
    await deleteComment(commentId);
    refetch();
  };

  const toggleLike = async (commentId) => {
    await toggleCommentLike(commentId);
    refetch(); // isLiked, likeCount 둘 다 서버 값으로 최신화
  };

  return { comments, loading, addComment, addReply, removeComment, toggleLike };
}
