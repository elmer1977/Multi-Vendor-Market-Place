import axios from "axios";
import { server } from "../server";

export const getNotificationReadId = (notification) =>
  notification.eventId
    ? `${notification.eventId}`
    : `${notification._id}:${notification.status}:${notification.statusUpdatedAt || notification.createdAt || ""}`;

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

export const mergeNotificationReadIds = (...idLists) => [
  ...new Set(
    idLists
      .flatMap((ids) => (Array.isArray(ids) ? ids : []))
      .filter((id) => typeof id === "string")
  ),
];

export const syncReadNotificationIds = async (
  accountType,
  storageKey
) => {
  const localIds = loadReadNotificationIds(storageKey);
  if (!accountType || !storageKey) {
    return localIds;
  }

  try {
    const { data } = await axios.get(
      `${server}/${accountType}/notification-read-ids`,
      { withCredentials: true }
    );
    const serverIds = Array.isArray(data?.readNotificationIds)
      ? data.readNotificationIds
      : [];
    const mergedIds = mergeNotificationReadIds(localIds, serverIds);
    localStorage.setItem(storageKey, JSON.stringify(mergedIds));

    if (mergedIds.length > 0) {
      await axios.put(
        `${server}/${accountType}/notification-read-ids`,
        { readNotificationIds: mergedIds },
        { withCredentials: true }
      );
    }
    return mergedIds;
  } catch (error) {
    console.warn("Could not sync notification read state", error);
    return localIds;
  }
};

export const saveReadNotificationIdsToServer = async (
  accountType,
  readIds
) => {
  if (!accountType || !Array.isArray(readIds)) {
    return;
  }

  try {
    await axios.put(
      `${server}/${accountType}/notification-read-ids`,
      { readNotificationIds: readIds },
      { withCredentials: true }
    );
  } catch (error) {
    console.warn("Could not save notification read state", error);
  }
};
