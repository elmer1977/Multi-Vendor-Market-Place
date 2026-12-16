import { orderReducer } from "./order";

test("keeps loaded seller orders visible while refreshing in the background", () => {
  const state = {
    isLoading: false,
    orders: [{ _id: "existing-order" }],
  };

  const refreshedState = orderReducer(state, {
    type: "getAllOrdersShopRequest",
  });

  expect(refreshedState.isLoading).toBe(false);
  expect(refreshedState.orders).toEqual(state.orders);
});
