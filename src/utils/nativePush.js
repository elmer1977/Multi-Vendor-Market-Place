import axios from "axios";
import { server } from "../server";

const PENDING_NOTIFICATION_PATH_KEY = "pending_native_notification_path";
let activeAuthType = null;
let listenersRegistered = false;
let initializationScheduled = false;
let messagingReady = false;

export const getNotificationPath = (message) => {
  const url = message?.data?.url || message?.url;
  if (typeof url !== "string") {
    return null;
  }

  const path = url.startsWith("#") ? url.slice(1) : url;
  if (
    !path.startsWith("/") ||
    path.startsWith("//") ||
    !/^\/(?:user\/)?order\/[a-zA-Z0-9_-]+$/.test(path)
  ) {
    return null;
  }

  return path;
};

export const getPendingNotificationPath = () =>
  window.localStorage.getItem(PENDING_NOTIFICATION_PATH_KEY);

export const clearPendingNotificationPath = () =>
  window.localStorage.removeItem(PENDING_NOTIFICATION_PATH_KEY);

const getMessagingPlugin = () =>
  window.cordova && window.FirebasexMessaging
    ? window.FirebasexMessaging
    : null;

const registerToken = (token) => {
  if (!activeAuthType || typeof token !== "string" || !token.trim()) {
    return;
  }

  axios
    .post(
      `${server}/${activeAuthType}/mobile-push-token`,
      { token },
      { withCredentials: true }
    )
    .catch((error) => {
      console.error("FCM token registration failed", error);
    });
};

const navigateFromNotification = (message) => {
  if (!message?.tap) {
    return;
  }

  const path = getNotificationPath(message);
  if (!path) {
    return;
  }

  window.localStorage.setItem(PENDING_NOTIFICATION_PATH_KEY, path);
  window.dispatchEvent(new Event("native-notification-route"));
};

const handleMessageReceived = (message) => {
  window.dispatchEvent(new Event("native-notification-received"));
  navigateFromNotification(message);
};

const requestPermissionAndRegister = (messaging) => {
  if (!activeAuthType) {
    return;
  }

  messaging.grantPermission(
    (granted) => {
      if (!granted) {
        return;
      }
      messaging.getToken(
        registerToken,
        (error) => console.error("FCM token retrieval failed", error)
      );
    },
    (error) => console.error("FCM permission request failed", error)
  );
};

const initializeMessaging = () => {
  const messaging = getMessagingPlugin();
  if (!messaging) {
    console.error("Cordova Firebase Messaging plugin is not available");
    return;
  }

  if (!listenersRegistered) {
    messaging.onTokenRefresh(
      registerToken,
      (error) => console.error("FCM token refresh failed", error)
    );
    messaging.onMessageReceived(
      handleMessageReceived,
      (error) => console.error("FCM message handling failed", error)
    );
    listenersRegistered = true;
  }

  messagingReady = true;
  requestPermissionAndRegister(messaging);
};

export const initializeNativePushListeners = () => {
  if (!window.cordova || initializationScheduled) {
    return;
  }

  initializationScheduled = true;
  if (window.__cordovaDeviceReady) {
    initializeMessaging();
  } else {
    document.addEventListener("deviceready", initializeMessaging, {
      once: true,
    });
  }
};

export const registerNativePush = (authType) => {
  const messaging = getMessagingPlugin();
  if (!messaging) {
    return;
  }

  activeAuthType = authType;
  if (messagingReady) {
    requestPermissionAndRegister(messaging);
  } else {
    initializeNativePushListeners();
  }
};

export const unregisterNativePush = async (authType) => {
  const messaging = getMessagingPlugin();
  activeAuthType = null;
  if (!messaging) {
    return;
  }

  const token = await new Promise((resolve, reject) => {
    messaging.getToken(resolve, reject);
  });
  if (typeof token !== "string" || !token.trim()) {
    return;
  }

  await axios.delete(`${server}/${authType}/mobile-push-token`, {
    data: { token },
    withCredentials: true,
  });
};
