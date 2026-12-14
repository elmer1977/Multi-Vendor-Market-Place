import React from "react";
import AdminHeader from "../components/Layout/AdminHeader";
import AdminSideBar from "../components/Admin/Layout/AdminSideBar";
import AllUsers from "../components/Admin/AllUsers";

const AdminDashboardUsers = () => {
  return (
    <div>
      <AdminHeader />
      <div className="w-full min-w-0">
        <div className="flex w-full flex-col items-stretch 800px:flex-row 800px:items-start 800px:justify-between">
          <div className="w-full 800px:w-[330px]">
            <AdminSideBar active={3} />
          </div>
          <AllUsers />
        </div>
      </div>
    </div>
  );
};

export default AdminDashboardUsers;
