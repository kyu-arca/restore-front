import CommonPagination from "../../common/Pagination";

export default function Pagination({ page, totalPages, onChange }) {
  return (
    <CommonPagination
      page={page}
      totalPages={totalPages}
      onChange={onChange}
      pageBase={0}
      ariaLabel="커뮤니티 목록 페이지 이동"
    />
  );
}
