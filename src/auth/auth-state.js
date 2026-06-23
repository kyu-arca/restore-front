export const UNAUTHENTICATED_STATE = {
  status: "unauthenticated",
  isMock: false,
  member: null,
  role: null,
  roles: [],
};

export const CHECKING_STATE = {
  ...UNAUTHENTICATED_STATE,
  status: "checking",
};

export function normalizeRole(role) {
  if (role === "ADMIN" || role === "admin") return "admin";
  if (role === "USER" || role === "user") return "user";
  return null;
}

export function getRouteForRole(role) {
  if (role === "admin") return "/admin";
  if (role === "user") return "/app";
  return "/login";
}

export function createAuthenticatedState(member, options = {}) {
  const role = normalizeRole(options.role || member?.role);

  return {
    status: "authenticated",
    isMock: Boolean(options.isMock),
    member,
    role,
    roles: role ? [role] : [],
  };
}
