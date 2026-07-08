import { useCallback, useEffect, useMemo, useState } from "react";
import authApi from "@/landing/auth/authApi";
import { ownerAccountsSeed } from "@/user/business/businessMockData";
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

function clearMockStorage() {
  if (!canUseStorage()) return;
  window.localStorage.removeItem("restore-mock-login");
  window.localStorage.removeItem("restore-mock-role");
  window.localStorage.removeItem("restore-mock-provider");
  window.localStorage.removeItem("restore-account-id");
  window.localStorage.removeItem(BUSINESS_ID_STORAGE_KEY);
  window.localStorage.removeItem("restore-nickname");
  window.localStorage.removeItem("restore-owner-email");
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

function readMockState() {
  if (!canUseStorage()) return null;
  if (window.localStorage.getItem("restore-mock-login") !== "true") return null;

  const role = normalizeRole(window.localStorage.getItem("restore-mock-role"));
  const ownerId = window.localStorage.getItem("restore-account-id");
  const owner =
    ownerAccountsSeed.find((item) => item.id === ownerId) ||
    ownerAccountsSeed[0];

  return createAuthenticatedState(
    {
      memberId: role === "admin" ? "ADMIN" : owner.id,
      email: role === "admin" ? "admin" : owner.email,
      nickname:
        role === "admin"
          ? "관리자"
          : window.localStorage.getItem("restore-nickname") || owner.nickname,
      role: role === "admin" ? "ADMIN" : "USER",
      status: "ACTIVE",
    },
    { isMock: true, role },
  );
}

export function AuthProvider({ children }) {
  const [authState, setAuthState] = useState(
    () => readMockState() || CHECKING_STATE,
  );
  const pushMemberId = authState.member?.memberId ?? authState.member?.id;

  const restoreSession = useCallback(async () => {
    const mockState = readMockState();
    if (mockState) {
      setAuthState(mockState);
      return;
    }

    try {
      await authApi.refresh();
      const member = await loadCurrentMember();
      setAuthState(createAuthenticatedState(member));
    } catch {
      setAuthState(UNAUTHENTICATED_STATE);
    }
  }, []);

  useEffect(() => {
    if (readMockState()) return;
    const timeoutId = window.setTimeout(() => {
      restoreSession();
    }, 0);
    return () => window.clearTimeout(timeoutId);
  }, [restoreSession]);

  useEffect(() => {
    if (
      authState.status !== "authenticated" ||
      authState.isMock ||
      !pushMemberId
    ) {
      resetPushRegistrationSession();
      return;
    }

    void syncCurrentUserPushRegistration({ memberId: pushMemberId }).catch(
      (error) => {
        console.warn("Failed to register Firebase push notifications.", error);
      },
    );
  }, [authState.isMock, authState.status, pushMemberId]);

  const login = useCallback(async (credentials) => {
    await authApi.login(credentials);
    clearMockStorage();
    const member = await loadCurrentMember();
    const nextState = createAuthenticatedState(member);
    setAuthState(nextState);
    return nextState;
  }, []);

  const completeSocialLogin = useCallback(async () => {
    clearMockStorage();
    await authApi.refresh();
    const member = await loadCurrentMember();
    const nextState = createAuthenticatedState(member);
    setAuthState(nextState);
    return nextState;
  }, []);

  const refreshMember = useCallback(async () => {
    if (authState.isMock) {
      const mockState = readMockState() || UNAUTHENTICATED_STATE;
      setAuthState(mockState);
      return mockState.member;
    }

    const member = await loadCurrentMember();
    const nextState = createAuthenticatedState(member);
    setAuthState(nextState);
    return member;
  }, [authState.isMock]);

  const loginMock = useCallback((account) => {
    if (!canUseStorage()) return UNAUTHENTICATED_STATE;

    window.localStorage.setItem("restore-mock-login", "true");
    window.localStorage.setItem("restore-mock-role", account.role);

    if (account.role === "user") {
      const owner =
        ownerAccountsSeed.find((item) => item.id === account.accountId) ||
        ownerAccountsSeed[0];
      window.localStorage.setItem("restore-account-id", owner.id);
      window.localStorage.setItem("restore-nickname", owner.nickname);
      window.localStorage.setItem("restore-owner-email", owner.email);
      window.localStorage.setItem(
        "restore-business-id",
        owner.defaultBusinessId,
      );
    }

    const nextState = readMockState() || UNAUTHENTICATED_STATE;
    setAuthState(nextState);
    return nextState;
  }, []);

  const logout = useCallback(async () => {
    const isMock = authState.isMock;
    try {
      if (!isMock) {
        await authApi.logout();
      }
    } finally {
      resetPushRegistrationSession();
      clearMockStorage();
      setAuthState(UNAUTHENTICATED_STATE);
    }
  }, [authState.isMock]);

  const updateMember = useCallback((memberPatch) => {
    setAuthState((prev) => {
      if (prev.status !== "authenticated") return prev;
      const nextMember = { ...prev.member, ...memberPatch };
      if (canUseStorage() && nextMember.nickname) {
        window.localStorage.setItem("restore-nickname", nextMember.nickname);
      }
      return createAuthenticatedState(nextMember, {
        isMock: prev.isMock,
        role: prev.role,
      });
    });
  }, []);

  const value = useMemo(
    () => ({
      ...authState,
      isAuthenticated: authState.status === "authenticated",
      hasRole: (role) => authState.roles.includes(normalizeRole(role)),
      login,
      loginMock,
      completeSocialLogin,
      refreshMember,
      logout,
      updateMember,
    }),
    [
      authState,
      completeSocialLogin,
      login,
      loginMock,
      logout,
      refreshMember,
      updateMember,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
