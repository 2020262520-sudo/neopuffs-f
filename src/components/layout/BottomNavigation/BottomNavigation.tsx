
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useOrderCounts } from "@/lib/hooks/useOrderCounts";
import {
    motion,
    AnimatePresence,
    useReducedMotion,
} from "framer-motion";

import {
    LayoutGrid,
    ShoppingCart,
    Package,
    UserRound,
} from "lucide-react";

import { useAppSelector } from "@/lib/hooks/redux";
import { getOrderCountApi } from "@/api/order";
import { getAccessToken } from "@/lib/auth";
import type { OrderCount } from "@/types/order";

// 订单数量刷新间隔：30秒
const REFRESH_INTERVAL = 30 * 1000;

// 不显示底部导航的页面
const hiddenRoutes = [
    "/user/login",
    "/user/register",
];

// 导航配置
const navigationList = [
    {
        key: "shop",
        label: "商品",
        href: "/shop",
        icon: LayoutGrid,
    },
    {
        key: "cart",
        label: "购物车",
        href: "/cart",
        icon: ShoppingCart,
    },
    {
        key: "orders",
        label: "订单",
        href: "/user/orders",
        icon: Package,
    },
    {
        key: "personal",
        label: "个人",
        href: "/user/usercenter",
        icon: UserRound,
    },
] as const;

type NavigationKey =
    (typeof navigationList)[number]["key"];

// 数字角标组件
interface CountBadgeProps {
    count: number;
    reduceMotion: boolean | null;
}

const CountBadge = ({
    count,
    reduceMotion,
}: CountBadgeProps) => {
    return (
        <AnimatePresence>
            {count > 0 && (
                <motion.span
                    key="count-badge"
                    initial={
                        reduceMotion
                            ? false
                            : {
                                scale: 0,
                                opacity: 0,
                            }
                    }
                    animate={{
                        scale: 1,
                        opacity: 1,
                    }}
                    exit={{
                        scale: 0,
                        opacity: 0,
                    }}
                    transition={
                        reduceMotion
                            ? { duration: 0 }
                            : {
                                type: "spring",
                                stiffness: 500,
                                damping: 25,
                            }
                    }
                    className="
                        absolute
                        -top-[7px]
                        -right-[12px]
                        z-20
                        flex
                        items-center
                        justify-center
                        min-w-[18px]
                        h-[18px]
                        px-[4px]
                        rounded-full

                        text-white
                        text-[10px]
                        font-bold
                        leading-none
                        border border-white
                    bg-[#0B101A]
shadow-[0_2px_6px_rgba(0,0,0,0.25)]
                        pointer-events-none
                        whitespace-nowrap
                    "
                >
                    {count > 99 ? "99+" : count}
                </motion.span>
            )}
        </AnimatePresence>
    );
};

const BottomNavigation = () => {
    const pathname = usePathname();
    const reduceMotion = useReducedMotion();

    // 购物车总数量，直接使用 Redux 已有字段
    const cartCount = useAppSelector(
        (state) => state.carts.cart?.totalQuantities ?? 0,
    );
    // 判断当前页面是否隐藏底部导航
    const isHidden = hiddenRoutes.some(
        (route) =>
            pathname === route ||
            pathname.startsWith(`${route}/`),
    );

    // 使用公共订单统计
    const orderCounts = useOrderCounts(!isHidden);


    // 各订单状态数量
    const unpaidCount = Number(
        orderCounts?.unpaid ?? 0,
    );

    const tobeverifiedCount = Number(
        orderCounts?.tobeverified ?? 0,
    );

    const pendingCount = Number(
        orderCounts?.pending ?? 0,
    );

    const shippingCount = Number(
        orderCounts?.shipping ?? 0,
    );

    // 订单角标：全部未完成订单
    const orderCount =
        unpaidCount +
        tobeverifiedCount +
        pendingCount +
        shippingCount;

    // 个人角标：需要用户主动处理的事项
    const personalCount =
        unpaidCount + shippingCount;

    // 各导航角标数量
    const badgeCounts: Record<NavigationKey, number> = {
        shop: 0,
        cart: cartCount,
        orders: orderCount,
        personal: personalCount,
    };

    // 登录、注册页面不显示底部导航
    if (isHidden) {
        return null;
    }

    // 判断当前导航是否选中
    const isActive = (href: string) => {
        if (href === "/") {
            return pathname === "/";
        }

        return (
            pathname === href ||
            pathname.startsWith(`${href}/`)
        );
    };

    return (
        <motion.nav
            aria-label="底部导航"
            initial={
                reduceMotion
                    ? false
                    : {
                        y: 80,
                        opacity: 0,
                    }
            }
            animate={{
                y: 0,
                opacity: 1,
            }}
            transition={{
                duration: reduceMotion ? 0 : 0.5,
                ease: [0.22, 1, 0.36, 1],
            }}
            className="
                fixed
                left-0 right-0
                z-[100]
                px-4
                md:hidden
                pointer-events-none
            "
            style={{
                bottom:
                    "calc(12px + env(safe-area-inset-bottom, 0px))",
            }}
        >
            <div
                className="
                    relative
                    mx-auto
                    max-w-[480px]
                    grid grid-cols-4
                    gap-1
                    p-1.5
                    rounded-[32px]
                    bg-white/90
                    backdrop-blur-xl
                    border border-black/[0.06]
                    shadow-[0_8px_35px_rgba(0,0,0,0.12)]
                    pointer-events-auto
                "
            >
                {navigationList.map((item) => {
                    const Icon = item.icon;
                    const active = isActive(item.href);
                    const count = badgeCounts[item.key];

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            aria-current={
                                active
                                    ? "page"
                                    : undefined
                            }
                            aria-label={
                                count > 0
                                    ? `${item.label}，${count}项`
                                    : item.label
                            }
                            className="
                                relative
                                flex flex-col
                                items-center
                                justify-center
                                min-w-0
                                h-[60px]
                                rounded-[26px]
                                outline-none
                                focus-visible:ring-2
                                focus-visible:ring-black
                                select-none
                                touch-manipulation
                            "
                        >
                            {/* 滑动选中背景 */}
                            {active && (
                                <motion.div
                                    layoutId="bottom-nav-active"
                                    initial={false}
                                    transition={
                                        reduceMotion
                                            ? { duration: 0 }
                                            : {
                                                type: "spring",
                                                stiffness: 400,
                                                damping: 32,
                                                mass: 0.8,
                                            }
                                    }
                                    className="
                                        absolute inset-0
                                        rounded-[26px]
                                        bg-[#0B101A]
                                        shadow-[0_3px_10px_rgba(0,0,0,0.12)]
                                    "
                                />
                            )}

                            {/* 图标和文字 */}
                            <motion.div
                                whileTap={
                                    reduceMotion
                                        ? {}
                                        : { scale: 0.85 }
                                }
                                className="
                                    relative z-10
                                    flex flex-col
                                    items-center
                                    justify-center
                                    gap-1
                                    w-full h-full
                                "
                            >
                                {/* 图标 */}
                                <motion.div
                                    className="relative"
                                    animate={{
                                        y: active ? -1 : 0,
                                    }}
                                    transition={{
                                        duration:
                                            reduceMotion
                                                ? 0
                                                : 0.2,
                                    }}
                                >
                                    <Icon
                                        size={23}
                                        strokeWidth={
                                            active ? 2.1 : 1.7
                                        }
                                        className={`
                                            transition-colors
                                            duration-200
                                            ${active
                                                ? "text-white"
                                                : "text-[#0B101A]"
                                            }
                                        `}
                                    />

                                    {/* 数字角标 */}
                                    <CountBadge
                                        count={count}
                                        reduceMotion={
                                            reduceMotion
                                        }
                                    />
                                </motion.div>

                                {/* 导航文字 */}
                                <span
                                    className={`
                                        text-[10px]
                                        leading-none
                                        tracking-[0.5px]
                                        transition-colors
                                        duration-200
                                        ${active
                                            ? "text-white font-semibold"
                                            : "text-[#808080] font-medium"
                                        }
                                    `}
                                >
                                    {item.label}
                                </span>
                            </motion.div>
                        </Link>
                    );
                })}
            </div>
        </motion.nav>
    );
};

export default BottomNavigation;
