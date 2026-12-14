import React from 'react'
import DashboardHeader from '../../components/Shop/Layout/DashboardHeader'
import CreateEvent from "../../components/Shop/CreateEvent";
import DashboardSideBar from '../../components/Shop/Layout/DashboardSideBar';

const ShopCreateEvents = () => {
    return (
        <div>
            <DashboardHeader />
            <div className="flex w-full flex-col items-stretch 800px:flex-row 800px:items-center 800px:justify-between">
                <div className="w-full 800px:w-[330px]">
                    <DashboardSideBar active={6} />
                </div>
                <div className="min-w-0 flex-1 justify-center flex">
                    <CreateEvent />
                </div>
            </div>
        </div>
    )
}

export default ShopCreateEvents