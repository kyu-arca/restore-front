import { useMemo, useRef, useState } from "react";
import { ReportButton } from "../common";
import { resolvePostImageUrl, sanitizeTextPostHtml } from "../common/postImageHtml";
import { getTradePostImageAccess } from "./tradeApi";
import { getTradeStatusClassName, getTradeStatusLabel } from "./tradeStatus";
import { AppIcon } from "../../atoms";

export default function TradeDetailPage({ post, nickname, onBack, onInquiry, liked, likeCount, onLike, onEdit, onDelete }) {
  const [refreshedImage, setRefreshedImage] = useState({
    postId: null,
    imageUrl: null,
  });
  const refreshingImage = useRef(false);
  const safeDescription = useMemo(
    () => sanitizeTextPostHtml(post?.description),
    [post?.description],
  );

  if (!post) return null;
  const isMine = post.owner === nickname;
  const rawImageUrl =
    refreshedImage.postId === post.id
      ? refreshedImage.imageUrl
      : post.image;
  const imageUrl = resolvePostImageUrl(rawImageUrl);

  const refreshImageAccess = async () => {
    if (refreshingImage.current) return;
    refreshingImage.current = true;
    try {
      const image = await getTradePostImageAccess(post.id);
      setRefreshedImage({ postId: post.id, imageUrl: image?.imageUrl ?? null });
    } catch (error) {
      console.error("거래글 이미지 URL 재발급 실패", error);
      setRefreshedImage({ postId: post.id, imageUrl: null });
    } finally {
      refreshingImage.current = false;
    }
  };

  return (
    <main className="community-detail-main">
      <article className="free-detail-page card">

        {/* 상단 네비 */}
        <div className="detail-page-head free-detail-actions-v87">
          <button type="button" className="community-detail-action-button is-back" onClick={onBack}>
            <AppIcon name="arrow_back" size={15} />
            <span>목록으로</span>
          </button>
          <div className="detail-page-head-right">
            {onEdit ? (
              <>
                <button type="button" className="community-detail-action-button is-edit" onClick={onEdit}>
                  <AppIcon name="edit" size={15} />
                  <span>수정</span>
                </button>
                <button type="button" className="community-detail-action-button is-danger" onClick={onDelete}>
                  <AppIcon name="delete" size={15} />
                  <span>삭제</span>
                </button>
              </>
            ) : (
              <>
                <ReportButton label="신고" targetType="POST" targetId={post.id} />
                <span className={`trade-status-badge trade-status-${getTradeStatusClassName(post)}`}>
                  {getTradeStatusLabel(post)}
                </span>
              </>
            )}
          </div>
        </div>

        {/* 게시판 라벨 */}
        <div className="free-detail-board-label">
          <span className={`trade-type-badge ${post.type}`}>{post.type}</span>
        </div>

        <h1 className="free-detail-title">{post.title}</h1>

        {/* 작성자 정보 */}
        <div className="free-detail-author-row">
          <div className="free-detail-author-avatar">
            {post.owner?.[0] ?? "U"}
          </div>
          <div className="free-detail-author-info">
            <div className="free-detail-author-name">
              <b>{post.owner}</b>
              <span className="free-detail-author-role">일반멤버</span>
            </div>
            <div className="free-detail-author-meta">
              <span>{post.business}</span>
              <span>·</span>
              <span>{post.place}</span>
            </div>
          </div>
        </div>

        {/* 날짜·조회 / 문의 수 */}
        <div className="free-detail-author-last-row">
          <div className="free-detail-author-last-left">
            <span>{post.createdAt ?? "방금 전"}</span>
            <span>·</span>
            <span>조회 {post.views ?? 0}</span>
          </div>
          <div className="free-detail-comment-count">
            <span className="material-symbols-outlined">chat_bubble_outline</span>
            문의 {post.inquiries ?? 0}
          </div>
        </div>

        <hr className="free-detail-divider" />

        {/* 거래 정보 + 이미지 */}
        <div className="trade-detail-body">
          <dl className="collab-detail-dl">
            <div><dt>거래 품목</dt><dd>{post.item}</dd></div>
            <div><dt>거래 수량</dt><dd>{post.quantity}</dd></div>
            <div><dt>희망 가격</dt><dd>{post.price}</dd></div>
            <div><dt>거래 지역</dt><dd>{post.place}</dd></div>
            <div><dt>거래 상태</dt><dd>{post.status}</dd></div>
            {post.type === "제공" && post.expirationDate && (
              <div><dt>유통기한</dt><dd>{post.expirationDate}</dd></div>
            )}
            {post.type === "요청" && post.requiredDate && (
              <div><dt>필요일자</dt><dd>{post.requiredDate}</dd></div>
            )}
          </dl>

          {imageUrl && imageUrl.trim() !== "" && (
            <div className="trade-detail-image-wrap">
              <img src={imageUrl} alt={post.title} className="trade-detail-image"
                onError={refreshImageAccess} />
            </div>
          )}
        </div>

        <div
          className="free-detail-content"
          role="region"
          aria-label="거래글 본문"
          dangerouslySetInnerHTML={{ __html: safeDescription }}
        />

        {/* 하단 푸터 */}
        <div className="free-detail-footer">
          <div className="free-detail-footer-left">
            <button
              type="button"
              className={`free-detail-like-btn ${liked ? "liked" : ""}`}
              onClick={onLike}
            >
              <span className="material-symbols-outlined">
                {liked ? "favorite" : "favorite_border"}
              </span>
              좋아요 {likeCount ?? 0}
            </button>
            <span className="free-detail-footer-comment">
              <span className="material-symbols-outlined">chat_bubble_outline</span>
              문의 {post.inquiries ?? 0}
            </span>
          </div>
          <div className="free-detail-footer-right">
            {isMine ? (
              <span className="collab-detail-mine-note">내가 작성한 글입니다.</span>
            ) : (
              <button
                className="primary collab-detail-inquiry-btn"
                onClick={() => onInquiry("재고거래", post)}
                type="button"
              >
                문의하기
              </button>
            )}
          </div>
        </div>

      </article>
    </main>
  );
}
