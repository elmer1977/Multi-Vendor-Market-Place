import {
  getNotificationReadId,
  getUnreadNotifications,
  loadReadNotificationIds,
  persistReadNotification,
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
});
