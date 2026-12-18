import axios from "axios";

const USER_TOKEN_KEY = "auth_token";
const SELLER_TOKEN_KEY = "seller_auth_token";
const ACTIVE_AUTH_TYPE_KEY = "active_auth_type";

export const saveUserToken = (token) => {
  const previousActiveType = localStorage.getItem(ACTIVE_AUTH_TYPE_KEY);
  localStorage.setItem(USER_TOKEN_KEY, token);
  localStorage.removeItem(SELLER_TOKEN_KEY);
  localStorage.setItem(ACTIVE_AUTH_TYPE_KEY, "user");
  if (previousActiveType === "shop") {
    localStorage.setItem("cartItems", JSON.stringify([]));
    localStorage.removeItem("cartOwnerId");
  }
};

export const saveSellerToken = (token) => {
  localStorage.setItem(SELLER_TOKEN_KEY, token);
  localStorage.removeItem(USER_TOKEN_KEY);
  localStorage.setItem(ACTIVE_AUTH_TYPE_KEY, "shop");
  localStorage.setItem("cartItems", JSON.stringify([]));
  localStorage.removeItem("cartOwnerId");
};

export const clearUserToken = () => {
  localStorage.removeItem(USER_TOKEN_KEY);
  if (localStorage.getItem(ACTIVE_AUTH_TYPE_KEY) === "user") {
    localStorage.removeItem(ACTIVE_AUTH_TYPE_KEY);
  }
};

export const clearSellerToken = () => {
  localStorage.removeItem(SELLER_TOKEN_KEY);
  if (localStorage.getItem(ACTIVE_AUTH_TYPE_KEY) === "shop") {
    localStorage.removeItem(ACTIVE_AUTH_TYPE_KEY);
  }
};

export const clearAllAuthTokens = () => {
  localStorage.removeItem(USER_TOKEN_KEY);
  localStorage.removeItem(SELLER_TOKEN_KEY);
  localStorage.removeItem(ACTIVE_AUTH_TYPE_KEY);
  localStorage.setItem("cartItems", JSON.stringify([]));
  localStorage.removeItem("cartOwnerId");
};

export const reconcilePersistedAuth = () => {
  const userToken = localStorage.getItem(USER_TOKEN_KEY);
  const sellerToken = localStorage.getItem(SELLER_TOKEN_KEY);
  const activeAuthType = localStorage.getItem(ACTIVE_AUTH_TYPE_KEY);

  if (activeAuthType === "user") {
    localStorage.removeItem(SELLER_TOKEN_KEY);
  } else if (activeAuthType === "shop") {
    localStorage.removeItem(USER_TOKEN_KEY);
    localStorage.setItem("cartItems", JSON.stringify([]));
    localStorage.removeItem("cartOwnerId");
  } else if (userToken && sellerToken) {
    localStorage.removeItem(USER_TOKEN_KEY);
    localStorage.setItem(ACTIVE_AUTH_TYPE_KEY, "shop");
  } else if (sellerToken) {
    localStorage.setItem(ACTIVE_AUTH_TYPE_KEY, "shop");
  } else if (userToken) {
    localStorage.setItem(ACTIVE_AUTH_TYPE_KEY, "user");
  }
};

export const getActiveAuthType = () =>
  localStorage.getItem(ACTIVE_AUTH_TYPE_KEY);

axios.interceptors.request.use((config) => {
  const userToken = localStorage.getItem(USER_TOKEN_KEY);
  const sellerToken = localStorage.getItem(SELLER_TOKEN_KEY);

  if (userToken) {
    config.headers.Authorization = `Bearer ${userToken}`;
  }
  if (sellerToken) {
    config.headers["X-Seller-Token"] = sellerToken;
  }

  return config;
});
