import React, { useState } from 'react'
import Header from '../components/Layout/Header'
import styles from "../styles/styles";
import ProfileSideBar from "../components/Profile/ProfileSidebar";
import ProfileContent from "../components/Profile/ProfileContent";
import { useLocation } from "react-router-dom";


const ProfilePage = () => {
    const location = useLocation();
    const [active, setActive] = useState(() =>
        new URLSearchParams(location.search).get("section") === "address" ? 7 : 1
    );
    return (
        <div>
            <Header />
            <div className={`${styles.section} flex flex-col bg-[#f5f5f5] py-5 800px:flex-row 800px:py-10`}>
                <div className="w-full 800px:w-[335px] 800px:sticky 800px:top-20">
                    <ProfileSideBar active={active} setActive={setActive} />
                </div>
                <ProfileContent active={active} />
            </div>
        </div>
    )
}

export default ProfilePage