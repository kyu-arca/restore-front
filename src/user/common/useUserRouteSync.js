import { useEffect } from "react";
import { getAppPageFromPath, getAppPathForPage, getAutoOpenOwnerMenus } from "../../common/internalRoutes";

export function getInitialUserPage(pathname, getFallbackPage) {
  return getAppPageFromPath(pathname) || getFallbackPage();
}

export default function useUserRouteSync({ location, navigate, page, setLedgerTab, setOpenMenu, setPage }) {
  useEffect(() => {
    const nextPage = getAppPageFromPath(location.pathname);
    if (!nextPage) {
      navigate(getAppPathForPage("dashboard"), { replace: true });
      return;
    }
    setPage((prev) => (prev === nextPage ? prev : nextPage));
  }, [location.pathname, navigate, setPage]);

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
