import { initializeApp } from "firebase/app";
import { getMessaging, isSupported } from "firebase/messaging/sw";

import {
  getMissingFirebaseMessagingConfig,
  readFirebaseMessagingEnv,
} from "./firebase-config";

const firebaseMessagingConfig = readFirebaseMessagingEnv(import.meta.env);
const missingConfig = getMissingFirebaseMessagingConfig(
  firebaseMessagingConfig,
);

if (missingConfig.length === 0) {
  isSupported()
    .then((supported) => {
      if (!supported) return;

      const app = initializeApp(firebaseMessagingConfig.firebaseConfig);
      getMessaging(app);
    })
    .catch(() => {
      // FCM support checks can fail in restricted browser contexts.
    });
}
