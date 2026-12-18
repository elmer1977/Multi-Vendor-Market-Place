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
    jest.useRealTimers();
    jest.restoreAllMocks();
    jest.clearAllMocks();
    jest.resetModules();
  });

  it("notifies the bell to refresh when an FCM message arrives", () => {
    const messaging = {
      grantPermission: jest.fn((success) => success(true)),
      getToken: jest.fn(),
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

  it("requests notification permission on launch before account sign-in", () => {
    const messaging = {
      grantPermission: jest.fn((success) => success(true)),
      getToken: jest.fn(),
      onTokenRefresh: jest.fn(),
      onMessageReceived: jest.fn(),
    };
    window.cordova = {};
    window.FirebasexMessaging = messaging;
    window.__cordovaDeviceReady = true;

    jest.resetModules();
    const axiosMock = require("axios").default;
    const { initializeNativePushListeners } = require("./nativePush");
    initializeNativePushListeners();

    expect(messaging.grantPermission).toHaveBeenCalledTimes(1);
    expect(messaging.getToken).not.toHaveBeenCalled();
    expect(axiosMock.post).not.toHaveBeenCalled();
  });

  it("retries token registration after transient backend failures", async () => {
    jest.spyOn(console, "error").mockImplementation(() => {});
    const messaging = {
      grantPermission: jest.fn((success) => success(true)),
      getToken: jest.fn((success) => success("sample-fcm-token")),
      onTokenRefresh: jest.fn(),
      onMessageReceived: jest.fn(),
    };
    window.cordova = {};
    window.FirebasexMessaging = messaging;
    window.__cordovaDeviceReady = true;

    jest.resetModules();
    const axiosMock = require("axios").default;
    axiosMock.post
      .mockRejectedValueOnce(new Error("backend unavailable"))
      .mockResolvedValueOnce({ data: { success: true } });
    const { registerNativePush } = require("./nativePush");
    registerNativePush("user");

    await Promise.resolve();
    await Promise.resolve();
    expect(axiosMock.post).toHaveBeenCalledTimes(1);
    await new Promise((resolve) => setTimeout(resolve, 1100));

    expect(axiosMock.post).toHaveBeenCalledTimes(2);
    expect(axiosMock.post.mock.calls[1][0]).toContain(
      "/user/mobile-push-token"
    );
  });

  it("registers the customer token directly when Android permission is already granted", () => {
    const messaging = {
      hasPermission: jest.fn((success) => success(true)),
      grantPermission: jest.fn(),
      getToken: jest.fn((success) => success("customer-fcm-token")),
      onTokenRefresh: jest.fn(),
      onMessageReceived: jest.fn(),
    };
    window.cordova = {};
    window.FirebasexMessaging = messaging;
    window.__cordovaDeviceReady = true;

    jest.resetModules();
    const axiosMock = require("axios").default;
    const { registerNativePush } = require("./nativePush");
    registerNativePush("user");

    expect(messaging.hasPermission).toHaveBeenCalledTimes(1);
    expect(messaging.grantPermission).not.toHaveBeenCalled();
    expect(messaging.getToken).toHaveBeenCalledTimes(1);
    expect(axiosMock.post).toHaveBeenCalledWith(
      expect.stringContaining("/user/mobile-push-token"),
      { token: "customer-fcm-token" },
      { withCredentials: true }
    );
  });

  it("registers the seller token directly when Android permission is already granted", () => {
    const messaging = {
      hasPermission: jest.fn((success) => success(true)),
      grantPermission: jest.fn(),
      getToken: jest.fn((success) => success("seller-fcm-token")),
      onTokenRefresh: jest.fn(),
      onMessageReceived: jest.fn(),
    };
    window.cordova = {};
    window.FirebasexMessaging = messaging;
    window.__cordovaDeviceReady = true;

    jest.resetModules();
    const axiosMock = require("axios").default;
    const { registerNativePush } = require("./nativePush");
    registerNativePush("shop");

    expect(messaging.hasPermission).toHaveBeenCalledTimes(1);
    expect(messaging.grantPermission).not.toHaveBeenCalled();
    expect(messaging.getToken).toHaveBeenCalledTimes(1);
    expect(axiosMock.post).toHaveBeenCalledWith(
      expect.stringContaining("/shop/mobile-push-token"),
      { token: "seller-fcm-token" },
      { withCredentials: true }
    );
  });

  it("does not retry token registration for authentication errors", async () => {
    jest.useFakeTimers();
    jest.spyOn(console, "error").mockImplementation(() => {});
    const messaging = {
      grantPermission: jest.fn((success) => success(true)),
      getToken: jest.fn((success) => success("sample-fcm-token")),
      onTokenRefresh: jest.fn(),
      onMessageReceived: jest.fn(),
    };
    window.cordova = {};
    window.FirebasexMessaging = messaging;
    window.__cordovaDeviceReady = true;

    jest.resetModules();
    const axiosMock = require("axios").default;
    axiosMock.post.mockRejectedValueOnce({
      response: { status: 401 },
    });
    const { registerNativePush } = require("./nativePush");
    registerNativePush("user");

    await Promise.resolve();
    await Promise.resolve();
    jest.advanceTimersByTime(30000);

    expect(axiosMock.post).toHaveBeenCalledTimes(1);
  });
});
