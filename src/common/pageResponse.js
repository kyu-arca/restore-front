export function getPageContent(response) {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.content)) return response.content;
  return [];
}

export function getPageInfo(response) {
  const items = getPageContent(response);
  if (Array.isArray(response)) {
    return {
      page: 1,
      size: response.length,
      totalPages: 1,
      totalElements: response.length,
      first: true,
      last: true,
    };
  }

  const totalElements = Number(response?.totalElements ?? items.length);
  const totalPages = Math.max(1, Number(response?.totalPages ?? 1));
  const size = Number(response?.size ?? items.length);
  const zeroBasedPage = Number(response?.number ?? 0);

  return {
    page: zeroBasedPage + 1,
    size,
    totalPages,
    totalElements,
    first: Boolean(response?.first ?? zeroBasedPage === 0),
    last: Boolean(response?.last ?? zeroBasedPage + 1 >= totalPages),
  };
}

export function normalizePageResponse(response) {
  return {
    items: getPageContent(response),
    pageInfo: getPageInfo(response),
  };
}

export function toSpringPageParams(params = {}) {
  const next = {};
  Object.entries(params).forEach(([key, value]) => {
    if (value === "" || value === null || value === undefined || value === "all") {
      return;
    }
    if (key === "page") {
      next.page = Math.max(0, Number(value || 1) - 1);
      return;
    }
    next[key] = value;
  });
  return next;
}
