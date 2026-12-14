import React from 'react'
import DashboardHeader from '../../components/Shop/Layout/DashboardHeader'
import DashboardSideBar from '../../components/Shop/Layout/DashboardSideBar'
import CreateProduct from "../../components/Shop/CreateProduct";

const ShopCreateProduct = () => {
    return (
        <div>
            <DashboardHeader />
            <div className="flex w-full flex-col items-stretch 800px:flex-row 800px:items-center 800px:justify-between">
                <div className="w-full 800px:w-[330px]">
                    <DashboardSideBar active={4} />
                </div>
                <div className="min-w-0 flex-1 justify-center flex">
                    <CreateProduct />
                </div>
            </div>
        </div>
    )
}

export default ShopCreateProduct