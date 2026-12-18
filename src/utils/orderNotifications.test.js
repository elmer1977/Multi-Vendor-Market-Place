jest.mock("axios", () => ({
  post: jest.fn(),
  delete: jest.fn(),
}));

import { getNotificationPath } from "./nativePush";
import {
  getCustomerOrderNotifications,
  sortOrderNotifications,
} from "./orderNotifications";

test("extracts customer and seller order paths from notification payloads", () => {
  expect(
    getNotificationPath({ url: "/order/65a1" })
  ).toBe("/order/65a1");
  expect(
    getNotificationPath({ data: { url: "#/user/order/65b2" } })
  ).toBe("/user/order/65b2");
});

test("rejects notification URLs outside order detail routes", () => {
  expect(getNotificationPath({ url: "https://example.com/order/65a1" })).toBeNull();
  expect(getNotificationPath({ url: "//example.com/order/65a1" })).toBeNull();
  expect(getNotificationPath({ url: "/dashboard" })).toBeNull();
});

test("sorts recent status updates before older order notifications", () => {
  const sorted = sortOrderNotifications([
    { _id: "old-order", createdAt: "2026-12-10T00:00:00Z" },
    {
      _id: "recent-update",
      createdAt: "2026-12-01T00:00:00Z",
      statusUpdatedAt: "2026-12-12T00:00:00Z",
    },
  ]);

  expect(sorted.map((order) => order._id)).toEqual([
    "recent-update",
    "old-order",
  ]);
});

test("customer bell includes processing and cancelled orders, but not pending orders", () => {
  const notifications = getCustomerOrderNotifications([
    { _id: "pending", status: "Pending" },
    { _id: "processing", status: "Processing" },
    { _id: "cancelled", status: "Cancelled" },
    { _id: "shipped", status: "Shipping" },
  ]);

  expect(notifications.map((order) => order._id)).toEqual([
    "processing",
    "cancelled",
    "shipped",
  ]);
});
