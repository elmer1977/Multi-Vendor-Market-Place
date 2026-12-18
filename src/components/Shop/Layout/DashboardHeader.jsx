import React, { useEffect, useState } from "react";
import { AiOutlineBell, AiOutlineGift } from "react-icons/ai";
import { MdOutlineLocalOffer } from "react-icons/md";
import { FiPackage, FiShoppingBag } from "react-icons/fi";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { BiMessageSquareDetail } from "react-icons/bi";
import { backend_url } from "../../../server";
import { imageUrl } from "../../../utils/imageUrl";
import { getAllOrdersOfShop } from "../../../redux/actions/order";
import {
    getNotificationReadId,
    getUnreadNotifications,
    loadReadNotificationIds,
    persistReadNotification,
    persistReadNotifications,
    saveReadNotificationIdsToServer,
    syncReadNotificationIds,
} from "../../../utils/notificationReadState";
import {
    ORDER_NOTIFICATION_REFRESH_INTERVAL_MS,
    buildOrderNotifications,
    sortOrderNotifications,
} from "../../../utils/orderNotifications";

const DashboardHeader = () => {
    const dispatch = useDispatch();
    const { seller } = useSelector((state) => state.seller);
    const { orders } = useSelector((state) => state.order);
    const [openNotifications, setOpenNotifications] = useState(false);
    const [readNotificationIds, setReadNotificationIds] = useState([]);
    const notificationKey = seller?._id
        ? `read_shop_notifications_${seller._id}`
        : null;
    const visibleNotifications = buildOrderNotifications(orders || [], "seller");
    const unreadNotifications = getUnreadNotifications(
        visibleNotifications,
        readNotificationIds
    );

    useEffect(() => {
        if (!seller?._id) {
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
            dispatch(getAllOrdersOfShop(seller._id)).finally(() => {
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
    }, [dispatch, seller?._id]);

    useEffect(() => {
        if (!notificationKey) {
            setReadNotificationIds([]);
            return;
        }

        let cancelled = false;
        setReadNotificationIds(loadReadNotificationIds(notificationKey));
        syncReadNotificationIds("shop", notificationKey).then((ids) => {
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
        saveReadNotificationIdsToServer("shop", nextIds);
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
        saveReadNotificationIdsToServer("shop", nextIds);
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

    const notificationItems = visibleNotifications.length > 0
        ? visibleNotifications.map((order) => (
            <Link
                key={order.eventId || `${order._id}:${order.status}:${order.createdAt || ""}`}
                to={`/order/${order._id}`}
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
        : <p className="py-3 text-sm text-gray-500">No notifications yet.</p>;

    return (
        <div className="w-full h-[80px] bg-white shadow sticky top-0 left-0 z-30 flex items-center justify-between px-4">
            <div>
                <Link to="/dashboard">
                    <img
                        src="https://shopo.quomodothemes.website/assets/images/logo.svg"
                        alt=""
                    />
                </Link>
            </div>
            <div className="flex items-center">
                <div className="flex items-center mr-4">
                    <Link to="/dashboard/cupouns" className="800px:block hidden">
                        <AiOutlineGift
                            color="#555"
                            size={30}
                            className="mx-5 cursor-pointer"
                        />
                    </Link>
                    <Link to="/dashboard-events" className="800px:block hidden">
                        <MdOutlineLocalOffer
                            color="#555"
                            size={30}
                            className="mx-5 cursor-pointer"
                        />
                    </Link>
                    <Link to="/dashboard-products" className="800px:block hidden">
                        <FiShoppingBag
                            color="#555"
                            size={30}
                            className="mx-5 cursor-pointer"
                        />
                    </Link>
                    <Link to="/dashboard-orders" className="800px:block hidden">
                        <FiPackage color="#555" size={30} className="mx-5 cursor-pointer" />
                    </Link>
                    <div className="relative mr-4 800px:mr-0">
                        <button
                            type="button"
                            aria-label={`Notifications${unreadNotifications.length ? `, ${unreadNotifications.length} unread` : ""}`}
                            aria-expanded={openNotifications}
                            onClick={() => setOpenNotifications((value) => !value)}
                            className="relative flex h-10 w-10 items-center justify-center 800px:mx-5"
                        >
                            <AiOutlineBell color="#555" size={30} />
                        {unreadNotifications.length > 0 ? (
                            <span className="absolute right-0 top-0 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#3bc177] px-1.5 text-[12px] text-white">
                                {unreadNotifications.length}
                            </span>
                        ) : null}
                        </button>
                        {openNotifications && (
                            <div className="fixed right-2 top-[88px] z-[70] w-[calc(100vw-1rem)] max-w-80 rounded-md bg-white p-3 text-gray-800 shadow-lg 800px:absolute 800px:right-0 800px:top-10 800px:z-50 800px:w-80">
                                {renderNotificationHeader()}
                                <div className="max-h-[18.5rem] overflow-y-auto overscroll-contain">
                                    {notificationItems}
                                </div>
                            </div>
                        )}
                    </div>
                    <Link to="/dashboard-messages" className="800px:block hidden">
                        <BiMessageSquareDetail
                            color="#555"
                            size={30}
                            className="mx-5 cursor-pointer"
                        />
                    </Link>
                    <Link to={`/shop/${seller._id}`}>
                        <img
                            src={imageUrl(seller.avatar)}
                            alt=""
                            className="w-[50px] h-[50px] rounded-full object-cover"
                        />
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default DashboardHeader;