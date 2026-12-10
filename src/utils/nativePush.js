import axios from "axios";
import { server } from "../server";

let activeAuthType = null;
let listenersRegistered = false;
let initializationScheduled = false;
let messagingReady = false;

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

  const url = message.data?.url || message.url;
  if (
    typeof url !== "string" ||
    (!url.startsWith("/") && !url.startsWith("#")) ||
    url.startsWith("//")
  ) {
    return;
  }

  window.location.hash = url.startsWith("#") ? url : `#${url}`;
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
      navigateFromNotification,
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
