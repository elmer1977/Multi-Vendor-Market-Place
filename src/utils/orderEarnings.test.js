import { getCompletedOrderEarnings } from "./orderEarnings";

describe("getCompletedOrderEarnings", () => {
  it("sums delivered order prices without deducting a service charge", () => {
    const orders = [
      { status: "Delivered", totalPrice: 100 },
      { status: "Delivered", totalPrice: 25.55 },
      { status: "Shipping", totalPrice: 50 },
    ];

    expect(getCompletedOrderEarnings(orders)).toBe(125.55);
  });
});
