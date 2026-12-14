import React, { useCallback, useState } from "react";
import styles from "../../styles/styles";
import { Country, State } from "country-state-city";
import { Link, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { useEffect } from "react";
import { toast } from "react-toastify";
import { calculateCartTotals, formatPrice } from "../../utils/currency";

const Checkout = () => {
    const { user } = useSelector((state) => state.user);
    const { cart } = useSelector((state) => state.cart);
    const hasSavedAddress = Boolean(user?.addresses?.length);
    const [country, setCountry] = useState("");
    const [city, setCity] = useState("");
    const [userInfo, setUserInfo] = useState(false);
    const [address1, setAddress1] = useState("");
    const [address2, setAddress2] = useState("");
    const [zipCode, setZipCode] = useState(null);
    const [selectedAddress, setSelectedAddress] = useState("");
    const navigate = useNavigate();

    const applySavedAddress = useCallback((address) => {
        setSelectedAddress(String(address._id || address.addressType));
        setAddress1(address.address1 || "");
        setAddress2(address.address2 || "");
        setZipCode(address.zipCode ?? null);
        setCountry(address.country || "");
        setCity(address.city || "");
    }, []);

    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    useEffect(() => {
        const addresses = user?.addresses || [];
        const homeAddress = addresses.find(
            (address) => address.addressType?.toLowerCase() === "home"
        );

        setSelectedAddress("");
        if (homeAddress) {
            applySavedAddress(homeAddress);
            setUserInfo(true);
        }
    }, [user, applySavedAddress]);

    const paymentSubmit = () => {
        if (cart.length === 0) {
            toast.error("Your cart is empty.");
            return;
        }

        if (!hasSavedAddress) {
            toast.error("Save a delivery address in your profile before continuing.");
            return;
        }

        if (address1 === "" || address2 === "" || zipCode === null || country === "" || city === "") {
            toast.error("Please choose your delivery address!")
        } else {
            const shippingAddress = {
                address1,
                address2,
                zipCode,
                country,
                city,
            };

            const orderData = {
                cart,
                ...cartTotals,
                shippingAddress,
                user,
            }

            // update local storage with the updated orders array
            localStorage.setItem("latestOrder", JSON.stringify(orderData));
            navigate("/payment");
        }
    };

    const cartTotals = calculateCartTotals(cart);
    const { subTotalPrice, totalPrice } = cartTotals;

    return (
        <div className="w-full flex flex-col items-center py-8">
            <div className="w-[90%] 1000px:w-[70%] block 800px:flex">
                <div className="w-full 800px:w-[65%]">
                    {!hasSavedAddress && (
                        <div
                            role="alert"
                            className="mb-4 rounded-md border border-amber-300 bg-amber-50 p-4 text-amber-900"
                        >
                            Add a saved delivery address to your account before placing an order.{" "}
                            <Link
                                to="/profile"
                                className="font-semibold underline"
                            >
                                Go to your profile
                            </Link>
                        </div>
                    )}
                    <ShippingInfo
                        user={user}
                        country={country}
                        setCountry={setCountry}
                        city={city}
                        setCity={setCity}
                        userInfo={userInfo}
                        setUserInfo={setUserInfo}
                        selectedAddress={selectedAddress}
                        applySavedAddress={applySavedAddress}
                        address1={address1}
                        setAddress1={setAddress1}
                        address2={address2}
                        setAddress2={setAddress2}
                        zipCode={zipCode}
                        setZipCode={setZipCode}
                    />
                </div>
                <div className="w-full 800px:w-[35%] 800px:mt-0 mt-8">
                    <CartData
                        totalPrice={totalPrice}
                        subTotalPrice={subTotalPrice}
                    />
                </div>
            </div>
            <button
                type="button"
                disabled={!hasSavedAddress}
                className={`${styles.button} w-[150px] 800px:w-[280px] mt-10 disabled:cursor-not-allowed disabled:opacity-50`}
                onClick={paymentSubmit}
            >
                <h5 className="text-white">Go to Payment</h5>
            </button>
        </div>
    );
};

const ShippingInfo = ({
    user,
    country,
    setCountry,
    city,
    setCity,
    userInfo,
    setUserInfo,
    selectedAddress,
    applySavedAddress,
    address1,
    setAddress1,
    address2,
    setAddress2,
    zipCode,
    setZipCode,
}) => {
    return (
        <div className="w-full 800px:w-[95%] bg-white rounded-md p-5 pb-8">
            <h5 className="text-[18px] font-[500]">Shipping Address</h5>
            <br />
            <form>
                <div className="w-full flex pb-3">
                    <div className="w-[50%]">
                        <label className="block pb-2">Full Name</label>
                        <input
                            type="text"
                            value={user && user.name}
                            required
                            className={`${styles.input} !w-[95%]`}
                        />
                    </div>
                    <div className="w-[50%]">
                        <label className="block pb-2">Email Address</label>
                        <input
                            type="email"
                            value={user && user.email}
                            required
                            className={`${styles.input}`}
                        />
                    </div>
                </div>

                <div className="w-full flex pb-3">
                    <div className="w-[50%]">
                        <label className="block pb-2">Phone Number</label>
                        <input
                            type="number"
                            required
                            value={user && user.phoneNumber}
                            className={`${styles.input} !w-[95%]`}
                        />
                    </div>
                    <div className="w-[50%]">
                        <label className="block pb-2">Zip Code</label>
                        <input
                            type="number"
                            value={zipCode}
                            onChange={(e) => setZipCode(e.target.value)}
                            required
                            className={`${styles.input}`}
                        />
                    </div>
                </div>

                <div className="w-full flex pb-3">
                    <div className="w-[50%]">
                        <label className="block pb-2">Country</label>
                        <select
                            className="w-[95%] border h-[40px] rounded-[5px]"
                            value={country}
                            onChange={(e) => setCountry(e.target.value)}
                        >
                            <option className="block pb-2" value="">
                                Choose your country
                            </option>
                            {Country &&
                                Country.getAllCountries().map((item) => (
                                    <option key={item.isoCode} value={item.isoCode}>
                                        {item.name}
                                    </option>
                                ))}
                        </select>
                    </div>
                    <div className="w-[50%]">
                        <label className="block pb-2">Province</label>
                        <select
                            className="w-[95%] border h-[40px] rounded-[5px]"
                            value={city}
                            onChange={(e) => setCity(e.target.value)}
                        >
                            <option className="block pb-2" value="">
                                Choose your province
                            </option>
                            {State &&
                                State.getStatesOfCountry(country).map((item) => (
                                    <option key={item.isoCode} value={item.isoCode}>
                                        {item.name}
                                    </option>
                                ))}
                        </select>
                    </div>
                </div>

                <div className="w-full flex pb-3">
                    <div className="w-[50%]">
                        <label className="block pb-2">Address1</label>
                        <input
                            type="address"
                            required
                            value={address1}
                            onChange={(e) => setAddress1(e.target.value)}
                            className={`${styles.input} !w-[95%]`}
                        />
                    </div>
                    <div className="w-[50%]">
                        <label className="block pb-2">Address2</label>
                        <input
                            type="address"
                            value={address2}
                            onChange={(e) => setAddress2(e.target.value)}
                            required
                            className={`${styles.input}`}
                        />
                    </div>
                </div>

                <div></div>
            </form>
            <h5
                className="text-[18px] cursor-pointer inline-block"
                onClick={() => setUserInfo(!userInfo)}
            >
                Choose From saved address
            </h5>
            {userInfo && (
                <div>
                    {user &&
                        user.addresses.map((item) => (
                            <label
                                key={item._id || item.addressType}
                                className="w-full flex mt-1 items-center cursor-pointer"
                            >
                                <input
                                    type="radio"
                                    className="mr-3"
                                    name="saved-shipping-address"
                                    value={String(item._id || item.addressType)}
                                    checked={selectedAddress === String(item._id || item.addressType)}
                                    onChange={() => applySavedAddress(item)}
                                />
                                <h2>{item.addressType}</h2>
                            </label>
                        ))}
                </div>
            )}
        </div>
    );
};

const CartData = ({
    totalPrice,
    subTotalPrice,
}) => {
    return (
        <div className="w-full bg-[#fff] rounded-md p-5 pb-8">
            <div className="flex justify-between">
                <h3 className="text-[16px] font-[400] text-[#000000a4]">subtotal:</h3>
                <h5 className="text-[18px] font-[600]">{formatPrice(subTotalPrice)}</h5>
            </div>
            <h5 className="text-[18px] font-[600] text-end pt-3">{formatPrice(totalPrice)}</h5>
        </div>
    );
};

export default Checkout;