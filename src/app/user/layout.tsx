"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { isLoggedIn } from "@/lib/auth";

export default function UserLayout({
    children,
}: {
    children: ReactNode;
}) {
    const router = useRouter();
    const pathname = usePathname();

    const [allowedPath, setAllowedPath] = useState("");

    const isPublic =
        pathname === "/user/login" ||
        pathname === "/user/register";

    useEffect(() => {
        if (isPublic) return;

        const check = () => {
            if (isLoggedIn()) {
                setAllowedPath(pathname);
                return;
            }

            setAllowedPath("");

            const next =
                window.location.pathname +
                window.location.search;

            router.replace(
                "/user/login?next=" + encodeURIComponent(next),
            );
        };

        check();

        const timer = window.setInterval(check, 1000);

        window.addEventListener("storage", check);
        window.addEventListener("focus", check);
        window.addEventListener("neopuff-auth-change", check);

        return () => {
            window.clearInterval(timer);
            window.removeEventListener("storage", check);
            window.removeEventListener("focus", check);
            window.removeEventListener("neopuff-auth-change", check);
        };
    }, [pathname, router, isPublic]);

    if (isPublic) return <>{children}</>;

    if (allowedPath !== pathname) {
        return (
            <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
                <div className="w-8 h-8 rounded-full border-2 border-gray-200 border-t-black animate-spin" />
                <p className="text-sm text-gray-500">
                    正在验证登录状态...
                </p>
            </div>
        );
    }

    return <>{children}</>;
}
