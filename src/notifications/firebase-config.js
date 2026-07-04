const REQUIRED_FIREBASE_CONFIG_FIELDS = [
  "apiKey",
  "projectId",
  "messagingSenderId",
  "appId",
];
const FCM_TOKEN_STORAGE_KEY = "restore-fcm-registration-tokens";

export const FOREGROUND_PUSH_MESSAGE_EVENT = "restore:foreground-push-message";

let currentMemberId = null;
let listenersReady = false;
const pendingTokenSyncs = new Map();

export function readFirebaseMessagingEnv(env) {
  return {
    firebaseConfig: {
      apiKey: env?.VITE_FIREBASE_API_KEY,
      authDomain: env?.VITE_FIREBASE_AUTH_DOMAIN,
      projectId: env?.VITE_FIREBASE_PROJECT_ID,
      storageBucket: env?.VITE_FIREBASE_STORAGE_BUCKET,
      messagingSenderId: env?.VITE_FIREBASE_MESSAGING_SENDER_ID,
      appId: env?.VITE_FIREBASE_APP_ID,
      measurementId: env?.VITE_FIREBASE_MEASUREMENT_ID,
    },
    vapidKey: env?.VITE_FIREBASE_VAPID_KEY,
  };
}

export function getMissingFirebaseMessagingConfig(config = {}) {
  const firebaseConfig = config.firebaseConfig || {};
  const missingFields = REQUIRED_FIREBASE_CONFIG_FIELDS.filter(
    (key) => !firebaseConfig[key],
  ).map((key) => `firebaseConfig.${key}`);

  if (!config.vapidKey) missingFields.push("vapidKey");
  return missingFields;
}

function readStoredTokens() {
  if (typeof localStorage === "undefined") return {};

  try {
    return JSON.parse(localStorage.getItem(FCM_TOKEN_STORAGE_KEY) || "{}") || {};
  } catch {
    return {};
  }
}

function writeStoredToken(memberId, token) {
  if (typeof localStorage === "undefined") return;

  const storedTokens = readStoredTokens();
  storedTokens[memberId] = token;
  localStorage.setItem(FCM_TOKEN_STORAGE_KEY, JSON.stringify(storedTokens));
}

async function syncFcmToken(apiClient, token) {
  if (!currentMemberId || !token) return;

  const memberId = currentMemberId;
  if (readStoredTokens()[memberId] === token) return;

  const syncKey = `${memberId}:${token}`;
  if (pendingTokenSyncs.has(syncKey)) return pendingTokenSyncs.get(syncKey);

  const syncPromise = apiClient
    .put("/members/me/fid", { fid: token })
    .then(() => writeStoredToken(memberId, token))
    .finally(() => pendingTokenSyncs.delete(syncKey));

  pendingTokenSyncs.set(syncKey, syncPromise);
  return syncPromise;
}

export function getServiceWorkerUrl(env = import.meta.env) {
  return env?.DEV
    ? "/src/notifications/firebase-messaging-sw.js"
    : "/firebase-messaging-sw.js";
}

export function getServiceWorkerRegistrationOptions(env = import.meta.env) {
  const options = { type: "module" };
  if (env?.DEV) {
    options.scope = "/";
  }
  return options;
}

export async function waitForActiveServiceWorkerRegistration(
  registration,
  timeoutMs = 10000,
) {
  if (registration?.active) return registration;

  const worker = registration?.installing || registration?.waiting;
  if (worker) {
    return new Promise((resolve, reject) => {
      let timeoutId;
      const cleanup = () => {
        if (timeoutId) globalThis.clearTimeout(timeoutId);
        worker.removeEventListener?.("statechange", handleStateChange);
      };
      const handleStateChange = () => {
        if (worker.state === "activated") {
          cleanup();
          resolve(registration);
        }
        if (worker.state === "redundant") {
          cleanup();
          reject(new Error("Firebase service worker became redundant."));
        }
      };

      timeoutId = globalThis.setTimeout(() => {
        cleanup();
        reject(new Error("Timed out waiting for Firebase service worker activation."));
      }, timeoutMs);
      worker.addEventListener("statechange", handleStateChange);
      handleStateChange();
    });
  }

  if (typeof navigator !== "undefined" && navigator.serviceWorker?.ready) {
    return navigator.serviceWorker.ready;
  }
  return registration;
}

async function getServiceWorkerRegistration() {
  if (typeof navigator === "undefined" || !navigator.serviceWorker) {
    throw new Error("Service workers are not supported in this browser.");
  }

  const registration = await navigator.serviceWorker.register(
    getServiceWorkerUrl(),
    getServiceWorkerRegistrationOptions(),
  );
  return waitForActiveServiceWorkerRegistration(registration);
}

function showForegroundNotification(payload) {
  const title = payload?.notification?.title;
  if (!title || typeof Notification === "undefined") return;
  if (Notification.permission !== "granted") return;

  new Notification(title, {
    body: payload?.notification?.body,
    data: payload?.data,
    icon: payload?.notification?.icon || "/favicon.png",
  });
}

function handleForegroundMessage(payload) {
  showForegroundNotification(payload);

  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent(FOREGROUND_PUSH_MESSAGE_EVENT, { detail: payload }),
    );
  }
}

function startMessagingListeners(firebaseMessaging, messaging) {
  if (listenersReady) return;

  firebaseMessaging.onMessage(messaging, handleForegroundMessage);
  listenersReady = true;
}

async function requestNotificationPermission() {
  if (typeof Notification === "undefined") return "unsupported";
  if (Notification.permission === "granted") return "granted";
  return Notification.requestPermission();
}

export async function syncCurrentUserPushRegistration(member) {
  const memberId = member?.memberId ?? member?.id;
  if (!memberId) return { status: "anonymous" };

  const config = readFirebaseMessagingEnv(import.meta.env);
  const missingConfig = getMissingFirebaseMessagingConfig(config);
  if (missingConfig.length > 0) {
    return { status: "missing-config", missingConfig };
  }

  const [{ default: apiClient }, firebaseApp, firebaseMessaging] =
    await Promise.all([
      import("../common/apiClient.js"),
      import("firebase/app"),
      import("firebase/messaging"),
    ]);

  if (!(await firebaseMessaging.isSupported())) {
    return { status: "unsupported" };
  }

  const permission = await requestNotificationPermission();
  if (permission !== "granted") {
    return { status: "permission-denied", permission };
  }

  currentMemberId = memberId;
  const app = firebaseApp.getApps().length
    ? firebaseApp.getApp()
    : firebaseApp.initializeApp(config.firebaseConfig);
  const messaging = firebaseMessaging.getMessaging(app);
  const serviceWorkerRegistration = await getServiceWorkerRegistration();

  startMessagingListeners(firebaseMessaging, messaging);

  const token = await firebaseMessaging.getToken(messaging, {
    vapidKey: config.vapidKey,
    serviceWorkerRegistration,
  });

  if (!token) {
    return { status: "token-unavailable" };
  }

  await syncFcmToken(apiClient, token);
  return { status: "registered" };
}

export function resetPushRegistrationSession() {
  currentMemberId = null;
}
