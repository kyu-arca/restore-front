import { useCallback, useEffect, useState } from "react";

export const PAGE_SIZE = 10;

/**
 * 자유/거래/협업 게시판의 "목록 + 페이징 + 검색" 공통 로직.
 * fetchFn: (params) => Promise<{ content, totalPages, totalElements }>
 * mapFn: (rawItem) => 화면에서 쓸 형태로 변환
 * searchParams: { businessId, region, keyword, sameBusiness, sameRegion }
 * refreshKey: 값이 바뀔 때마다 강제로 다시 조회 (글 등록/수정/삭제 후 사용)
 */
export function useBoardList({ enabled, fetchFn, mapFn, searchParams, refreshKey }) {
  const [posts, setPosts] = useState([]);
  const [totalPages, setTotalPages] = useState(0);
  const [total, setTotal] = useState(0);

  const searchParamsKey = JSON.stringify(searchParams);
  const [pagination, setPagination] = useState(() => ({
    searchParamsKey,
    page: 0,
  }));

  // 검색어/필터가 바뀐 렌더부터 조회 페이지를 0으로 간주
  const page = pagination.searchParamsKey === searchParamsKey ? pagination.page : 0;
  const setPage = useCallback((nextPage) => {
    setPagination((prev) => {
      const currentPage = prev.searchParamsKey === searchParamsKey ? prev.page : 0;
      return {
        searchParamsKey,
        page: typeof nextPage === "function" ? nextPage(currentPage) : nextPage,
      };
    });
  }, [searchParamsKey]);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    fetchFn({ ...searchParams, page, size: PAGE_SIZE, sort: "createdAt,desc" })
      .then((data) => {
        if (cancelled) return;
        setPosts(data.content.map(mapFn));
        setTotalPages(data.totalPages);
        setTotal(data.totalElements);
      })
      .catch((error) => console.error("목록 조회 실패", error));
    return () => { cancelled = true; };
  }, [enabled, page, searchParamsKey, refreshKey]);

  return { posts, page, setPage, totalPages, total };
}
