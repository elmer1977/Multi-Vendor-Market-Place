import { cartReducer } from "./cart";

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
