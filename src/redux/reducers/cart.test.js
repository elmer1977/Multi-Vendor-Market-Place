jest.mock("axios", () => ({
  get: jest.fn(),
  post: jest.fn(),
  put: jest.fn(),
  delete: jest.fn(),
}));
jest.mock("react-toastify", () => ({
  toast: { error: jest.fn(), success: jest.fn() },
}));

import { cartReducer } from "./cart";
import { canImportLocalCart } from "../actions/cart";

test("replaces local items when the shared cart is refreshed", () => {
  const state = { cart: [{ _id: "local-item" }] };
  const sharedCart = [{ _id: "shared-item" }];

  expect(
    cartReducer(state, { type: "syncCart", payload: sharedCart }).cart
  ).toEqual(sharedCart);
});

test("clears local cart state after successful checkout", () => {
  const state = { cart: [{ _id: "ordered-item" }] };

  expect(cartReducer(state, { type: "clearCart" }).cart).toEqual([]);
});

test("imports only guest carts, never stale account-owned cart caches", () => {
  expect(canImportLocalCart("guest", "customer-1")).toBe(true);
  expect(canImportLocalCart("customer-1", "customer-1")).toBe(false);
  expect(canImportLocalCart("customer-2", "customer-1")).toBe(false);
  expect(canImportLocalCart(null, "customer-1")).toBe(false);
});
