import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "../../auth/auth-context.js";
import {
  readStorage,
  removeStorage,
  writeStorage,
} from "../../common/storage.js";

/**
 * @typedef {import("../../auth/auth-context.js").AuthBusiness} AuthBusiness
 * @typedef {import("../../auth/auth-context.js").AuthValue} AuthValue
 */

/**
 * @typedef {Object} CurrentBusinessSelection
 * @property {string} businessId
 * @property {AuthBusiness|null} currentBusiness
 */

/**
 * @typedef {Object} UseCurrentBusinessOptions
 * @property {AuthBusiness[]} [fallbackBusinesses]
 * @property {string|number} [fallbackBusinessId]
 * @property {string} [storageKey]
 */

/**
 * @typedef {Object} UseCurrentBusinessResult
 * @property {AuthValue} auth
 * @property {string} businessId
 * @property {AuthBusiness[]} businesses
 * @property {AuthBusiness|null} currentBusiness
 * @property {boolean} isRealUser
 * @property {(businessId: string|number|null|undefined) => AuthBusiness|null} selectBusiness
 * @property {string} selectedBusinessId
 * @property {(businessId: string|((previousBusinessId: string) => string)) => void} setSelectedBusinessId
 * @property {string} storedBusinessId
 */

export const BUSINESS_ID_STORAGE_KEY = "restore-business-id";
/** @type {AuthBusiness[]} */
const EMPTY_BUSINESSES = [];

/**
 * @param {string|number|null|undefined} left
 * @param {string|number|null|undefined} right
 * @returns {boolean}
 */
export function sameBusinessId(left, right) {
  return String(left ?? "") === String(right ?? "");
}

/**
 * @param {AuthBusiness[]} [businesses]
 * @param {string|number} [preferredBusinessId]
 * @returns {CurrentBusinessSelection}
 */
export function resolveCurrentBusiness(
  businesses = [],
  preferredBusinessId = "",
) {
  const businessList = Array.isArray(businesses) ? businesses : [];
  if (!businessList.length) {
    return { businessId: "", currentBusiness: null };
  }

  const selected =
    businessList.find((item) => sameBusinessId(item.id, preferredBusinessId)) ||
    businessList.find((item) => item.current) ||
    businessList.find((item) => item.representative) ||
    businessList[0];

  return {
    businessId: selected?.id ? String(selected.id) : "",
    currentBusiness: selected || null,
  };
}

/**
 * @param {UseCurrentBusinessOptions} [options]
 * @returns {UseCurrentBusinessResult}
 */
export default function useCurrentBusiness({
  fallbackBusinesses = EMPTY_BUSINESSES,
  fallbackBusinessId = "",
  storageKey = BUSINESS_ID_STORAGE_KEY,
} = {}) {
  const auth = useAuth();
  const isRealUser =
    auth.isAuthenticated && !auth.isMock && auth.hasRole("user");
  const businesses = useMemo(() => {
    if (isRealUser) {
      return Array.isArray(auth.member?.businesses)
        ? auth.member.businesses
        : EMPTY_BUSINESSES;
    }

    return Array.isArray(fallbackBusinesses)
      ? fallbackBusinesses
      : EMPTY_BUSINESSES;
  }, [auth.member?.businesses, fallbackBusinesses, isRealUser]);
  const [storedBusinessId, setStoredBusinessId] = useState(() =>
    readStorage(storageKey),
  );

  const { businessId, currentBusiness } = useMemo(
    () =>
      resolveCurrentBusiness(
        businesses,
        storedBusinessId || fallbackBusinessId,
      ),
    [businesses, fallbackBusinessId, storedBusinessId],
  );

  useEffect(() => {
    if (businessId) {
      writeStorage(storageKey, businessId);
    } else {
      removeStorage(storageKey);
    }
  }, [businessId, storageKey]);

  const selectBusiness = useCallback(
    (nextBusinessId) => {
      const nextBusiness = businesses.find((item) =>
        sameBusinessId(item.id, nextBusinessId),
      );
      if (!nextBusiness?.id) return null;

      const nextBusinessIdText = String(nextBusiness.id);
      setStoredBusinessId(nextBusinessIdText);
      writeStorage(storageKey, nextBusinessIdText);
      return nextBusiness;
    },
    [businesses, storageKey],
  );

  return {
    auth,
    businessId,
    businesses,
    currentBusiness,
    isRealUser,
    selectBusiness,
    selectedBusinessId: businessId,
    setSelectedBusinessId: setStoredBusinessId,
    storedBusinessId,
  };
}
