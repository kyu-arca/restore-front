import ky from "ky";

/**
 * @typedef {Object} ApiRequestContext
 * @property {boolean} [skipAuth]
 * @property {boolean} [skipAuthRefresh]
 * @property {boolean} [skipCsrf]
 */

/**
 * @typedef {Object} ApiRequestOptions
 * @property {Record<string, unknown>|URLSearchParams|string} [params]
 * @property {Record<string, unknown>|URLSearchParams|string} [searchParams]
 * @property {BodyInit|null} [body]
 * @property {FormData} [formData]
 * @property {unknown} [json]
 * @property {HeadersInit} [headers]
 * @property {ApiRequestContext} [context]
 * @property {AbortSignal} [signal]
 * @property {number|false} [timeout]
 * @property {boolean} [throwHttpErrors]
 * @property {RequestCredentials} [credentials]
 * @property {RequestCache} [cache]
 * @property {RequestMode} [mode]
 * @property {RequestRedirect} [redirect]
 * @property {unknown} [retry]
 * @property {unknown} [hooks]
 */

/**
 * @typedef {Object} ApiClientConfig
 * @property {string} [baseUrl]
 * @property {(input: RequestInfo|URL, init?: RequestInit) => Promise<Response>} [fetch]
 */

/**
 * @typedef {string|{accessToken?: string|null}|null|undefined} TokenInput
 */

/**
 * @typedef {Object} ApiClient
 * @property {(path: string, options?: ApiRequestOptions) => Promise<any>} get
 * @property {(path: string, options?: ApiRequestOptions) => Promise<Blob>} getBlob
 * @property {(path: string, bodyOrOptions?: unknown, options?: ApiRequestOptions) => Promise<any>} post
 * @property {(path: string, bodyOrOptions?: unknown, options?: ApiRequestOptions) => Promise<any>} put
 * @property {(path: string, bodyOrOptions?: unknown, options?: ApiRequestOptions) => Promise<any>} patch
 * @property {(path: string, options?: ApiRequestOptions) => Promise<any>} delete
 * @property {() => void} clearAccessToken
 * @property {() => string|null} getAccessToken
 * @property {() => Promise<string>} refreshAccessToken
 * @property {() => void} resetSession
 * @property {(tokenOrResponse: TokenInput) => string|null} setAccessToken
 */

const LOCAL_API_PORT = "8080";
const LOCAL_API_HOSTS = new Set(["localhost", "127.0.0.1"]);

function resolveApiBaseUrl(configuredBaseUrl) {
  const baseUrl = String(configuredBaseUrl || "").trim();
  if (baseUrl) {
    if (
      typeof window !== "undefined" &&
      !baseUrl.startsWith("/") &&
      LOCAL_API_HOSTS.has(window.location.hostname)
    ) {
      try {
        const url = new URL(baseUrl);
        if (LOCAL_API_HOSTS.has(url.hostname)) {
          url.hostname = window.location.hostname;
          return url.toString();
        }
      } catch {
        return baseUrl;
      }
    }
    return baseUrl;
  }

  if (
    typeof window === "undefined" ||
    !LOCAL_API_HOSTS.has(window.location.hostname)
  ) {
    return "";
  }

  return `${window.location.protocol}//${window.location.hostname}:${LOCAL_API_PORT}`;
}

const API_BASE_URL = resolveApiBaseUrl(import.meta.env?.VITE_API_BASE_URL);
const CSRF_COOKIE_NAME = "XSRF-TOKEN";
const CSRF_HEADER_NAME = "X-XSRF-TOKEN";
const CSRF_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);
const REQUEST_OPTION_KEYS = new Set([
  "body",
  "cache",
  "context",
  "credentials",
  "dispatch",
  "duplex",
  "fetch",
  "formData",
  "headers",
  "hooks",
  "integrity",
  "json",
  "keepalive",
  "method",
  "mode",
  "params",
  "parseJson",
  "prefixUrl",
  "redirect",
  "referrer",
  "referrerPolicy",
  "retry",
  "searchParams",
  "signal",
  "throwHttpErrors",
  "timeout",
  "window",
]);
const BODY_OPTION_KEYS = ["body", "formData", "json"];

function normalizeOptions(options = {}) {
  const { body, formData, json, params, ...kyOptions } = options || {};
  const bodyOptionCount = BODY_OPTION_KEYS.filter(
    (key) => options?.[key] !== undefined,
  ).length;

  if (bodyOptionCount > 1) {
    throw new Error(
      "Use only one of body, formData, or json for an API request body.",
    );
  }

  if (params !== undefined) {
    kyOptions.searchParams = params;
  }
  if (body !== undefined) {
    kyOptions.body = body;
  }
  if (formData !== undefined) {
    kyOptions.body = formData;
  }
  if (json !== undefined) {
    kyOptions.json = json;
  }
  return kyOptions;
}

function isPlainObject(value) {
  if (!value || typeof value !== "object") return false;
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

function hasOnlyRequestOptionKeys(value) {
  const keys = Object.keys(value);
  return keys.length > 0 && keys.every((key) => REQUEST_OPTION_KEYS.has(key));
}

function isUnifiedMutationOptions(value) {
  return isPlainObject(value) && hasOnlyRequestOptionKeys(value);
}

function isFormDataPayload(value) {
  return typeof FormData !== "undefined" && value instanceof FormData;
}

function normalizeMutationBody(body) {
  if (body === undefined) return {};
  if (isFormDataPayload(body)) return { formData: body };

  return { json: body };
}

function normalizeMutationOptions(bodyOrOptions, options) {
  if (options !== undefined) {
    return {
      ...normalizeMutationBody(bodyOrOptions),
      ...options,
    };
  }

  if (bodyOrOptions === undefined) return {};
  if (isUnifiedMutationOptions(bodyOrOptions)) return bodyOrOptions;

  return normalizeMutationBody(bodyOrOptions);
}

function needsCsrfToken(method) {
  return CSRF_METHODS.has(String(method || "GET").toUpperCase());
}

function readCookie(name) {
  if (typeof document === "undefined" || !document.cookie) {
    return null;
  }

  const encodedName = `${encodeURIComponent(name)}=`;
  const cookie = document.cookie
    .split("; ")
    .find((entry) => entry.startsWith(encodedName));

  if (!cookie) return null;

  return decodeURIComponent(cookie.slice(encodedName.length));
}

async function parseResponse(response) {
  if (response.status === 204) return null;

  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    return response.json();
  }

  return response.text();
}

function readAccessToken(tokenOrResponse) {
  if (typeof tokenOrResponse === "string") return tokenOrResponse;
  if (typeof tokenOrResponse?.accessToken === "string")
    return tokenOrResponse.accessToken;
  return null;
}

/**
 * @param {ApiClientConfig} [config]
 * @returns {ApiClient}
 */
export function createApiClient({ baseUrl = API_BASE_URL, fetch } = {}) {
  const prefix = String(baseUrl || "").replace(/\/+$/, "");
  let accessToken = null;
  let csrfToken = null;
  let refreshPromise = null;

  const kyOptions = {
    credentials: "include",
    retry: {
      limit: 1,
      statusCodes: [],
    },
  };

  if (prefix) {
    kyOptions.prefix = prefix;
  }

  if (fetch) {
    kyOptions.fetch = fetch;
  }

  const csrfClient = ky.create({
    ...kyOptions,
    retry: { limit: 0 },
  });

  async function ensureApiConfigured() {
    if (!prefix) {
      throw new Error(
        "API base URL is not configured. Mock data should be used instead.",
      );
    }
  }

  async function ensureCsrfToken() {
    await ensureApiConfigured();
    const cookieToken = readCookie(CSRF_COOKIE_NAME);
    if (cookieToken) {
      csrfToken = cookieToken;
      return csrfToken;
    }

    await csrfClient.get("auth/csrf");
    csrfToken = readCookie(CSRF_COOKIE_NAME);
    return csrfToken;
  }

  function setAccessToken(tokenOrResponse) {
    accessToken = readAccessToken(tokenOrResponse);
    return accessToken;
  }

  function getAccessToken() {
    return accessToken;
  }

  function clearAccessToken() {
    accessToken = null;
  }

  function resetSession() {
    accessToken = null;
    csrfToken = null;
    refreshPromise = null;
  }

  async function refreshAccessToken() {
    await ensureApiConfigured();
    if (refreshPromise) return refreshPromise;

    refreshPromise = client
      .post("auth/refresh", {
        context: { skipAuth: true, skipAuthRefresh: true },
      })
      .then(parseResponse)
      .then((tokenResponse) => {
        const token = setAccessToken(tokenResponse);
        if (!token) {
          throw new Error("Refresh response did not include an access token.");
        }
        return token;
      })
      .catch((error) => {
        clearAccessToken();
        throw error;
      })
      .finally(() => {
        refreshPromise = null;
      });

    return refreshPromise;
  }

  const client = ky.create({
    ...kyOptions,
    hooks: {
      beforeRequest: [
        async ({ request, options }) => {
          if (!options.context?.skipAuth && accessToken) {
            request.headers.set("Authorization", `Bearer ${accessToken}`);
          }

          if (needsCsrfToken(request.method) && !options.context?.skipCsrf) {
            const token = await ensureCsrfToken();
            if (token) {
              request.headers.set(CSRF_HEADER_NAME, token);
            }
          }
        },
      ],
      afterResponse: [
        async ({ request, response, options, retryCount }) => {
          if (
            response.status !== 401 ||
            retryCount > 0 ||
            options.context?.skipAuthRefresh
          ) {
            return;
          }

          const token = await refreshAccessToken();
          const headers = new Headers(request.headers);
          headers.set("Authorization", `Bearer ${token}`);

          return ky.retry({
            request: new Request(request, { headers }),
            code: "ACCESS_TOKEN_REFRESHED",
          });
        },
      ],
    },
  });

  async function requestResponse(path, options = {}) {
    await ensureApiConfigured();
    return client(
      String(path || "").replace(/^\/+/, ""),
      normalizeOptions(options),
    );
  }

  async function request(path, options = {}) {
    const response = await requestResponse(path, options);
    return parseResponse(response);
  }

  return {
    get: (path, options) => request(path, { method: "GET", ...options }),
    getBlob: async (path, options) =>
      (await requestResponse(path, { method: "GET", ...options })).blob(),
    post: (path, bodyOrOptions, options) =>
      request(path, {
        method: "POST",
        ...normalizeMutationOptions(bodyOrOptions, options),
      }),
    put: (path, bodyOrOptions, options) =>
      request(path, {
        method: "PUT",
        ...normalizeMutationOptions(bodyOrOptions, options),
      }),
    patch: (path, bodyOrOptions, options) =>
      request(path, {
        method: "PATCH",
        ...normalizeMutationOptions(bodyOrOptions, options),
      }),
    delete: (path, options) => request(path, { method: "DELETE", ...options }),
    clearAccessToken,
    getAccessToken,
    refreshAccessToken,
    resetSession,
    setAccessToken,
  };
}

/** @type {ApiClient} */
export const apiClient = createApiClient();

/**
 * @param {string} [path]
 * @returns {string}
 */
export function getApiUrl(path = "") {
  const normalizedPath = String(path || "").replace(/^\/+/, "");
  if (!API_BASE_URL) return `/${normalizedPath}`;
  return `${API_BASE_URL.replace(/\/+$/, "")}/${normalizedPath}`;
}

/**
 * @returns {boolean}
 */
export function isApiConnected() {
  return Boolean(API_BASE_URL);
}

/**
 * @param {TokenInput} tokenOrResponse
 * @returns {string|null}
 */
export function setAccessToken(tokenOrResponse) {
  return apiClient.setAccessToken(tokenOrResponse);
}

/**
 * @returns {string|null}
 */
export function getAccessToken() {
  return apiClient.getAccessToken();
}

/**
 * @returns {void}
 */
export function clearAccessToken() {
  return apiClient.clearAccessToken();
}

/**
 * @returns {Promise<string>}
 */
export function refreshAccessToken() {
  return apiClient.refreshAccessToken();
}

/**
 * @returns {void}
 */
export function resetApiSession() {
  return apiClient.resetSession();
}

export default apiClient;
