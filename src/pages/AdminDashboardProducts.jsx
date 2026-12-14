import React from "react";
import AdminHeader from "../components/Layout/AdminHeader";
import AdminSideBar from "../components/Admin/Layout/AdminSideBar";
import AllProducts from "../components/Admin/AllProducts";

const AdminDashboardProducts = () => {
  return (
    <div>
      <AdminHeader />
      <div className="w-full min-w-0">
        <div className="flex w-full flex-col items-stretch 800px:flex-row 800px:items-start 800px:justify-between">
          <div className="w-full 800px:w-[330px]">
            <AdminSideBar active={4} />
          </div>
          <AllProducts />
        </div>
      </div>
    </div>
  );
};

export default AdminDashboardProducts;
