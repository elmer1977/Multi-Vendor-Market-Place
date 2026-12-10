self.addEventListener("install", function (event) {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", function (event) {
  event.waitUntil(clients.claim());
});

self.addEventListener("push", function (event) {
  let payload = { title: "New Notification", body: "You have a new notification." };

  if (event.data) {
    try {
      payload = event.data.json();
    } catch (error) {
      payload = { title: "New Notification", body: event.data.text() };
    }
  }

  const options = {
    body: payload.body,
    icon: new URL("favicon.ico", self.registration.scope).href,
    badge: new URL("favicon.ico", self.registration.scope).href,
    data: {
      url:
        payload.url ||
        payload.data?.url ||
        payload.notification?.click_action ||
        "/",
      orderId: payload.orderId,
    },
  };

  event.waitUntil(self.registration.showNotification(payload.title, options));
});

self.addEventListener("notificationclick", function (event) {
  event.notification.close();
  const scopeUrl = new URL(self.registration.scope);
  const requestedUrl = new URL(
    event.notification.data?.url || "/",
    scopeUrl
  );
  const basePath = scopeUrl.pathname.replace(/\/+$/, "");

  let route = requestedUrl.hash
    ? requestedUrl.hash.slice(1)
    : requestedUrl.pathname;
  if (!requestedUrl.hash && basePath && route.startsWith(`${basePath}/`)) {
    route = route.slice(basePath.length);
  } else if (!requestedUrl.hash && route === basePath) {
    route = "/";
  }
  if (requestedUrl.search) {
    route += requestedUrl.search;
  }

  const appUrl = new URL(scopeUrl.href);
  appUrl.hash = route.startsWith("/") ? route : `/${route}`;
  event.waitUntil(clients.openWindow(appUrl.href));
});
