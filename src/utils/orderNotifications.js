export const ORDER_NOTIFICATION_REFRESH_INTERVAL_MS = 5_000;

export const sortOrderNotifications = (orders = []) =>
  [...orders].sort((a, b) => {
    const timeA = Date.parse(a.statusUpdatedAt || a.createdAt || 0) || 0;
    const timeB = Date.parse(b.statusUpdatedAt || b.createdAt || 0) || 0;
    return timeB - timeA;
  });

export const buildOrderNotifications = (orders = [], audience) =>
  sortOrderNotifications(
    (orders || []).flatMap((order) => {
      const history = Array.isArray(order.notificationHistory)
        ? order.notificationHistory.filter(
            (event) =>
              !audience ||
              event.audience === audience ||
              !event.audience
          )
        : [];

      const historyNotifications = history.map((event) => ({
        _id: String(order._id),
        eventId: event.eventId,
        status: event.status,
        title: event.title,
        body: event.body,
        createdAt: event.createdAt,
        statusUpdatedAt: event.createdAt,
      }));

      const hasCurrentStatus = historyNotifications.some(
        (event) => event.status === order.status
      );
      if (historyNotifications.length === 0 || !hasCurrentStatus) {
        historyNotifications.push({
          _id: String(order._id),
          status: order.status,
          title:
            audience === "seller"
              ? "Order update"
              : "Order status updated",
          body: `Order ${order._id}: ${order.status}`,
          createdAt: order.statusUpdatedAt || order.createdAt,
          statusUpdatedAt: order.statusUpdatedAt || order.createdAt,
        });
      }

      return historyNotifications;
    })
  );

export const getCustomerOrderNotifications = (orders = []) =>
  buildOrderNotifications(orders, "customer").filter(
    (notification) => notification.status !== "Pending"
  );
