import React from "react";
import { AiOutlineLogin, AiOutlineMessage } from "react-icons/ai";
import { RiLockPasswordLine } from "react-icons/ri";
import { HiOutlineReceiptRefund, HiOutlineShoppingBag } from "react-icons/hi";
import { RxPerson } from "react-icons/rx";
import { Link, useNavigate } from "react-router-dom";
import {
  MdOutlineAdminPanelSettings,
  MdOutlinePassword,
  MdOutlineTrackChanges,
} from "react-icons/md";
import { TbAddressBook } from "react-icons/tb";
import axios from "axios";
import { server } from "../../server";
import { toast } from "react-toastify";
import { useDispatch, useSelector } from "react-redux";
import { clearAllAuthTokens } from "../../utils/authTokens";
import { unregisterNativePush } from "../../utils/nativePush";
import { clearCart } from "../../redux/actions/cart";

const ProfileSidebar = ({ active, setActive }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { user } = useSelector((state) => state.user);

  const logoutHandler = async () => {
    try {
      await unregisterNativePush("user");
    } catch (error) {
      console.error("FCM token removal failed during logout", error);
    }

    try {
      const { data } = await axios.get(`${server}/user/logout`, {
        withCredentials: true,
      });
      clearAllAuthTokens();
      dispatch(clearCart());
      localStorage.removeItem("cartOwnerId");
      toast.success(data.message);
      window.location.hash = "/";
      window.location.reload();
    } catch (error) {
      clearAllAuthTokens();
      dispatch(clearCart());
      localStorage.removeItem("cartOwnerId");
      console.error("User logout failed", error);
      window.location.hash = "/";
      window.location.reload();
    }
  };

  return (
    <div className="flex w-full gap-1 overflow-x-auto rounded-[10px] bg-white p-2 shadow-sm 800px:block 800px:overflow-visible 800px:p-4 800px:pt-8">
      <div
        className="flex w-max shrink-0 items-center cursor-pointer px-3 py-3 800px:w-full 800px:mb-8 800px:px-0 800px:py-0"
        onClick={() => setActive(1)}
      >
        <RxPerson size={20} color={active === 1 ? "red" : ""} />
        <span
          className={`whitespace-nowrap pl-2 text-xs 800px:pl-3 800px:text-base ${
            active === 1 ? "text-[red]" : ""
          }`}
        >
          Profile
        </span>
      </div>

      <div
        className="flex w-max shrink-0 items-center cursor-pointer px-3 py-3 800px:w-full 800px:mb-8 800px:px-0 800px:py-0"
        onClick={() => setActive(2)}
      >
        <HiOutlineShoppingBag size={20} color={active === 2 ? "red" : ""} />
        <span
          className={`whitespace-nowrap pl-2 text-xs 800px:pl-3 800px:text-base ${
            active === 2 ? "text-[red]" : ""
          }`}
        >
          Orders
        </span>
      </div>

      <div
        className="flex w-max shrink-0 items-center cursor-pointer px-3 py-3 800px:w-full 800px:mb-8 800px:px-0 800px:py-0"
        onClick={() => setActive(3)}
      >
        <HiOutlineReceiptRefund size={20} color={active === 3 ? "red" : ""} />
        <span
          className={`whitespace-nowrap pl-2 text-xs 800px:pl-3 800px:text-base ${
            active === 3 ? "text-[red]" : ""
          }`}
        >
          Refunds
        </span>
      </div>

      <div
        className="flex w-max shrink-0 items-center cursor-pointer px-3 py-3 800px:w-full 800px:mb-8 800px:px-0 800px:py-0"
        onClick={() => setActive(4) || navigate("/inbox")}
      >
        <AiOutlineMessage size={20} color={active === 4 ? "red" : ""} />
        <span
          className={`whitespace-nowrap pl-2 text-xs 800px:pl-3 800px:text-base ${
            active === 4 ? "text-[red]" : ""
          }`}
        >
          inbox
        </span>
      </div>

      <div
        className="flex w-max shrink-0 items-center cursor-pointer px-3 py-3 800px:w-full 800px:mb-8 800px:px-0 800px:py-0"
        onClick={() => setActive(5)}
      >
        <MdOutlineTrackChanges size={20} color={active === 5 ? "red" : ""} />
        <span
          className={`whitespace-nowrap pl-2 text-xs 800px:pl-3 800px:text-base ${
            active === 5 ? "text-[red]" : ""
          }`}
        >
          Track Order
        </span>
      </div>

      <div
        className="flex w-max shrink-0 items-center cursor-pointer px-3 py-3 800px:w-full 800px:mb-8 800px:px-0 800px:py-0"
        onClick={() => setActive(6)}
      >
        <RiLockPasswordLine size={20} color={active === 6 ? "red" : ""} />

        <span
          className={`whitespace-nowrap pl-2 text-xs 800px:pl-3 800px:text-base ${
            active === 6 ? "text-[red]" : ""
          }`}
        >
          Change password
        </span>
      </div>

      <div
        className="flex w-max shrink-0 items-center cursor-pointer px-3 py-3 800px:w-full 800px:mb-8 800px:px-0 800px:py-0"
        onClick={() => setActive(7)}
      >
        <TbAddressBook size={20} color={active === 7 ? "red" : ""} />
        <span
          className={`whitespace-nowrap pl-2 text-xs 800px:pl-3 800px:text-base ${
            active === 7 ? "text-[red]" : ""
          }`}
        >
          Address
        </span>
      </div>

      {user && user?.role === "Admin" && (
        <Link to="/admin/dashboard">
          <div
            className="flex w-max shrink-0 items-center cursor-pointer px-3 py-3 800px:w-full 800px:mb-8 800px:px-0 800px:py-0"
            onClick={() => setActive(8)}
          >
            <MdOutlineAdminPanelSettings
              size={20}
              color={active === 7 ? "red" : ""}
            />
            <span
              className={`whitespace-nowrap pl-2 text-xs 800px:pl-3 800px:text-base ${
                active === 8 ? "text-[red]" : ""
              }`}
            >
              Admin Dashboard
            </span>
          </div>
        </Link>
      )}

      <div
        className="flex w-max shrink-0 items-center cursor-pointer px-3 py-3 800px:w-full 800px:mb-8 800px:px-0 800px:py-0"
        onClick={logoutHandler}
      >
        <AiOutlineLogin size={20} color={active === 8 ? "red" : ""} />
        <span
          className={`whitespace-nowrap pl-2 text-xs 800px:pl-3 800px:text-base ${
            active === 8 ? "text-[red]" : ""
          }`}
        >
          Log Out
        </span>
      </div>
    </div>
  );
};

export default ProfileSidebar;
