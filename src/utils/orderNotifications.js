export const ORDER_NOTIFICATION_REFRESH_INTERVAL_MS = 5_000;

export const sortOrderNotifications = (orders = []) =>
  [...orders].sort((a, b) => {
    const timeA = Date.parse(a.statusUpdatedAt || a.createdAt || 0) || 0;
    const timeB = Date.parse(b.statusUpdatedAt || b.createdAt || 0) || 0;
    return timeB - timeA;
  });

export const getCustomerOrderNotifications = (orders = []) =>
  sortOrderNotifications(orders.filter((order) => order.status !== "Pending"));
