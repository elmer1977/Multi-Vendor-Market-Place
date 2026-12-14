import React, { useEffect, useState } from "react";
import styles from "../styles/styles";
import { BsFillBagFill } from "react-icons/bs";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import axios from "axios";
import { backend_url, server } from "../server";
import { imageUrl } from "../utils/imageUrl";
import { RxCross1 } from "react-icons/rx";
import { getAllOrdersOfUser } from "../redux/actions/order";
import { useDispatch, useSelector } from "react-redux";
import { AiFillStar, AiOutlineStar } from "react-icons/ai";
import { formatPrice, getOrderItemPrice } from "../utils/currency";
import { formatDate } from "../utils/date";

const UserOrderDetails = () => {
  const { orders } = useSelector((state) => state.order);
  const { user } = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const [open, setOpen] = useState(false);
  const [comment, setComment] = useState("");
  const [selectedItem, setSelectedItem] = useState(null);
  const [rating, setRating] = useState(1);
  const [isCancelling, setIsCancelling] = useState(false);

  const { id } = useParams();

  useEffect(() => {
    dispatch(getAllOrdersOfUser(user._id));
  }, [dispatch, user._id]);

  const data = orders && orders.find((item) => item._id === id);

  const reviewHandler = async (type) => {
    try {
      const endpoint =
        type === "product"
          ? "/product/create-new-review"
          : "/event/create-new-review-event";

      const res = await axios.put(
        `${server}${endpoint}`,
        {
          user,
          rating,
          comment,
          productId: selectedItem?._id,
          orderId: id,
        },
        { withCredentials: true }
      );

      toast.success(res.data.message);
      dispatch(getAllOrdersOfUser(user._id));
      setComment("");
      setRating(null);
      setOpen(false);
    } catch (error) {
      console.error(error); // Log the error to the console for debugging
      toast.error("An error occurred. Please try again."); // Display a generic error message
    }
  };

  const combinedHandler = async () => {
    if (rating > 1) {
      await reviewHandler("product");
      await reviewHandler("event");
    }
  };

  // Refund
  const refundHandler = async () => {
    await axios
      .put(`${server}/order/order-refund/${id}`, {
        status: "Processing refund",
      })
      .then((res) => {
        toast.success(res.data.message);
        dispatch(getAllOrdersOfUser(user._id));
      })
      .catch((error) => {
        toast.error(error.response.data.message);
      });
  };

  const cancelOrderHandler = async () => {
    if (!window.confirm("Cancel this order? Inventory will be restored. Any payment refund will be handled separately.")) {
      return;
    }

    setIsCancelling(true);
    try {
      const { data: response } = await axios.put(
        `${server}/order/cancel-order/${id}`,
        {},
        { withCredentials: true }
      );
      toast.success(response.message);
      dispatch(getAllOrdersOfUser(user._id));
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to cancel this order."
      );
    } finally {
      setIsCancelling(false);
    }
  };

  return (
    <div className={`py-4 min-h-screen ${styles.section}`}>
      <div className="flex w-full items-center justify-between">
        <div className="flex items-center">
          <BsFillBagFill size={30} color="crimson" />
          <h1 className="pl-2 text-[25px]">Order Details</h1>
        </div>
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
        data?.cart.map((item, index) => {
          return (
            <div className="mb-5 flex w-full flex-wrap items-start gap-2">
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
              {!item.isReviewed && data?.status === "Delivered" ? (
                <div
                  className={`${styles.button} !h-auto !w-auto basis-full px-3 py-2 text-sm text-[#fff] 800px:basis-auto 800px:!h-[50px] 800px:!w-[150px]`}
                  onClick={() => setOpen(true) || setSelectedItem(item)}
                >
                  write a review
                </div>
              ) : null}
            </div>
          );
        })}

      {/* Review Popup */}
      {open && (
        <div className="fixed inset-0 z-50 flex h-screen w-full items-center justify-center bg-[#0005] p-3">
          <div className="max-h-[90vh] w-[95%] overflow-y-auto rounded-md bg-[#fff] p-3 shadow 800px:w-[50%]">
            <div className="w-full flex justify-end p-3">
              <RxCross1
                size={30}
                onClick={() => setOpen(false)}
                className="cursor-pointer"
              />
            </div>
            <h2 className="text-center font-Poppins text-2xl font-[500] 800px:text-[30px]">
              Give a Review
            </h2>
            <br />
            <div className="w-full flex">
              <img
                src={imageUrl(selectedItem?.images[0])}
                alt=""
                className="w-[80px] h-[80px]"
              />
              <div>
                <div className="break-words pl-3 text-base 800px:text-[20px]">{selectedItem?.name}</div>
                <h4 className="pl-3 text-base 800px:text-[20px]">
                  {formatPrice(getOrderItemPrice(selectedItem))} x {selectedItem?.qty}
                </h4>
              </div>
            </div>

            <br />
            <br />

            {/* Rating */}
            <h5 className="pl-3 text-lg font-[500] 800px:text-[20px]">
              Give a Rating <span className="text-red-500">*</span>
            </h5>
            <div className="flex w-fit ml-2 pt-1">
              {[1, 2, 3, 4, 5].map((i) =>
                rating >= i ? (
                  <AiFillStar
                    key={i}
                    className="mr-1 cursor-pointer"
                    color="rgb(246,186,0)"
                    size={25}
                    onClick={() => setRating(i)}
                  />
                ) : (
                  <AiOutlineStar
                    key={i}
                    className="mr-1 cursor-pointer"
                    color="rgb(246,186,0)"
                    size={25}
                    onClick={() => setRating(i)}
                  />
                )
              )}
            </div>
            <br />
            {/* Comment */}
            <div className="w-full px-3">
              <label className="block text-lg font-[500] 800px:text-[20px]">
                Write a Comment
                <span className="ml-1 font-[400] text-[16px] text-[#00000052]">
                  (Optional)
                </span>
              </label>
              <textarea
                name="comment"
                id=""
                cols="20"
                rows="5"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="How was your product? write your expresion about it!"
                className="mt-2 w-full border p-2 outline-none"
              ></textarea>
            </div>
            <div
              className={`${styles.button} !h-[42px] !w-full text-base text-white 800px:text-[20px]`}
              onClick={rating > 1 ? combinedHandler : null}
            >
              Submit
            </div>
          </div>
        </div>
      )}

      <div className="border-t w-full text-right">
        <h5>
          Total Price: <strong>{formatPrice(data?.totalPrice)}</strong>
        </h5>
        <h5 className="mt-2">
          Order status: <strong>{data?.status}</strong>
        </h5>
      </div>
      {data?.status === "Pending" && (
        <div className="mt-4 text-right">
          <button
            type="button"
            onClick={cancelOrderHandler}
            disabled={isCancelling}
            className="px-4 py-2 rounded bg-red-600 text-white disabled:opacity-60"
          >
            {isCancelling ? "Cancelling..." : "Cancel Order"}
          </button>
          <p className="mt-2 text-sm text-gray-600">
            Orders can only be cancelled while their status is Pending. Payment refunds are handled separately.
          </p>
        </div>
      )}
      <br />
      <br />

      {/* Shipping Address */}

      <div className="w-full 800px:flex items-center">
        <div className="w-full 800px:w-[60%]">
          <h4 className="pt-3 text-[20px] font-[600]">Shipping Address:</h4>

          <h4 className="pt-3 text-[20px]">
            {data?.shippingAddress.address1 +
              " " +
              data?.shippingAddress.address2}
          </h4>
          <h4 className="text-[20px]">{data?.shippingAddress.country}</h4>
          <h4 className=" text-[20px]">{data?.shippingAddress.city}</h4>

          <h4 className=" text-[20px]">{data?.user?.phoneNumber}</h4>
        </div>

        <div className="w-full 800px:w-[40%]">
          <h4 className="pt-3 text-[20px]">Payment Info:</h4>
          <h4>
            Status:{" "}
            {/* checks if the `status` property exists
                     in the `paymentInfo` object within the `data` object. */}
            {data?.paymentInfo?.status ? data?.paymentInfo?.status : "Not Paid"}
          </h4>
          <br />
          {data?.status === "Delivered" && (
            <div
              className={`${styles.button} text-white`}
              onClick={refundHandler}
            >
              Give a Refund
            </div>
          )}
        </div>
      </div>
      <br />

      <Link to="/">
        <div className={`${styles.button} text-white`}>Send Message</div>
      </Link>
      <br />
      <br />
    </div>
  );
};

export default UserOrderDetails;
