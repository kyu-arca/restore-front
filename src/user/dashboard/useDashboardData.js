import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getDashboard, updateDashboardPreferences } from "./dashboardApi";
import { buildDashboardViewModel } from "./dashboardViewModel";

const EMPTY_PREFERENCES = Object.freeze({
  summaryCards: [],
  widgets: [],
});

function errorMessage(error, fallback) {
  return error instanceof Error && error.message ? error.message : fallback;
}

function copyPreferences(preferences) {
  return {
    summaryCards: Array.isArray(preferences?.summaryCards)
      ? [...preferences.summaryCards]
      : [],
    widgets: Array.isArray(preferences?.widgets)
      ? [...preferences.widgets]
      : [],
  };
}

export default function useDashboardData(businessId) {
  const requestIdRef = useRef(0);
  const [retryVersion, setRetryVersion] = useState(0);
  const [resource, setResource] = useState({
    businessId: null,
    raw: null,
    error: null,
    settled: true,
  });
  const [preferenceDraft, setPreferenceDraftState] =
    useState(EMPTY_PREFERENCES);
  const [savingPreferences, setSavingPreferences] = useState(false);
  const [preferenceError, setPreferenceError] = useState(null);

  useEffect(() => {
    if (!businessId) return undefined;

    const requestId = requestIdRef.current + 1;
    requestIdRef.current = requestId;

    getDashboard(businessId)
      .then((response) => {
        if (requestIdRef.current !== requestId) return;
        setResource({
          businessId,
          raw: response,
          error: null,
          settled: true,
        });
        setPreferenceDraftState(copyPreferences(response?.preferences));
        setPreferenceError(null);
      })
      .catch((error) => {
        if (requestIdRef.current !== requestId) return;
        setResource({
          businessId,
          raw: null,
          error: errorMessage(error, "대시보드를 불러오지 못했습니다."),
          settled: true,
        });
      });

    return () => {
      if (requestIdRef.current === requestId) requestIdRef.current += 1;
    };
  }, [businessId, retryVersion]);

  const isCurrentBusiness = resource.businessId === businessId;
  const rawDashboard = isCurrentBusiness ? resource.raw : null;
  const dashboard = useMemo(
    () => (rawDashboard ? buildDashboardViewModel(rawDashboard) : null),
    [rawDashboard],
  );
  const loading =
    Boolean(businessId) && (!isCurrentBusiness || !resource.settled);
  const error = isCurrentBusiness ? resource.error : null;

  const retry = useCallback(() => {
    if (!businessId) return;
    setResource((current) =>
      current.businessId === businessId
        ? { ...current, raw: null, error: null, settled: false }
        : current,
    );
    setRetryVersion((current) => current + 1);
  }, [businessId]);

  const setPreferenceDraft = useCallback((nextPreferences) => {
    setPreferenceDraftState((current) =>
      copyPreferences(
        typeof nextPreferences === "function"
          ? nextPreferences(current)
          : nextPreferences,
      ),
    );
    setPreferenceError(null);
  }, []);

  const savePreferences = useCallback(async () => {
    setSavingPreferences(true);
    setPreferenceError(null);
    try {
      const savedPreferences = await updateDashboardPreferences(
        copyPreferences(preferenceDraft),
      );
      const normalizedPreferences = copyPreferences(savedPreferences);
      setPreferenceDraftState(normalizedPreferences);
      setResource((current) =>
        current.businessId === businessId && current.raw
          ? {
              ...current,
              raw: { ...current.raw, preferences: normalizedPreferences },
            }
          : current,
      );
      return true;
    } catch (error) {
      setPreferenceError(
        errorMessage(error, "대시보드 설정을 저장하지 못했습니다."),
      );
      return false;
    } finally {
      setSavingPreferences(false);
    }
  }, [businessId, preferenceDraft]);

  return {
    dashboard,
    loading: businessId ? loading : false,
    error,
    retry,
    preferenceDraft,
    setPreferenceDraft,
    savingPreferences,
    preferenceError,
    savePreferences,
  };
}
