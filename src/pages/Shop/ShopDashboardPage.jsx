import React from "react";
import DashboardHeader from "../../components/Shop/Layout/DashboardHeader";
import DashboardSideBar from "../../components/Shop/Layout/DashboardSideBar";
import DashboardHero from "../../components/Shop/DashboardHero";



const ShopDashboardPage = () => {
    return (
        <div>
            <DashboardHeader />
            <div className="flex w-full flex-col items-stretch 800px:flex-row 800px:items-start 800px:justify-between">
                <div className="w-full 800px:w-[330px]">
                    <DashboardSideBar active={1} />
                </div>
                <DashboardHero />
            </div>
        </div>
    );
};

export default ShopDashboardPage;