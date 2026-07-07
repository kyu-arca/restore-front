import { createContext, useContext } from "react";

/**
 * @typedef {"checking"|"authenticated"|"unauthenticated"} AuthStatus
 * @typedef {"user"|"admin"} AuthRole
 */

/**
 * @typedef {Object} AuthBusinessCoordinates
 * @property {number|string|null} [lat]
 * @property {number|string|null} [lng]
 */

/**
 * @typedef {Object} AuthBusiness
 * @property {string} [id]
 * @property {string|number} [businessId]
 * @property {string} [name]
 * @property {string} [registrationNumber]
 * @property {string} [openingDate]
 * @property {string} [category]
 * @property {string} [industryMajor]
 * @property {string} [industryMinor]
 * @property {string} [businessCategory]
 * @property {string} [businessCategoryCode]
 * @property {boolean} [representative]
 * @property {boolean} [current]
 * @property {string} [operationType]
 * @property {number|string|null} [employeeCount]
 * @property {string} [address]
 * @property {string} [legalDongCode]
 * @property {string} [administrativeDongCode]
 * @property {AuthBusinessCoordinates} [coordinates]
 * @property {string} [openTime]
 * @property {string} [closeTime]
 * @property {string[]} [operatingDays]
 * @property {string} [snsUrl]
 * @property {string} [status]
 */

/**
 * @typedef {Object} AuthMember
 * @property {string|number} [memberId]
 * @property {string|number} [id]
 * @property {string} [email]
 * @property {string} [nickname]
 * @property {string} [name]
 * @property {string} [phone]
 * @property {string} [phoneNumber]
 * @property {boolean} [marketingConsent]
 * @property {string} [status]
 * @property {"USER"|"ADMIN"|"user"|"admin"|string} [role]
 * @property {AuthBusiness[]} [businesses]
 */

/**
 * @typedef {Object} AuthSnapshot
 * @property {AuthStatus} status
 * @property {boolean} isMock
 * @property {AuthMember|null} member
 * @property {AuthRole|null} role
 * @property {AuthRole[]} roles
 */

/**
 * @typedef {Object} AuthLoginCredentials
 * @property {string} email
 * @property {string} password
 */

/**
 * @typedef {Object} AuthMockAccount
 * @property {"user"|"admin"|string} role
 * @property {string} [accountId]
 */

/**
 * @typedef {Object} AuthValue
 * @property {AuthStatus} status
 * @property {boolean} isAuthenticated
 * @property {boolean} isMock
 * @property {AuthMember|null} member
 * @property {AuthRole|null} role
 * @property {AuthRole[]} roles
 * @property {(role: AuthRole|string|null|undefined) => boolean} hasRole
 * @property {(credentials: AuthLoginCredentials) => Promise<AuthSnapshot>} login
 * @property {(account: AuthMockAccount) => AuthSnapshot} loginMock
 * @property {() => Promise<AuthSnapshot>} completeSocialLogin
 * @property {() => Promise<AuthMember|null>} refreshMember
 * @property {() => Promise<void>} logout
 * @property {(memberPatch: Partial<AuthMember>) => void} updateMember
 */

export const AuthContext = createContext(/** @type {AuthValue|null} */ (null));

/**
 * @returns {AuthValue}
 */
export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) {
    throw new Error("useAuth must be used within AuthProvider.");
  }
  return value;
}
