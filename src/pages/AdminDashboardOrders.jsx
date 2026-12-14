import React, { useEffect, useState } from "react";
import AdminHeader from "../components/Layout/AdminHeader";
import AdminSideBar from "../components/Admin/Layout/AdminSideBar";
import FilterableDataGrid from "../components/common/FilterableDataGrid";
import { useDispatch, useSelector } from "react-redux";
import { getAllOrdersOfAdmin } from "../redux/actions/order";
import { formatPrice } from "../utils/currency";
import { formatDate } from "../utils/date";
import {
  compareFormattedDates,
  compareNumericValues,
  compareOrderStatuses,
} from "../utils/tableSort";

const AdminDashboardOrders = () => {
  const dispatch = useDispatch();

  const { adminOrders, adminOrderLoading } = useSelector(
    (state) => state.order
  );
  const [sortModel, setSortModel] = useState([
    { field: "status", sort: "asc" },
  ]);

  useEffect(() => {
    dispatch(getAllOrdersOfAdmin());
  }, []);

  const columns = [
    { field: "id", headerName: "Order ID", minWidth: 150, flex: 0.7 },

    {
      field: "status",
      headerName: "Status",
      minWidth: 130,
      flex: 0.7,
      sortComparator: compareOrderStatuses,
      cellClassName: (params) => {
        return params.getValue(params.id, "status") === "Delivered"
          ? "greenColor"
          : "redColor";
      },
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
      field: "createdAt",
      headerName: "Order Date",
      type: "number",
      minWidth: 130,
      flex: 0.8,
      sortComparator: compareFormattedDates,
    },
  ];

  const row = [];
  adminOrders &&
    adminOrders.forEach((item) => {
      row.push({
        id: item._id,
        itemsQty: item?.cart?.reduce((acc, item) => acc + item.qty, 0),
        total: formatPrice(item?.totalPrice),
        status: item?.status,
        createdAt: formatDate(item?.createdAt),
      });
    });
  return (
    <div>
      <AdminHeader />
      <div className="w-full min-w-0">
        <div className="flex w-full flex-col items-stretch 800px:flex-row 800px:items-start 800px:justify-between">
          <div className="w-full 800px:w-[330px]">
            <AdminSideBar active={2} />
          </div>

          <div className="min-w-0 flex-1 min-h-[45vh] pt-5 rounded flex justify-center">
            <div className="w-[97%] flex justify-center">
              <FilterableDataGrid
                rows={row}
                columns={columns}
                pageSize={4}
                disableSelectionOnClick
                autoHeight
                sortModel={sortModel}
                onSortModelChange={setSortModel}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboardOrders;
