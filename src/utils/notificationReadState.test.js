import {
  getNotificationReadId,
  getUnreadNotifications,
  loadReadNotificationIds,
  persistReadNotification,
  persistReadNotifications,
} from "./notificationReadState";

describe("notification read state", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("keeps an opened notification read and counts a later status as new", () => {
    const storageKey = "read_user_notifications_customer-1";
    const openedNotification = {
      _id: "order-1",
      status: "Shipped",
    };

    persistReadNotification(
      storageKey,
      getNotificationReadId(openedNotification),
      []
    );

    const savedReadIds = loadReadNotificationIds(storageKey);
    expect(
      getUnreadNotifications([openedNotification], savedReadIds)
    ).toEqual([]);
    expect(
      getUnreadNotifications(
        [{ ...openedNotification, status: "Delivered" }],
        savedReadIds
      )
    ).toHaveLength(1);
  });

  it("marks all notifications read and keeps them read after reloading the saved state", () => {
    const storageKey = "read_user_notifications_customer-1";
    const notifications = [
      { _id: "order-1", status: "Shipped" },
      { _id: "order-2", status: "Delivered" },
    ];

    persistReadNotifications(
      storageKey,
      notifications.map(getNotificationReadId),
      []
    );

    expect(
      getUnreadNotifications(
        notifications,
        loadReadNotificationIds(storageKey)
      )
    ).toEqual([]);
  });
});
