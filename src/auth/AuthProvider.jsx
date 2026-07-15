import { useCallback, useEffect, useMemo, useState } from "react";
import authApi from "@/landing/auth/authApi";
import { toBusinessViewModel } from "@/user/business/businessApi";
import {
  CHECKING_STATE,
  UNAUTHENTICATED_STATE,
  createAuthenticatedState,
  normalizeRole,
} from "@/auth/auth-state";
import { AuthContext } from "@/auth/auth-context";
import {
  resetPushRegistrationSession,
  syncCurrentUserPushRegistration,
} from "@/notifications/firebase-config";

const BUSINESS_ID_STORAGE_KEY = "restore-business-id";

function canUseStorage() {
  return typeof window !== "undefined" && Boolean(window.localStorage);
}

const LEGACY_DEMO_STORAGE_KEYS = [
  "restore-mock-login",
  "restore-mock-role",
  "restore-mock-provider",
  "restore-account-id",
  "restore-nickname",
  "restore-owner-email",
];

function clearLegacyDemoStorage() {
  if (!canUseStorage()) return;
  LEGACY_DEMO_STORAGE_KEYS.forEach((key) =>
    window.localStorage.removeItem(key),
  );
}

function readSelectedBusinessId() {
  if (!canUseStorage()) return "";
  const value = window.localStorage.getItem(BUSINESS_ID_STORAGE_KEY) || "";
  return /^\d+$/.test(value) ? value : "";
}

function normalizeMember(member) {
  if (!member) return member;
  const businesses = Array.isArray(member.businesses)
    ? member.businesses.map(toBusinessViewModel).filter((item) => item.id)
    : [];
  return {
    ...member,
    phone: member.phone || member.phoneNumber || "",
    marketingConsent: Boolean(member.marketingConsent),
    businesses,
  };
}

function persistCurrentBusiness(member) {
  if (!canUseStorage()) return;

  const businesses = Array.isArray(member?.businesses) ? member.businesses : [];
  if (!businesses.length) {
    window.localStorage.removeItem(BUSINESS_ID_STORAGE_KEY);
    return;
  }

  const selectedBusinessId = readSelectedBusinessId();
  const currentBusiness =
    businesses.find((item) => item.id === selectedBusinessId) ||
    businesses.find((item) => item.current) ||
    businesses.find((item) => item.representative) ||
    businesses[0];
  if (currentBusiness?.id) {
    window.localStorage.setItem(BUSINESS_ID_STORAGE_KEY, currentBusiness.id);
  }
}

async function loadCurrentMember() {
  const member = normalizeMember(
    await authApi.getCurrentMember(readSelectedBusinessId()),
  );
  persistCurrentBusiness(member);
  return member;
}

export function AuthProvider({ children }) {
  const [authState, setAuthState] = useState(CHECKING_STATE);
  const pushMemberId = authState.member?.memberId ?? authState.member?.id;

  const restoreSession = useCallback(async () => {
    clearLegacyDemoStorage();
    try {
      await authApi.refresh();
      const member = await loadCurrentMember();
      setAuthState(createAuthenticatedState(member));
    } catch {
      setAuthState(UNAUTHENTICATED_STATE);
    }
  }, []);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      restoreSession();
    }, 0);
    return () => window.clearTimeout(timeoutId);
  }, [restoreSession]);

  useEffect(() => {
    if (authState.status !== "authenticated" || !pushMemberId) {
      resetPushRegistrationSession();
      return;
    }

    void syncCurrentUserPushRegistration({ memberId: pushMemberId }).catch(
      (error) => {
        console.warn("Failed to register Firebase push notifications.", error);
      },
    );
  }, [authState.status, pushMemberId]);

  const login = useCallback(async (credentials) => {
    await authApi.login(credentials);
    clearLegacyDemoStorage();
    const member = await loadCurrentMember();
    const nextState = createAuthenticatedState(member);
    setAuthState(nextState);
    return nextState;
  }, []);

  const completeSocialLogin = useCallback(async () => {
    clearLegacyDemoStorage();
    await authApi.refresh();
    const member = await loadCurrentMember();
    const nextState = createAuthenticatedState(member);
    setAuthState(nextState);
    return nextState;
  }, []);

  const refreshMember = useCallback(async () => {
    const member = await loadCurrentMember();
    const nextState = createAuthenticatedState(member);
    setAuthState(nextState);
    return member;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } finally {
      resetPushRegistrationSession();
      clearLegacyDemoStorage();
      setAuthState(UNAUTHENTICATED_STATE);
    }
  }, []);

  const updateMember = useCallback((memberPatch) => {
    setAuthState((prev) => {
      if (prev.status !== "authenticated") return prev;
      const nextMember = { ...prev.member, ...memberPatch };
      return createAuthenticatedState(nextMember);
    });
  }, []);

  const value = useMemo(
    () => ({
      ...authState,
      isAuthenticated: authState.status === "authenticated",
      hasRole: (role) => authState.roles.includes(normalizeRole(role)),
      login,
      completeSocialLogin,
      refreshMember,
      logout,
      updateMember,
    }),
    [
      authState,
      completeSocialLogin,
      login,
      logout,
      refreshMember,
      updateMember,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
