export const getNotificationReadId = (notification) =>
  `${notification._id}:${notification.status}`;

export const getUnreadNotifications = (notifications, readIds) =>
  notifications.filter(
    (notification) => !readIds.includes(getNotificationReadId(notification))
  );

export const loadReadNotificationIds = (storageKey) => {
  const savedIds = JSON.parse(localStorage.getItem(storageKey) || "[]");
  return Array.isArray(savedIds)
    ? savedIds.filter((id) => typeof id === "string")
    : [];
};

export const persistReadNotification = (
  storageKey,
  notificationId,
  currentIds
) => {
  return persistReadNotifications(storageKey, [notificationId], currentIds);
};

export const persistReadNotifications = (
  storageKey,
  notificationIds,
  currentIds
) => {
  const nextIds = [
    ...new Set([
      ...loadReadNotificationIds(storageKey),
      ...currentIds,
      ...notificationIds,
    ]),
  ];
  localStorage.setItem(storageKey, JSON.stringify(nextIds));
  return nextIds;
};
