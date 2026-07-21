import CommonPagination from "../common/Pagination";

export default function Pagination({ totalPages = 3, ...props }) {
  return <CommonPagination totalPages={totalPages} {...props} />;
}
