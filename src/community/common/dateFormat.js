/**
 * 오늘 작성된 글은 상대 시간("방금 전"/"n분 전"/"n시간 전")으로,
 * 오늘이 지난 글은 "YYYY.M.D" 형식으로 표시합니다.
 */
export function formatRelativeDate(dateInput) {
  if (!dateInput) return "방금 전";

  const date = new Date(dateInput);
  const now = new Date();

  const isSameDay =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate();

  if (isSameDay) {
    const diffSec = Math.floor((now - date) / 1000);
    if (diffSec < 60) return "방금 전";

    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `${diffMin}분 전`;

    const diffHour = Math.floor(diffMin / 60);
    return `${diffHour}시간 전`;
  }

  return `${date.getFullYear()}.${date.getMonth() + 1}.${date.getDate()}`;
}
