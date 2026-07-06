import { useEffect } from "react";
import {
  getAppPageFromPath,
  getAppPathForPage,
  getAutoOpenOwnerMenus,
  normalizeAppPageForUser,
} from "../../common/internalRoutes";

export function getInitialUserPage(pathname, getFallbackPage, options) {
  const page = getAppPageFromPath(pathname) || getFallbackPage();
  return normalizeAppPageForUser(page, options);
}

export default function useUserRouteSync({
  allowLegacyPlan = true,
  location,
  navigate,
  page,
  setLedgerTab,
  setOpenMenu,
  setPage,
}) {
  useEffect(() => {
    const routePage = getAppPageFromPath(location.pathname);
    if (!routePage) {
      navigate(getAppPathForPage("dashboard"), { replace: true });
      return;
    }

    const nextPage = normalizeAppPageForUser(routePage, { allowLegacyPlan });
    if (nextPage !== routePage) {
      navigate(getAppPathForPage(nextPage), { replace: true });
    }

    setPage((prev) => (prev === nextPage ? prev : nextPage));
  }, [allowLegacyPlan, location.pathname, navigate, setPage]);

  useEffect(() => {
    const autoOpen = getAutoOpenOwnerMenus(page);
    setOpenMenu((prev) => ({
      ...prev,
      diagnosisPlan: prev.diagnosisPlan || autoOpen.diagnosisPlan,
      performance: prev.performance || autoOpen.performance,
      ledger: prev.ledger || autoOpen.ledger,
      inventory: prev.inventory || autoOpen.inventory,
      market: prev.market || autoOpen.market,
    }));

    if (page === "ledger-sales" || page === "sales-input") setLedgerTab("매출");
    if (page === "ledger-expense" || page === "expense-input") setLedgerTab("지출");
    if (page === "ledger-loss" || page === "loss-input") setLedgerTab("손실");
  }, [page, setLedgerTab, setOpenMenu]);
}
