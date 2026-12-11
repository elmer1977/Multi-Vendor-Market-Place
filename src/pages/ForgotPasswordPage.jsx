import React, { useState } from "react";
import axios from "axios";
import { Link, useLocation } from "react-router-dom";
import { toast } from "react-toastify";
import { server } from "../server";

const ForgotPasswordPage = () => {
  const location = useLocation();
  const isShop = location.pathname.startsWith("/shop");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [activationRequired, setActivationRequired] = useState(false);
  const [isResendingActivation, setIsResendingActivation] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setActivationRequired(false);

    try {
      const res = await axios.post(
        `${server}/${isShop ? "shop" : "user"}/forgot-password`,
        { email }
      );

      toast.success(res.data.message);
      setEmail("");
    } catch (err) {
      if (err.response?.data?.code === "ACCOUNT_NOT_ACTIVATED") {
        setActivationRequired(true);
        toast.error(err.response.data.message);
      } else {
        toast.error(err.response?.data?.message || "Something went wrong");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResendActivation = async () => {
    setIsResendingActivation(true);

    try {
      const res = await axios.post(
        `${server}/${isShop ? "shop" : "user"}/resend-activation`,
        { email }
      );
      toast.success(res.data.message);
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not resend activation email.");
    } finally {
      setIsResendingActivation(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
          Forgot your password?
        </h2>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
          <form className="space-y-6" onSubmit={handleSubmit}>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Email address
              </label>

              <div className="mt-1">
                <input
                  type="email"
                  required
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setActivationRequired(false);
                  }}
                  className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm"
                />
              </div>
            </div>

            {activationRequired && (
              <div className="text-center">
                <p className="text-sm text-gray-700 mb-2">
                  This {isShop ? "seller " : ""}account is not activated yet.
                </p>
                <button
                  type="button"
                  onClick={handleResendActivation}
                  disabled={isResendingActivation || !email}
                  className="font-medium text-blue-600 hover:text-blue-500 disabled:text-gray-400"
                >
                  {isResendingActivation
                    ? "Sending activation email..."
                    : "Resend activation link"}
                </button>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full h-[40px] flex justify-center items-center text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
            >
              {loading ? "Sending..." : "Send Reset Link"}
            </button>

            <div className="text-center">
              <Link
                to={isShop ? "/shop-login" : "/login"}
                className="text-blue-600 hover:text-blue-500"
              >
                Back to Login
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;