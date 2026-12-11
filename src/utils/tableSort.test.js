import { compareOrderStatuses } from "./tableSort";

test("sorts order statuses in workflow order and keeps cancellations last", () => {
  const statuses = [
    "Cancelled",
    "Refund Success",
    "Processing refund",
    "Delivered",
    "On the way",
    "Received",
    "Shipping",
    "Transferred to delivery partner",
    "Processing",
    "Pending",
    "Unknown",
  ];

  expect(statuses.sort(compareOrderStatuses)).toEqual([
    "Pending",
    "Processing",
    "Transferred to delivery partner",
    "Shipping",
    "Received",
    "On the way",
    "Delivered",
    "Processing refund",
    "Refund Success",
    "Unknown",
    "Cancelled",
  ]);
});
