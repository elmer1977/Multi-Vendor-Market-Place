// Placeholder for Firebase push, not used in this project.
self.addEventListener("install", function (event) {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", function (event) {
  event.waitUntil(clients.claim());
});

self.addEventListener('push', function(event) {
  const data = event.data ? event.data.json() : { title: 'New Notification', body: 'You have a new message.' };
  const options = {
    body: data.body,
    icon: new URL('favicon.ico', self.registration.scope).href,
    badge: new URL('favicon.ico', self.registration.scope).href,
    data: {
      url:
        data.url ||
        data.data?.url ||
        data.notification?.click_action ||
        '/',
    },
  };
  event.waitUntil(self.registration.showNotification(data.title, options));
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