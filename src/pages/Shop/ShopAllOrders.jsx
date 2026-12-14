import React from 'react'
import DashboardHeader from '../../components/Shop/Layout/DashboardHeader'
import DashboardSideBar from '../../components/Shop/Layout/DashboardSideBar'
import AllOrders from "../../components/Shop/AllOrders";

const ShopAllOrders = () => {
    return (
        <div>
            <DashboardHeader />
            <div className="flex w-full flex-col 800px:flex-row 800px:justify-between">
                <div className="w-full 800px:w-[330px]">
                    <DashboardSideBar active={2} />
                </div>
                <div className="min-w-0 flex-1 justify-center flex">
                    <AllOrders />
                </div>
            </div>
        </div>
    )
}

export default ShopAllOrders