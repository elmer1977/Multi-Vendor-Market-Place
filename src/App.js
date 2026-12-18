import React, { useEffect, useState } from "react";
import "./App.css";
import Store from "./redux/store";
import { HashRouter, Routes, Route, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  LoginPage,
  SignupPage,
  ActivationPage,
  ForgotPasswordPage,
  ResetPasswordPage,
  HomePage,
  ProductsPage,
  BestSellingPage,
  EventsPage,
  FAQPage,
  CheckoutPage,
  PaymentPage,
  OrderSuccessPage,
  ProductDetailsPage,
  ProfilePage,
  ShopCreatePage,
  SellerActivationPage,
  ShopLoginPage,
  OrderDetailsPage,
  TrackOrderPage,
  UserInbox,
} from "./routes/Routes";
import {
  ShopDashboardPage,
  ShopCreateProduct,
  ShopAllProducts,
  ShopCreateEvents,
  ShopAllEvents,
  ShopAllCoupouns,
  ShopPreviewPage,
  ShopAllOrders,
  ShopOrderDetails,
  ShopAllRefunds,
  ShopSettingsPage,
  ShopWithDrawMoneyPage,
  ShopInboxPage,
} from "./routes/ShopRoutes";

import {
  AdminDashboardPage,
  AdminDashboardUsers,
  AdminDashboardOrders,
  AdminDashboardProducts,
  AdminDashboardEvents,
  AdminDashboardWithdraw,
} from "./routes/AdminRoutes";

import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { loadSeller, loadUser } from "./redux/actions/user";
import ProtectedRoute from "./routes/ProtectedRoute";
import { registerPushSubscription } from "./utils/push";
import {
  initializeNativePushListeners,
  getPendingNotificationPath,
  clearPendingNotificationPath,
  registerNativePush,
} from "./utils/nativePush";
import ProtectedAdminRoute from "./routes/ProtectedAdminRoute";
import SellerProtectedRoute from "./routes/SellerProtectedRoute";
import { ShopHomePage } from "./ShopRoutes";
import { getAllProducts } from "./redux/actions/product";
import { getAllEvents } from "./redux/actions/event";
import {
  loadSharedCart,
  SHARED_CART_SYNC_INTERVAL_MS,
} from "./redux/actions/cart";
import axios from "axios";
import { server } from "./server";
import { Elements } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import "./utils/authTokens";
import {
  getActiveAuthType,
  reconcilePersistedAuth,
} from "./utils/authTokens";

const NativeNotificationRouteHandler = () => {
  const navigate = useNavigate();
  const { isAuthenticated, loading: userLoading } = useSelector(
    (state) => state.user
  );
  const { isSeller, isLoading: sellerLoading } = useSelector(
    (state) => state.seller
  );
  const [pendingPath, setPendingPath] = useState(getPendingNotificationPath);

  useEffect(() => {
    const handleNotificationRoute = () => {
      setPendingPath(getPendingNotificationPath());
    };

    window.addEventListener("native-notification-route", handleNotificationRoute);
    return () =>
      window.removeEventListener(
        "native-notification-route",
        handleNotificationRoute
      );
  }, []);

  useEffect(() => {
    if (!pendingPath) {
      return;
    }

    if (pendingPath.startsWith("/user/order/")) {
      if (userLoading !== false) {
        return;
      }

      clearPendingNotificationPath();
      setPendingPath(null);
      if (isAuthenticated) {
        navigate(pendingPath, { replace: true });
      }
      return;
    }

    if (pendingPath.startsWith("/order/")) {
      if (sellerLoading !== false) {
        return;
      }

      clearPendingNotificationPath();
      setPendingPath(null);
      if (isSeller) {
        navigate(pendingPath, { replace: true });
      }
      return;
    }

    clearPendingNotificationPath();
    setPendingPath(null);
  }, [
    isAuthenticated,
    isSeller,
    navigate,
    pendingPath,
    sellerLoading,
    userLoading,
  ]);

  return null;
};

const App = () => {
  const [stripeApikey, setStripeApiKey] = useState("");
  const { isAuthenticated, user } = useSelector((state) => state.user);
  const { isSeller } = useSelector((state) => state.seller);

  async function getStripeApikey() {
    const { data } = await axios.get(`${server}/payment/stripeapikey`);
    setStripeApiKey(data.stripeApikey);
  }

  useEffect(() => {
    reconcilePersistedAuth();
    const activeAuthType = getActiveAuthType();
    initializeNativePushListeners();
    if (activeAuthType === "user") {
      Store.dispatch(loadUser());
    } else if (activeAuthType === "shop") {
      Store.dispatch(loadSeller());
    }
    Store.dispatch(getAllProducts());
    Store.dispatch(getAllEvents());
    getStripeApikey();
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      registerPushSubscription("user");
      registerNativePush("user");
    } else if (isSeller) {
      registerPushSubscription("shop");
      registerNativePush("shop");
    }
  }, [isAuthenticated, isSeller]);

  useEffect(() => {
    if (!isAuthenticated || !user?._id) {
      return;
    }

    let refreshInProgress = false;
    const refreshCart = () => {
      if (document.visibilityState !== "visible" || refreshInProgress) {
        return;
      }

      refreshInProgress = true;
      Store.dispatch(loadSharedCart()).finally(() => {
        refreshInProgress = false;
      });
    };

    refreshCart();
    const intervalId = window.setInterval(
      refreshCart,
      SHARED_CART_SYNC_INTERVAL_MS
    );
    window.addEventListener("focus", refreshCart);
    document.addEventListener("visibilitychange", refreshCart);
    document.addEventListener("resume", refreshCart);

    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener("focus", refreshCart);
      document.removeEventListener("visibilitychange", refreshCart);
      document.removeEventListener("resume", refreshCart);
    };
  }, [isAuthenticated, user?._id]);

  return (
    <HashRouter>
      <NativeNotificationRouteHandler />
      {stripeApikey && (
        <Elements stripe={loadStripe(stripeApikey)}>
          <Routes>
            <Route
              path="/payment"
              element={
                <ProtectedRoute>
                  <PaymentPage />
                </ProtectedRoute>
              }
            />
          </Routes>
        </Elements>
      )}

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />}/>
        <Route path="/shop/forgot-password" element={<ForgotPasswordPage />}/>
        <Route path="/reset-password/:token" element={<ResetPasswordPage />}/>
        <Route path="/shop/reset-password/:token" element={<ResetPasswordPage />}/>
        <Route path="/sign-up" element={<SignupPage />} />
        <Route
          path="/activation/:activation_token"
          element={<ActivationPage />}
        />
        <Route
          path="/seller/activation/:activation_token"
          element={<SellerActivationPage />}
        />
        <Route path="/products" element={<ProductsPage />} />
        <Route path="/product/:id" element={<ProductDetailsPage />} />
        <Route path="/best-selling" element={<BestSellingPage />} />
        <Route path="/events" element={<EventsPage />} />
        <Route path="/faq" element={<FAQPage />} />
        <Route
          path="/checkout"
          element={
            <ProtectedRoute>
              <CheckoutPage />
            </ProtectedRoute>
          }
        />

        <Route path="/order/success" element={<OrderSuccessPage />} />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/inbox"
          element={
            <ProtectedRoute>
              <UserInbox />
            </ProtectedRoute>
          }
        />

        <Route
          path="/user/order/:id"
          element={
            <ProtectedRoute>
              <OrderDetailsPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/user/track/order/:id"
          element={
            <ProtectedRoute>
              <TrackOrderPage />
            </ProtectedRoute>
          }
        />

        <Route path="/shop/preview/:id" element={<ShopPreviewPage />} />
        {/* shop Routes */}
        <Route path="/shop-create" element={<ShopCreatePage />} />
        <Route path="/shop-login" element={<ShopLoginPage />} />
        <Route
          path="/shop/:id"
          element={
            <SellerProtectedRoute>
              <ShopHomePage />
            </SellerProtectedRoute>
          }
        />

        <Route
          path="/settings"
          element={
            <SellerProtectedRoute>
              <ShopSettingsPage />
            </SellerProtectedRoute>
          }
        />

        <Route
          path="/dashboard"
          element={
            <SellerProtectedRoute>
              <ShopDashboardPage />
            </SellerProtectedRoute>
          }
        />
        <Route
          path="/dashboard-create-product"
          element={
            <SellerProtectedRoute>
              <ShopCreateProduct />
            </SellerProtectedRoute>
          }
        />

        <Route
          path="/dashboard-orders"
          element={
            <SellerProtectedRoute>
              <ShopAllOrders />
            </SellerProtectedRoute>
          }
        />

        <Route
          path="/dashboard-refunds"
          element={
            <SellerProtectedRoute>
              <ShopAllRefunds />
            </SellerProtectedRoute>
          }
        />

        <Route
          path="/order/:id"
          element={
            <SellerProtectedRoute>
              <ShopOrderDetails />
            </SellerProtectedRoute>
          }
        />

        <Route
          path="/dashboard-products"
          element={
            <SellerProtectedRoute>
              <ShopAllProducts />
            </SellerProtectedRoute>
          }
        />

        <Route
          path="/dashboard-withdraw-money"
          element={
            <SellerProtectedRoute>
              <ShopWithDrawMoneyPage />
            </SellerProtectedRoute>
          }
        />

        <Route
          path="/dashboard-messages"
          element={
            <SellerProtectedRoute>
              <ShopInboxPage />
            </SellerProtectedRoute>
          }
        />

        <Route
          path="/dashboard-create-event"
          element={
            <SellerProtectedRoute>
              <ShopCreateEvents />
            </SellerProtectedRoute>
          }
        />
        <Route
          path="/dashboard-events"
          element={
            <SellerProtectedRoute>
              <ShopAllEvents />
            </SellerProtectedRoute>
          }
        />
        <Route
          path="/dashboard-coupouns"
          element={
            <SellerProtectedRoute>
              <ShopAllCoupouns />
            </SellerProtectedRoute>
          }
        />

        {/* Admin Routes */}
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedAdminRoute>
              <AdminDashboardPage />
            </ProtectedAdminRoute>
          }
        />
        <Route
          path="/admin-users"
          element={
            <ProtectedAdminRoute>
              <AdminDashboardUsers />
            </ProtectedAdminRoute>
          }
        />
        <Route
          path="/admin-sellers"
          element={
            <ProtectedAdminRoute>
              <AdminDashboardUsers />
            </ProtectedAdminRoute>
          }
        />
        <Route
          path="/admin-orders"
          element={
            <ProtectedAdminRoute>
              <AdminDashboardOrders />
            </ProtectedAdminRoute>
          }
        />
        <Route
          path="/admin-products"
          element={
            <ProtectedAdminRoute>
              <AdminDashboardProducts />
            </ProtectedAdminRoute>
          }
        />
        <Route
          path="/admin-events"
          element={
            <ProtectedAdminRoute>
              <AdminDashboardEvents />
            </ProtectedAdminRoute>
          }
        />
        <Route
          path="/admin-withdraw-request"
          element={
            <ProtectedAdminRoute>
              <AdminDashboardWithdraw />
            </ProtectedAdminRoute>
          }
        />
      </Routes>
      <ToastContainer
        position="bottom-center"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="dark"
      />
    </HashRouter>
  );
};
export default App;
