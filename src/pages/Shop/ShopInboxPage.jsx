import React from 'react'
import DashboardHeader from '../../components/Shop/Layout/DashboardHeader'
import DashboardSideBar from '../../components/Shop/Layout/DashboardSideBar'
import DashboardMessages from "../../components/Shop/DashboardMessages";

const ShopInboxPage = () => {
    return (
        <div>
            <DashboardHeader />
            <div className="flex w-full flex-col items-stretch 800px:flex-row 800px:items-start 800px:justify-between">
                <div className="w-full 800px:w-[330px]">
                    <DashboardSideBar active={8} />
                </div>
                <DashboardMessages />
            </div>
        </div>
    )
}

export default ShopInboxPage