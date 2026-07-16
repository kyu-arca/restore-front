const trimSlashes = (value = "") => String(value).replace(/^\/+|\/+$/g, "");
const getTail = (pathname = "", base = "") => {
  const normalizedPath = `/${trimSlashes(pathname)}`;
  const normalizedBase = `/${trimSlashes(base)}`;
  if (normalizedPath === normalizedBase) return "";
  if (!normalizedPath.startsWith(`${normalizedBase}/`)) return "";
  return trimSlashes(normalizedPath.slice(normalizedBase.length));
};

const APP_PAGE_TO_SLUG = {
  dashboard: "dashboard",
  "diagnosis-start": "diagnosis",
  "diagnosis-history": "diagnosis-history",
  "diagnosis-loading": "diagnosis-loading",
  "diagnosis-result": "diagnosis-result",
  "diagnosis-history-detail": "diagnosis-history-detail",
  "plan-generate": "plan-generate",
  "plan-assign": "plan-assign",
  "plan-preview": "plan-preview",
  "plan-detail": "plan-detail",
  "plan-result": "plan-result",
  "plan-history": "plan-history",
  "plan-history-detail": "plan-history-detail",
  performance: "performance",
  "performance-result": "performance-result",
  "performance-loading": "performance-loading",
  "performance-history": "performance-history",
  "performance-detail": "performance-detail",
  "performance-history-detail": "performance-history-detail",
  market: "market",
  "market-history": "market-history",
  "market-detail": "market/detail",
  "business-list": "businesses",
  "business-register": "business-register",
  "business-detail": "business-detail",
  "ledger-main": "ledger",
  "ledger-sales": "ledger-sales",
  "ledger-expense": "ledger-expense",
  "ledger-loss": "ledger-loss",
  "sales-input": "sales-input",
  "sales-mapping-review": "sales-mapping-review",
  "expense-input": "expense-input",
  "loss-input": "loss-input",
  "ledger-detail": "ledger-detail",
  "product-list": "products",
  "ingredient-list": "ingredients",
  "product-register": "product-register",
  "product-detail": "product-detail",
  "product-category": "product-category",
  "product-margin": "product-margin",
  "waste-list": "waste-list",
  "waste-register": "waste-register",
  "waste-stats": "waste-stats",
  points: "points",
  notifications: "notifications",
  mypage: "mypage",
  "account-profile": "mypage",
  "account-withdraw": "account-withdraw",
  "my-posts": "my-posts",
};

const LEGACY_PLAN_PAGE_REDIRECTS = {
  "plan-assign": "plan-detail",
  "plan-preview": "plan-detail",
  "plan-result": "performance",
};

export function normalizeAppPageForUser(page, { allowLegacyPlan = true } = {}) {
  if (!allowLegacyPlan && LEGACY_PLAN_PAGE_REDIRECTS[page]) {
    return LEGACY_PLAN_PAGE_REDIRECTS[page];
  }
  return page;
}

const APP_SLUG_TO_PAGE = Object.entries(APP_PAGE_TO_SLUG).reduce(
  (acc, [page, slug]) => {
    acc[slug] = page;
    acc[page] = page;
    return acc;
  },
  {
    "": "dashboard",
    app: "dashboard",
    diagnosis: "diagnosis-start",
    "ai-diagnosis": "diagnosis-start",
    "action-plan": "plan-generate",
    businesses: "business-list",
    business: "business-list",
    ledger: "ledger-main",
    products: "product-list",
    product: "product-list",
    point: "points",
    notification: "notifications",
    mypage: "account-profile",
    "my-page": "account-profile",
  },
);

export function getAppPageFromPath(pathname = "") {
  const [slug = "", subSlug = ""] = getTail(pathname, "/app").split("/");

  if (slug === "market" && subSlug === "detail") {
    return "market-detail";
  }

  return APP_SLUG_TO_PAGE[slug] || null;
}

export function getAppPathForPage(page = "dashboard") {
  const slug = APP_PAGE_TO_SLUG[page] || page || "dashboard";
  return `/app/${slug}`;
}

export function getAutoOpenOwnerMenus(page = "dashboard") {
  return {
    diagnosisPlan:
      page.startsWith("diagnosis") ||
      (page.startsWith("plan") && page !== "plan-result"),
    performance: page.startsWith("performance") || page === "plan-result",
    ledger:
      page.startsWith("ledger") ||
      page.startsWith("sales-") ||
      page.startsWith("expense-") ||
      page.startsWith("loss-"),
    inventory:
      page.startsWith("product") ||
      page.startsWith("ingredient") ||
      page.startsWith("waste"),
    market: page.startsWith("market"),
  };
}

const ADMIN_PAGE_TO_SLUG = {
  dashboard: "dashboard",
  members: "members",
  businesses: "businesses",
  diagnoses: "diagnoses",
  marketData: "market-data",
  points: "points",
  notices: "notices",
  benefits: "benefits",
  inquiries: "inquiries",
  board: "board",
};

const ADMIN_SLUG_TO_PAGE = Object.entries(ADMIN_PAGE_TO_SLUG).reduce(
  (acc, [page, slug]) => {
    acc[slug] = page;
    acc[page] = page;
    return acc;
  },
  {
    "": "dashboard",
    reports: "board",
    community: "board",
    diagnosis: "diagnoses",
    point: "points",
    market: "marketData",
    "market-data": "marketData",
  },
);

export function getAdminPageFromPath(pathname = "") {
  const [slug = ""] = getTail(pathname, "/admin").split("/");
  return ADMIN_SLUG_TO_PAGE[slug] || null;
}

export function getAdminPathForPage(page = "dashboard") {
  const slug = ADMIN_PAGE_TO_SLUG[page] || page || "dashboard";
  return `/admin/${slug}`;
}

const COMMUNITY_BOARD_ROUTES = new Set([
  "all",
  "popular",
  "free",
  "trade",
  "collab",
]);
const ACTIVITY_ROUTE_TO_TAB = {
  "my-posts": "free",
  "my-comments": "free",
  "my-commented": "free",
  "my-liked": "free",
};

export function getCommunityStateFromPath(pathname = "") {
  const [first = "", second = ""] = getTail(pathname, "/community").split("/");

  if (!first)
    return {
      activeTab: "free",
      writeMode: null,
      freeDetailId: null,
      expandedId: null,
      myPostTab: "free",
    };

  if (first === "write") {
    const mode = ["free", "trade", "collab"].includes(second) ? second : "free";
    return {
      activeTab: mode,
      writeMode: mode,
      freeDetailId: null,
      expandedId: null,
      myPostTab: "free",
    };
  }

  if (first === "messages" || first === "chat") {
    return {
      activeTab: "messages",
      writeMode: null,
      freeDetailId: null,
      expandedId: null,
      myPostTab: "free",
    };
  }

  if (first === "posts") {
    const myPostTab = ["free", "trade", "collab"].includes(second)
      ? second
      : "free";
    return {
      activeTab: "applications",
      writeMode: null,
      freeDetailId: null,
      expandedId: null,
      myPostTab,
    };
  }

  if (ACTIVITY_ROUTE_TO_TAB[first]) {
    return {
      activeTab: "applications",
      writeMode: null,
      freeDetailId: null,
      expandedId: null,
      myPostTab: ACTIVITY_ROUTE_TO_TAB[first],
    };
  }

  const normalizedBoard = first === "collaboration" ? "collab" : first;
  if (COMMUNITY_BOARD_ROUTES.has(normalizedBoard)) {
    return {
      activeTab: normalizedBoard,
      writeMode: null,
      freeDetailId: normalizedBoard === "free" && second ? second : null,
      expandedId:
        ["trade", "collab"].includes(normalizedBoard) && second ? second : null,
      myPostTab: "free",
    };
  }

  return null;
}

export function getCommunityPathForTab(tab = "free") {
  if (tab === "applications") return "/community/posts";
  if (tab === "messages") return "/community/messages";
  if (tab === "collaboration") return "/community/collab";
  return `/community/${tab || "free"}`;
}

export function getCommunityPathForActivity(tab = "free") {
  if (["trade", "collab"].includes(tab)) return `/community/posts/${tab}`;
  return "/community/posts";
}

export function getCommunityWritePath(mode = "free") {
  return `/community/write/${["free", "trade", "collab"].includes(mode) ? mode : "free"}`;
}
