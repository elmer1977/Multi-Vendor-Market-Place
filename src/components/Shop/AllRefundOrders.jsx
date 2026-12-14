import { Button } from "@material-ui/core";
import FilterableDataGrid from "../common/FilterableDataGrid";
import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import Loader from "../Layout/Loader";
import { getAllOrdersOfShop } from "../../redux/actions/order";
import { formatPrice } from "../../utils/currency";
import { AiOutlineArrowRight } from "react-icons/ai";
import { compareNumericValues } from "../../utils/tableSort";
import { compareFormattedDates } from "../../utils/tableSort";
import { formatDate } from "../../utils/date";

const AllRefundOrders = () => {
    const { orders, isLoading } = useSelector((state) => state.order);
    const { seller } = useSelector((state) => state.seller);

    const dispatch = useDispatch();

    useEffect(() => {
        dispatch(getAllOrdersOfShop(seller._id));
    }, [dispatch]);

    const refundOrders = orders && orders.filter((item) => item.status === "Processing refund" || item.status === "Refund Success");

    const columns = [
        { field: "id", headerName: "Order ID", minWidth: 150, flex: 0.7 },

        {
            field: "status",
            headerName: "Status",
            minWidth: 130,
            flex: 0.7,
            sortable: true,
            cellClassName: (params) => {
                return params.getValue(params.id, "status") === "Delivered"
                    ? "greenColor"
                    : "redColor";
            },
        },
        {
            field: "createdAt",
            headerName: "Order Date",
            minWidth: 130,
            flex: 0.8,
            sortComparator: compareFormattedDates,
        },
        {
            field: "itemsQty",
            headerName: "Items Qty",
            type: "number",
            minWidth: 130,
            flex: 0.7,
        },

        {
            field: "total",
            headerName: "Total",
            type: "number",
            minWidth: 130,
            flex: 0.8,
            sortComparator: compareNumericValues,
        },

        {
            field: " ",
            flex: 1,
            minWidth: 150,
            headerName: "",
            type: "number",
            sortable: false,
            renderCell: (params) => {
                return (
                    <>
                        <Link to={`/order/${params.id}`}>
                            <Button>
                                <AiOutlineArrowRight size={20} />
                            </Button>
                        </Link>
                    </>
                );
            },
        },
    ];

    const row = [];

    refundOrders &&
        refundOrders.forEach((item) => {
            row.push({
                id: item._id,
                itemsQty: item.cart.length,
                total: formatPrice(item.totalPrice),
                status: item.status,
                createdAt: formatDate(item.createdAt),
            });
        });

    return (
        <>
            {isLoading ? (
                <Loader />
            ) : (
                <div className="min-w-0 flex-1 mx-2 800px:mx-8 pt-1 mt-6 800px:mt-10 bg-white">
                    <FilterableDataGrid
                        rows={row}
                        columns={columns}
                        pageSize={10}
                        disableSelectionOnClick
                        autoHeight
                    />
                </div>
            )}
        </>
    );
};

export default AllRefundOrders;