jest.mock("axios", () => ({
  __esModule: true,
  default: {
    post: jest.fn(),
    delete: jest.fn(),
  },
}));

describe("native push event handling", () => {
  const originalCordova = window.cordova;
  const originalMessaging = window.FirebasexMessaging;
  const originalDeviceReady = window.__cordovaDeviceReady;

  afterEach(() => {
    window.cordova = originalCordova;
    window.FirebasexMessaging = originalMessaging;
    window.__cordovaDeviceReady = originalDeviceReady;
    jest.resetModules();
  });

  it("notifies the bell to refresh when an FCM message arrives", () => {
    const messaging = {
      onTokenRefresh: jest.fn(),
      onMessageReceived: jest.fn(),
    };
    window.cordova = {};
    window.FirebasexMessaging = messaging;
    window.__cordovaDeviceReady = true;

    const refreshListener = jest.fn();
    window.addEventListener("native-notification-received", refreshListener);

    jest.resetModules();
    const { initializeNativePushListeners } = require("./nativePush");
    initializeNativePushListeners();

    const messageHandler = messaging.onMessageReceived.mock.calls[0][0];
    messageHandler({ data: { orderId: "order-1" } });

    expect(refreshListener).toHaveBeenCalledTimes(1);
    window.removeEventListener("native-notification-received", refreshListener);
  });
});
