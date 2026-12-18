import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import styles from "../../styles/styles";
import { productData, categoriesData } from "../../static/data";
import {
  AiOutlineBell,
  AiOutlineHeart,
  AiOutlineSearch,
  AiOutlineShoppingCart,
} from "react-icons/ai";
import { IoIosArrowDown, IoIosArrowForward } from "react-icons/io";
import { BiMenuAltLeft } from "react-icons/bi";
import { CgProfile } from "react-icons/cg";
import DropDown from "./DropDown";
import Navbar from "./Navbar";
import { useDispatch, useSelector } from "react-redux";
import { backend_url } from "../../server";
import { imageUrl } from "../../utils/imageUrl";
import Cart from "../cart/Cart";
import Wishlist from "../Wishlist/Wishlist";
import { RxCross1 } from "react-icons/rx";
import { getAllOrdersOfUser } from "../../redux/actions/order";
import {
  getNotificationReadId,
  getUnreadNotifications,
  loadReadNotificationIds,
  persistReadNotification,
  persistReadNotifications,
  saveReadNotificationIdsToServer,
  syncReadNotificationIds,
} from "../../utils/notificationReadState";
import {
  ORDER_NOTIFICATION_REFRESH_INTERVAL_MS,
  getCustomerOrderNotifications,
} from "../../utils/orderNotifications";

const Header = ({ activeHeading }) => {
  const dispatch = useDispatch();
  const { isSeller } = useSelector((state) => state.seller);
  const { cart } = useSelector((state) => state.cart);
  const { wishlist } = useSelector((state) => state.wishlist);
  const { isAuthenticated, user } = useSelector((state) => state.user);
  const { allProducts, orders } = useSelector((state) => state.order);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchData, setSearchData] = useState(null);
  const [active, setActive] = useState(false);
  const [dropDown, setDropDown] = useState(false);
  const [openCart, setOpenCart] = useState(false);
  const [openWishlist, setOpenWishlist] = useState(false);
  const [open, setOpen] = useState(false); // mobile menu
  const [openNotifications, setOpenNotifications] = useState(false);
  const [readNotificationIds, setReadNotificationIds] = useState([]);

  const notificationKey = user?._id
    ? `read_user_notifications_${user._id}`
    : null;
  const visibleNotifications = getCustomerOrderNotifications(orders || []);
  const unreadNotifications = getUnreadNotifications(
    visibleNotifications,
    readNotificationIds
  );

  // Handle search change
  const handleSearchChange = (e) => {
    const term = e.target.value;
    setSearchTerm(term);

    // Filter products
    const filteredProducts =
      allProducts &&
      allProducts.filter((product) =>
        product.name.toLowerCase().includes(term.toLowerCase())
      );
    setSearchData(filteredProducts);
  };

  useEffect(() => {
    if (!isAuthenticated || !user?._id) {
      return;
    }

    let refreshInProgress = false;
    const refreshOrders = (force = false) => {
      if (
        (!force && document.visibilityState !== "visible") ||
        refreshInProgress
      ) {
        return;
      }

      refreshInProgress = true;
      dispatch(getAllOrdersOfUser(user._id)).finally(() => {
        refreshInProgress = false;
      });
    };
    const refreshAfterNativeNotification = () => refreshOrders(true);

    refreshOrders();
    const intervalId = window.setInterval(
      refreshOrders,
      ORDER_NOTIFICATION_REFRESH_INTERVAL_MS
    );
    window.addEventListener("focus", refreshOrders);
    window.addEventListener(
      "native-notification-received",
      refreshAfterNativeNotification
    );
    document.addEventListener("visibilitychange", refreshOrders);
    document.addEventListener("resume", refreshAfterNativeNotification);

    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener("focus", refreshOrders);
      window.removeEventListener(
        "native-notification-received",
        refreshAfterNativeNotification
      );
      document.removeEventListener("visibilitychange", refreshOrders);
      document.removeEventListener("resume", refreshAfterNativeNotification);
    };
  }, [dispatch, isAuthenticated, user?._id]);

  useEffect(() => {
    if (!notificationKey) {
      setReadNotificationIds([]);
      return;
    }

    let cancelled = false;
    setReadNotificationIds(loadReadNotificationIds(notificationKey));
    syncReadNotificationIds("user", notificationKey).then((ids) => {
      if (!cancelled) {
        setReadNotificationIds(ids);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [notificationKey]);

  const markNotificationRead = (order) => {
    if (!notificationKey) {
      return;
    }

    const notificationId = getNotificationReadId(order);
    const nextIds = persistReadNotification(
      notificationKey,
      notificationId,
      readNotificationIds
    );
    setReadNotificationIds(nextIds);
    saveReadNotificationIdsToServer("user", nextIds);
  };

  const markAllNotificationsRead = () => {
    if (!notificationKey || unreadNotifications.length === 0) {
      return;
    }

    const notificationIds = visibleNotifications.map(getNotificationReadId);
    const nextIds = persistReadNotifications(
      notificationKey,
      notificationIds,
      readNotificationIds
    );
    setReadNotificationIds(nextIds);
    saveReadNotificationIdsToServer("user", nextIds);
  };

  const renderNotificationHeader = () => (
    <div className="flex items-center justify-between border-b pb-2">
      <h3 className="font-semibold">Notifications</h3>
      <button
        type="button"
        onClick={markAllNotificationsRead}
        disabled={unreadNotifications.length === 0}
        className="text-xs font-medium text-[#3bc177] hover:underline disabled:cursor-default disabled:text-gray-400 disabled:no-underline"
      >
        Mark all as read
      </button>
    </div>
  );

  const renderNotificationItems = () =>
    visibleNotifications.length > 0 ? (
      visibleNotifications.map((order) => (
        <Link
          key={order.eventId || `${order._id}:${order.status}:${order.createdAt || ""}`}
          to={`/user/order/${order._id}`}
          onClick={() => {
            markNotificationRead(order);
            setOpenNotifications(false);
          }}
          className={`block border-b py-2 text-sm hover:bg-gray-50 ${
            unreadNotifications.includes(order)
              ? "font-semibold"
              : ""
          }`}
        >
          {order.body || `Order ${order._id.slice(-6)}: ${order.status}`}
        </Link>
      ))
    ) : (
      <p className="py-3 text-sm text-gray-500">No notifications yet.</p>
    );

  useEffect(() => {
    const handleScroll = () => {
      setActive(window.scrollY > 70);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <>
      <div className={`${styles.section}`}>
        <div className="hidden 800px:h-[50px] 800px:my-[20px] 800px:flex items-center justify-between ">
          <div>
            <Link to="/">
              <img
                src="https://shopo.quomodothemes.website/assets/images/logo.svg"
                alt=""
              />
            </Link>
          </div>
          {/*Search box  */}
          <div className="w-[50%] relative">
            <input
              type="text"
              placeholder="Search for product..."
              value={searchTerm}
              onChange={handleSearchChange}
              className="h-[40px] w-full px-2 border-[#3957db] border-[2px] rounded-md"
            />
            <AiOutlineSearch
              size={30}
              className="absolute right-2 top-1.5 cursor-pointer"
            />
            {
              // Search data if length is not 0 then show
              searchData && searchData.length !== 0 ? (
                <div className="absolute min-h-[30vh] bg-slate-50 shadow-sm-2 z-[9] p-4">
                  {searchData &&
                    searchData.map((i, index) => {
                      const d = i.name;

                      return (
                        <Link to={`/product/${i._id}`}>
                          <div className="w-full flex items-start-py-3">
                            <img
                              src={imageUrl(i.images[0])}
                              alt="img"
                              className="w-[40px] h-[40px] mr-[10px]"
                            />
                            <h1>{i.name}</h1>
                          </div>
                        </Link>
                      );
                    })}
                </div>
              ) : null
            }
          </div>
          {/* Search end */}

          {/* Become a Seller */}
          <div className={`${styles.button}`}>
            <Link to={`${isSeller ? "/dashboard" : "/shop-create"}`}>
              <h1 className="text-[#fff] flex items-center">
                {isSeller ? "Go Dashboard" : "Become Seller"}{" "}
                <IoIosArrowForward className="ml-1" />
              </h1>
            </Link>
          </div>
          {/* Become a Seller end */}
        </div>
      </div>

      {/*  2nd part of header start */}
      <div
        className={`${
          active == true ? "shadow-sm fixed top-0 left-0 z-10" : null
        } transition hidden 800px:flex items-center justify-between w-full bg-[#3321c8] h-[70px]`}
      >
        <div
          className={`${styles.section} relative ${styles.noramlFlex} justify-between`}
        >
          {/* Catagories */}
          <div onClick={() => setDropDown(!dropDown)}>
            <div className="relative h-[60px] mt-[10px] w-[270px] hidden 1000px:block">
              <BiMenuAltLeft size={30} className="absolute top-3 left-2" />
              <button
                className={`h-[100%] w-full flex justify-between items-center pl-10 bg-white font-sans text-lg font-[500] select-none rounded-t-md`}
              >
                All Categories
              </button>
              <IoIosArrowDown
                size={20}
                className="absolute right-2 top-4 cursor-pointer"
                onClick={() => setDropDown(!dropDown)}
              />
              {dropDown ? (
                <DropDown
                  categoriesData={categoriesData}
                  setDropDown={setDropDown}
                />
              ) : null}
            </div>
          </div>

          {/* NavItems */}
          <div className={`${styles.noramlFlex}`}>
            <Navbar active={activeHeading} />
          </div>

          <div className="flex">
            <div className={`${styles.noramlFlex}`}>
              <div
                className="relative cursor-pointer mr-[15px]"
                onClick={() => setOpenNotifications((value) => !value)}
              >
                <AiOutlineBell size={30} color="rgb(255 255 255 / 83%)" />
                {unreadNotifications.length > 0 ? (
                  <span className="absolute -right-1 -top-1 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#3bc177] px-1.5 text-[12px] text-white">
                    {unreadNotifications.length}
                  </span>
                ) : null}
                {openNotifications && (
                  <div className="absolute right-0 top-10 z-50 w-80 rounded-md bg-white p-3 text-gray-800 shadow-lg">
                    {renderNotificationHeader()}
                    <div className="max-h-[18.5rem] overflow-y-auto overscroll-contain">
                      {renderNotificationItems()}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className={`${styles.noramlFlex}`}>
              <div
                className="relative cursor-pointer mr-[15px]"
                onClick={() => setOpenWishlist(true)}
              >
                <AiOutlineHeart size={30} color="rgb(255 255 255 / 83%)" />
                <span className="absolute right-0 top-0 rounded-full bg-[#3bc177] w-4 h-4 top right p-0 m-0 text-white font-mono text-[12px] leading-tight text-center">
                  {wishlist && wishlist.length}
                </span>
              </div>
            </div>

            <div className={`${styles.noramlFlex}`}>
              <div
                className="relative cursor-pointer mr-[15px]"
                onClick={() => setOpenCart(true)}
              >
                <AiOutlineShoppingCart
                  size={30}
                  color="rgb(255 255 255 / 83%)"
                />
                <span className="absolute right-0 top-0 rounded-full bg-[#3bc177] w-4 h-4 top right p-0 m-0 text-white font-mono text-[12px] leading-tight text-center">
                  {cart && cart.length}
                </span>
              </div>
            </div>

            {/* avatar */}
            <div className={`${styles.noramlFlex}`}>
              <div className="relative cursor-pointer mr-[15px]">
                {isAuthenticated ? (
                  <Link to="/profile">
                    <img
                      src={imageUrl(user.avatar)}
                      className="w-[35px] h-[35px] rounded-full"
                      alt=""
                    />
                  </Link>
                ) : (
                  <Link to="/login">
                    <CgProfile size={30} color="rgb(255 255 255 / 83%)" />
                  </Link>
                )}
              </div>
            </div>
            {/* Avatar end */}
            {/* card  popup start */}
            {openCart ? <Cart setOpenCart={setOpenCart} /> : null}
            {/* card popup end */}

            {/* Wish list pop uo Start */}
            {openWishlist ? (
              <Wishlist setOpenWishlist={setOpenWishlist} />
            ) : null}
            {/* Wish list pop uo end */}
          </div>
        </div>
      </div>

      {/* Mobile Header */}
      <div
        className={`${
          active === true ? "shadow-sm fixed top-0 left-0 z-10" : null
        }
            w-full h-[60px] bg-[#fff] z-[60] top-0 left-0 shadow-sm 800px:hidden`}
      >
        <div className="w-full flex items-center justify-between">
          <div>
            <BiMenuAltLeft
              size={40}
              className="ml-4"
              onClick={() => setOpen(true)}
            />
          </div>
          <div>
            <Link to="/">
              <img
                src="https://shopo.quomodothemes.website/assets/images/logo.svg"
                alt=""
                className="mt-3 cursor-pointer"
              />
            </Link>
          </div>

          <div className="flex items-center gap-4 pr-4">
            <div className="relative">
              <button
                type="button"
                aria-label={`Notifications${unreadNotifications.length ? `, ${unreadNotifications.length} unread` : ""}`}
                aria-expanded={openNotifications}
                onClick={() => setOpenNotifications((value) => !value)}
                className="relative flex h-10 w-10 items-center justify-center"
              >
                <AiOutlineBell size={28} color="#555" />
                {unreadNotifications.length > 0 && (
                  <span className="absolute right-0 top-0 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#3bc177] px-1 text-[12px] text-white">
                    {unreadNotifications.length}
                  </span>
                )}
              </button>
              {openNotifications && (
                <div className="fixed right-2 top-[68px] z-[70] w-[calc(100vw-1rem)] max-w-80 rounded-md bg-white p-3 text-gray-800 shadow-lg">
                  {renderNotificationHeader()}
                  <div className="max-h-[18.5rem] overflow-y-auto overscroll-contain">
                    {renderNotificationItems()}
                  </div>
                </div>
              )}
            </div>
            <div
              className="relative"
              onClick={() => setOpenCart(true)}
            >
              <AiOutlineShoppingCart size={30} />
              <span class="absolute right-0 top-0 rounded-full bg-[#3bc177] w-4 h-4 top right p-0 m-0 text-white font-mono text-[12px]  leading-tight text-center">
                {cart && cart.length}
              </span>
            </div>
          </div>
          {/* cart popup */}
          {openCart ? <Cart setOpenCart={setOpenCart} /> : null}

          {/* wishlist popup */}
          {openWishlist ? <Wishlist setOpenWishlist={setOpenWishlist} /> : null}
        </div>
      </div>

      {/*  side bar*/}
      {open ? (
        <div className={`fixed w-full bg-[#0000005f] z-20 h-full top-0 left-0`}>
          <div className="fixed w-[70%] bg-[#fff] h-screen top-0 left-0 z-10 overflow-y-scroll">
            <div className="w-full justify-between flex pr-3">
              <div>
                <div
                  className="relative mr-[15px]"
                  onClick={() => setOpenWishlist(true) || setOpen(false)}
                >
                  <AiOutlineHeart size={30} className="mt-5 ml-3" />
                  <span class="absolute right-0 top-0 rounded-full bg-[#3bc177] w-4 h-4 top right p-0 m-0 text-white font-mono text-[12px]  leading-tight text-center">
                    {wishlist && wishlist.length}
                  </span>
                </div>
              </div>

              <RxCross1
                size={30}
                className="ml-4 mt-5 cursor-pointer"
                onClick={() => setOpen(false)}
              />
            </div>

            {/* Search Bar */}
            <div className="my-8 w-[92%] m-auto h-[40px relative]">
              <input
                type="search"
                placeholder="Search for products"
                className="h-[40px] w-full px-2 border-[#3957db] border-[2px] rounded-md"
                value={searchTerm}
                onChange={handleSearchChange}
              />

              {searchData && (
                <div className="absolute bg-[#fff] z-10 shadow w-full left-0 p-3">
                  {searchData.map((i) => {
                    const d = i.name;

                    const Product_name = d.replace(/\s+/g, "-");
                    return (
                      <Link to={`/product/${Product_name}`}>
                        <div className="flex items-center">
                          <img
                            src={i.image_Url[0].url}
                            alt=""
                            className="w-[50px] mr-2"
                          />
                          <h5>{i.name}</h5>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
            <Navbar active={activeHeading} />
            <div className={`${styles.button} ml-4 !rounded-[4px]`}>
              <Link to={`${isSeller ? "/dashboard" : "/shop-create"}`}>
                <h1 className="text-[#fff] flex items-center">
                  {isSeller ? "Go Dashboard" : "Become Seller"}{" "}
                  <IoIosArrowForward className="ml-1" />
                </h1>
              </Link>
            </div>
            <br />
            <br />
            <br />

            {/* Mob Login */}
            <div className="flex w-full justify-center">
              {isAuthenticated ? (
                <div>
                  <Link to="/profile">
                    <img
                      src={imageUrl(user.avatar)}
                      alt="Profile img"
                      className="w-[60px] h-[60px] rounded-full border-[3px] border-[#0eae88]"
                    />
                  </Link>
                </div>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="text-[18px] pr-[10px] text-[#000000b7]"
                  >
                    Login{" "}
                  </Link>
                  <Link to="/sign-up" className="text-[18px] text-[#000000b7]">
                    Sign up{" "}
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
};

export default Header;
