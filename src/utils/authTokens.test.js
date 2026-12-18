jest.mock("axios", () => ({
  interceptors: {
    request: {
      use: jest.fn(),
    },
  },
}));

import {
  clearAllAuthTokens,
  reconcilePersistedAuth,
  saveSellerToken,
  saveUserToken,
} from "./authTokens";

beforeEach(() => {
  window.localStorage.clear();
});

test("seller sign-in clears customer auth and becomes the active account", () => {
  saveUserToken("customer-token");
  saveSellerToken("seller-token");

  expect(window.localStorage.getItem("auth_token")).toBeNull();
  expect(window.localStorage.getItem("seller_auth_token")).toBe(
    "seller-token"
  );
  expect(window.localStorage.getItem("active_auth_type")).toBe("shop");
});

test("customer sign-in clears seller auth and becomes the active account", () => {
  saveSellerToken("seller-token");
  saveUserToken("customer-token");

  expect(window.localStorage.getItem("seller_auth_token")).toBeNull();
  expect(window.localStorage.getItem("auth_token")).toBe("customer-token");
  expect(window.localStorage.getItem("active_auth_type")).toBe("user");
});

test("logout clears both account modes", () => {
  saveSellerToken("seller-token");
  window.localStorage.setItem("cartItems", '[{"_id":"stale"}]');
  window.localStorage.setItem("cartOwnerId", "seller");
  clearAllAuthTokens();

  expect(window.localStorage.getItem("auth_token")).toBeNull();
  expect(window.localStorage.getItem("seller_auth_token")).toBeNull();
  expect(window.localStorage.getItem("active_auth_type")).toBeNull();
  expect(window.localStorage.getItem("cartItems")).toBe("[]");
  expect(window.localStorage.getItem("cartOwnerId")).toBeNull();
});

test("startup reconciliation preserves only the marked active mode", () => {
  window.localStorage.setItem("auth_token", "old-customer-token");
  window.localStorage.setItem("seller_auth_token", "old-seller-token");
  window.localStorage.setItem("active_auth_type", "shop");

  reconcilePersistedAuth();

  expect(window.localStorage.getItem("auth_token")).toBeNull();
  expect(window.localStorage.getItem("seller_auth_token")).toBe(
    "old-seller-token"
  );
});
