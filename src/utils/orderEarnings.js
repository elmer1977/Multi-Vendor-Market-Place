export const getCompletedOrderEarnings = (orders) =>
  (Array.isArray(orders) ? orders : []).reduce((earnings, order) => {
    if (order.status !== "Delivered") return earnings;

    const totalPrice = Number(order.totalPrice);
    if (!Number.isFinite(totalPrice) || totalPrice < 0) return earnings;

    const totalCents = Math.round(totalPrice * 100);
    return earnings + totalCents / 100;
  }, 0);
