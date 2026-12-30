"use client";

import React from "react";
import { usePathname } from "next/navigation";
import TopBanner from "@/components/layout/Banner/TopBanner";
import TopNavbar from "@/components/layout/Navbar/TopNavbar";
import Footer from "@/components/layout/Footer";
import HolyLoader from "holy-loader";
import Providers from "./providers";

export default function LayoutSwitch({
    children,
}: {
    children: React.ReactNode;
}) {
    const pathname = usePathname();

    // 不使用商城布局的路由
    const blankRoutes = ["/user/login", "/user/register", "/user/usercenter"];

    const isBlankPage = blankRoutes.includes(pathname);

    if (isBlankPage) {
        return <Providers>{children}</Providers>;
    }

    return (
        <>
            <HolyLoader color="#868686" />
            <TopBanner />
            <Providers>
                <TopNavbar />
                {children}
            </Providers>
            <Footer />
        </>
    );
}