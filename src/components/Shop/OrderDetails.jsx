import React, { useEffect, useState } from "react";
import styles from "../../styles/styles";
import { BsFillBagFill } from "react-icons/bs";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import axios from "axios";
import { backend_url, server } from "../../server";
import { imageUrl } from "../../utils/imageUrl";
import { getAllOrdersOfShop } from "../../redux/actions/order";
import { useDispatch, useSelector } from "react-redux";
import { formatPrice, getOrderItemPrice } from "../../utils/currency";
import { formatDate } from "../../utils/date";

const ORDER_STATUSES = [
  "Pending",
  "Processing",
  "Transferred to delivery partner",
  "Shipping",
  "Received",
  "On the way",
  "Delivered",
];

const OrderDetails = () => {
  const { orders, isLoading } = useSelector((state) => state.order);
  const { seller } = useSelector((state) => state.seller);
  const dispatch = useDispatch();

  const [status, setStatus] = useState("");
  const navigate = useNavigate();

  const { id } = useParams();

  useEffect(() => {
    dispatch(getAllOrdersOfShop(seller._id));
  }, [dispatch]);

  const data = orders && orders.find((item) => item._id === id);
  const currentStatusIndex = ORDER_STATUSES.indexOf(data?.status);
  const nextStatus = ORDER_STATUSES[currentStatusIndex + 1];
  const canUpdateStatus =
    data?.status === "Processing refund"
      ? status === "Refund Success"
      : status === nextStatus;

  useEffect(() => {
    if (data?.status) {
      setStatus(data.status);
    }
  }, [data?.status]);

  const orderUpdateHandler = async (e) => {
    await axios
      .put(
        `${server}/order/update-order-status/${id}`,
        {
          status,
        },
        { withCredentials: true }
      )
      .then((res) => {
        toast.success("Order updated!");
        navigate("/dashboard-orders");
      })
      .catch((error) => {
        toast.error(error.response?.data?.message || "Unable to update order status");
      });
  };

  const refundOrderUpdateHandler = async (e) => {
    await axios
      .put(
        `${server}/order/order-refund-success/${id}`,
        {
          status,
        },
        { withCredentials: true }
      )
      .then((res) => {
        toast.success("Order updated!");
        dispatch(getAllOrdersOfShop(seller._id));
      })
      .catch((error) => {
        toast.error(error.response?.data?.message || "Unable to update order status");
      });
  };

  const sellerCancelOrderHandler = async () => {
    if (!window.confirm("Cancel this pending order? The stock will be restored.")) {
      return;
    }

    try {
      const { data: response } = await axios.put(
        `${server}/order/seller-cancel-order/${id}`,
        {},
        { withCredentials: true }
      );
      toast.success(response.message);
      dispatch(getAllOrdersOfShop(seller._id));
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to cancel order");
    }
  };

  return (
    <div className={`py-4 min-h-screen ${styles.section}`}>
      <div className="flex w-full flex-col items-start gap-3 800px:flex-row 800px:items-center 800px:justify-between">
        <div className="flex items-center">
          <BsFillBagFill size={30} color="crimson" />
          <h1 className="pl-2 text-xl 800px:text-[25px]">Order Details</h1>
        </div>
        <Link to="/dashboard-orders">
          <div
            className={`${styles.button} !h-[42px] !w-auto px-4 !bg-[#fce1e6] !rounded-[4px] text-sm font-[600] text-[#e94560] 800px:!h-[45px] 800px:!w-[150px] 800px:text-[18px]`}
          >
            Order List
          </div>
        </Link>
      </div>

      <div className="flex w-full flex-col gap-2 pt-6 800px:flex-row 800px:items-center 800px:justify-between">
        <h5 className="text-[#00000084]">
          order ID: <span>#{data?._id?.slice(0, 8)}</span>
        </h5>
        <h5 className="text-[#000000084]">
          Placed On: <span>{formatDate(data?.createdAt)}</span>
        </h5>
      </div>

      {/* Order Items */}
      <br />
      <br />
      {data &&
        data?.cart.map((item, index) => (
          <div className="mb-5 flex w-full items-start gap-2">
            <img
              src={imageUrl(item.images[0])}
              alt="Product item order img"
              className="h-16 w-16 shrink-0 object-cover 800px:h-[80px] 800px:w-[80px]"
            />
            <div className="min-w-0 flex-1">
              <h5 className="break-words pl-1 text-base 800px:pl-3 800px:text-[20px]">{item.name}</h5>
              <h5 className="pl-1 text-base text-[#00000091] 800px:pl-3 800px:text-[20px]">
                {formatPrice(getOrderItemPrice(item))} x {item.qty}
              </h5>
            </div>
          </div>
        ))}
      <div className="border-t w-full text-right">
        <h5>
          Total Price: <strong>{formatPrice(data?.totalPrice)}</strong>
        </h5>
      </div>
      <br />
      <br />

      {/* Shipping Address */}

      <div className="w-full 800px:flex items-center">
        <div className="w-full 800px:w-[60%]">
          <h4 className="pt-3 text-[20px] font-[600]">Shipping Address:</h4>

          <h4 className="break-words pt-3 text-base 800px:text-[20px]">
            {data?.shippingAddress.address1 +
              " " +
              data?.shippingAddress.address2}
          </h4>
          <h4 className="text-base 800px:text-[20px]">{data?.shippingAddress.country}</h4>
          <h4 className="text-base 800px:text-[20px]">{data?.shippingAddress.city}</h4>

          <h4 className=" text-[20px]">{data?.user?.phoneNumber}</h4>
        </div>

        <div className="w-full 800px:w-[40%]">
          <h4 className="pt-3 text-[20px]">Payment Info:</h4>
          <h4>
            Status:{" "}
            {/* /* The expression `{data?.paymentInfo?.status ? data?.paymentInfo?.status : "Not
                     Paid"}` is a conditional statement that checks if the `status` property exists
                     in the `paymentInfo` object within the `data` object. */}
            {data?.paymentInfo?.status ? data?.paymentInfo?.status : "Not Paid"}
          </h4>
        </div>
      </div>
      <br />
      <br />

      <h4 className="pt-3 text-[20px] font-[600]">Order status:</h4>
      {data?.status !== "Cancelled" &&
        data?.status !== "Processing refund" &&
        data?.status !== "Refund Success" && (
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-[200px] mt-2 border h-[35px] rounded-[5px]"
          >
            {ORDER_STATUSES.map((option) => (
              <option
                value={option}
                key={option}
                disabled={option !== data?.status && option !== nextStatus}
              >
                {option}
              </option>
            ))}
          </select>
        )}
      {data?.status === "Pending" && (
        <button
          type="button"
          onClick={sellerCancelOrderHandler}
          className={`${styles.button} mt-5 ml-3 !bg-red-600 !rounded-[4px] text-white font-[600] !h-[45px] text-[18px]`}
        >
          Cancel Order
        </button>
      )}

      {data?.status === "Processing refund" ||
      data?.status === "Refund Success" ? (
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="w-[200px] mt-2 border h-[35px] rounded-[5px]"
        >
          {["Processing refund", "Refund Success"]
            .slice(
              ["Processing refund", "Refund Success"].indexOf(data?.status)
            )
            .map((option, index) => (
              <option value={option} key={index}>
                {option}
              </option>
            ))}
        </select>
      ) : null}

      {data?.status === "Cancelled" ? (
        <p className="mt-3 text-red-600">This order has been cancelled.</p>
      ) : (
        <button
          type="button"
          disabled={!canUpdateStatus}
          className={`${styles.button} mt-5 !bg-[#FCE1E6] !rounded-[4px] text-[#E94560] font-[600] !h-[45px] text-[18px] disabled:cursor-not-allowed disabled:opacity-50`}
          onClick={
            data?.status !== "Processing refund"
              ? orderUpdateHandler
              : refundOrderUpdateHandler
          }
        >
          Update Status
        </button>
      )}
    </div>
  );
};

export default OrderDetails;
