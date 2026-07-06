import { readStorage, removeStorage, writeStorage } from "./storage";

export const AUTH_STORAGE_KEYS = {
  accessToken: "restore-access-token",
  accountId: "restore-account-id",
  businessId: "restore-business-id",
  mockLogin: "restore-mock-login",
  mockProvider: "restore-mock-provider",
  nickname: "restore-nickname",
  ownerEmail: "restore-owner-email",
  role: "restore-mock-role",
};

export function getAuthSession() {
  const accessToken = readStorage(AUTH_STORAGE_KEYS.accessToken);
  const role = readStorage(AUTH_STORAGE_KEYS.role);

  return {
    accessToken,
    accountId: readStorage(AUTH_STORAGE_KEYS.accountId),
    businessId: readStorage(AUTH_STORAGE_KEYS.businessId),
    isLoggedIn: Boolean(accessToken) || readStorage(AUTH_STORAGE_KEYS.mockLogin) === "true",
    nickname: readStorage(AUTH_STORAGE_KEYS.nickname),
    ownerEmail: readStorage(AUTH_STORAGE_KEYS.ownerEmail),
    provider: readStorage(AUTH_STORAGE_KEYS.mockProvider),
    role,
  };
}

export function hasRole(role) {
  const session = getAuthSession();
  return session.isLoggedIn && session.role === role;
}

export function setAuthSession({ accessToken, accountId, businessId, nickname, ownerEmail, provider, role }) {
  if (accessToken) writeStorage(AUTH_STORAGE_KEYS.accessToken, accessToken);
  if (accountId) writeStorage(AUTH_STORAGE_KEYS.accountId, accountId);
  if (businessId) writeStorage(AUTH_STORAGE_KEYS.businessId, businessId);
  if (nickname) writeStorage(AUTH_STORAGE_KEYS.nickname, nickname);
  if (ownerEmail) writeStorage(AUTH_STORAGE_KEYS.ownerEmail, ownerEmail);
  if (provider) writeStorage(AUTH_STORAGE_KEYS.mockProvider, provider);
  if (role) writeStorage(AUTH_STORAGE_KEYS.role, role);
  if (accessToken) {
    removeStorage(AUTH_STORAGE_KEYS.mockLogin);
  } else {
    writeStorage(AUTH_STORAGE_KEYS.mockLogin, "true");
  }
}

export function clearAuthSession() {
  Object.values(AUTH_STORAGE_KEYS).forEach(removeStorage);
}

export function setSelectedBusinessId(businessId) {
  writeStorage(AUTH_STORAGE_KEYS.businessId, businessId);
}

export function setSelectedAccount({ accountId, businessId, nickname, ownerEmail }) {
  if (accountId) writeStorage(AUTH_STORAGE_KEYS.accountId, accountId);
  if (businessId) writeStorage(AUTH_STORAGE_KEYS.businessId, businessId);
  if (nickname) writeStorage(AUTH_STORAGE_KEYS.nickname, nickname);
  if (ownerEmail) writeStorage(AUTH_STORAGE_KEYS.ownerEmail, ownerEmail);
}
