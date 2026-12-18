import axios from "axios";
import { toast } from "react-toastify";
import { server } from "../../server";

export const SHARED_CART_SYNC_INTERVAL_MS = 5_000;

let cartSyncVersion = 0;
let hasShownCartLoadError = false;

const applyCart = (dispatch, cart, userId, currentCart) => {
  if (JSON.stringify(currentCart || []) !== JSON.stringify(cart)) {
    dispatch({ type: "syncCart", payload: cart });
  }
  localStorage.setItem("cartItems", JSON.stringify(cart));
  localStorage.setItem("cartOwnerId", userId);
};

const getLocalCart = () => {
  try {
    const cart = JSON.parse(localStorage.getItem("cartItems") || "[]");
    return Array.isArray(cart) ? cart : [];
  } catch (error) {
    console.error("Unable to read the saved local cart", error);
    return [];
  }
};

export const canImportLocalCart = (localOwnerId, userId) =>
  Boolean(
    userId && localOwnerId === "guest"
  );

export const loadSharedCart = () => async (dispatch, getState) => {
  const user = getState().user;
  const userId = user?.isAuthenticated ? user.user?._id : null;
  if (!userId) {
    return;
  }

  const requestVersion = cartSyncVersion;
  try {
    const { data } = await axios.get(`${server}/user/cart`, {
      withCredentials: true,
    });
    let cart = data.cart || [];
    const localOwnerId = localStorage.getItem("cartOwnerId");
    const localCart = getLocalCart();

    if (
      requestVersion === cartSyncVersion &&
      cart.length === 0 &&
      localCart.length > 0 &&
      canImportLocalCart(localOwnerId, userId)
    ) {
      const importedCart = await axios.post(
        `${server}/user/cart/import`,
        { cart: localCart },
        { withCredentials: true }
      );
      cart = importedCart.data.cart || [];
    }

    if (
      requestVersion !== cartSyncVersion ||
      getState().user.user?._id !== userId
    ) {
      return;
    }

    applyCart(dispatch, cart, userId, getState().cart.cart);
    hasShownCartLoadError = false;
  } catch (error) {
    console.error("Unable to sync the shared cart", error);
    if (!hasShownCartLoadError) {
      toast.error(
        error.response?.data?.message || "Unable to sync your shared cart."
      );
      hasShownCartLoadError = true;
    }
  }
};

export const addTocart = (data) => async (dispatch, getState) => {
  const user = getState().user;
  if (user?.isAuthenticated && user.user?._id) {
    const mutationVersion = ++cartSyncVersion;
    try {
      const response = await axios.put(
        `${server}/user/cart/items`,
        { item: data },
        { withCredentials: true }
      );
      if (mutationVersion === cartSyncVersion) {
        applyCart(
          dispatch,
          response.data.cart || [],
          user.user._id,
          getState().cart.cart
        );
      }
      return data;
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to sync this cart update."
      );
      return null;
    }
  }

  dispatch({ type: "addToCart", payload: data });
  localStorage.setItem("cartItems", JSON.stringify(getState().cart.cart));
  localStorage.setItem("cartOwnerId", "guest");
  return data;
};

export const removeFromCart = (data) => async (dispatch, getState) => {
  const user = getState().user;
  if (user?.isAuthenticated && user.user?._id) {
    const mutationVersion = ++cartSyncVersion;
    try {
      const response = await axios.delete(
        `${server}/user/cart/items/${encodeURIComponent(data._id)}`,
        { withCredentials: true }
      );
      if (mutationVersion === cartSyncVersion) {
        applyCart(
          dispatch,
          response.data.cart || [],
          user.user._id,
          getState().cart.cart
        );
      }
      return data;
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to sync this cart update."
      );
      return null;
    }
  }

  dispatch({ type: "removeFromCart", payload: data._id });
  localStorage.setItem("cartItems", JSON.stringify(getState().cart.cart));
  if (getState().cart.cart.length === 0) {
    localStorage.removeItem("cartOwnerId");
  } else {
    localStorage.setItem("cartOwnerId", "guest");
  }
  return data;
};

export const clearCart = () => (dispatch) => {
  cartSyncVersion += 1;
  dispatch({ type: "clearCart" });
  localStorage.setItem("cartItems", JSON.stringify([]));
  localStorage.removeItem("cartOwnerId");
};
