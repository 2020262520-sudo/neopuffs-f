
"use client";

import { motion } from "framer-motion";
import {
    LayoutGrid,
    Layers,
    Box,
    Package,
    ArrowUpRight,
} from "lucide-react";

import type { ProductCategory } from "@/api/product";

interface ShopCategoriesProps {
    activeCategory: ProductCategory;
    onCategoryChange: (category: ProductCategory) => void;
}

const categories = [
    {
        value: "ALL",
        label: "全部分类",
        english: "ALL COLLECTION",
        icon: LayoutGrid,
    },
    {
        value: "01",
        label: "一次性",
        english: "CATEGORY 01",
        icon: Layers,
    },
    {
        value: "02",
        label: "换弹式 02",
        english: "CATEGORY 02",
        icon: Box,
    },
    {
        value: "03",
        label: "韩国品 03",
        english: "CATEGORY 03",
        icon: Package,
    },
] as const;

export default function ShopCategories({
    activeCategory,
    onCategoryChange,
}: ShopCategoriesProps) {
    return (
        <section className="mt-6 sm:mt-8">

            {/* 分类标题 */}
            <div className="flex items-center justify-between mb-4">
                <div>
                    <div className="
                        flex items-center gap-2
                        text-[10px]
                        tracking-[2px]
                        text-[#808080]
                    ">
                        <span className="
                            w-1.5 h-1.5
                            rounded-full
                            bg-[#0B101A]
                        " />

                        CATEGORY NAVIGATION
                    </div>

                    <h2 className="
                        mt-2
                        text-xl sm:text-2xl
                        font-black
                        tracking-tight
                    ">
                        分类导航
                        <span className="text-[#AAAAAA]">
                            .
                        </span>
                    </h2>
                </div>

                <span className="
                    text-[10px]
                    tracking-[2px]
                    text-[#999999]
                ">
                    01 — 04
                </span>
            </div>

            {/* 分类卡片 */}
            <div className="
                grid
                grid-cols-2
                lg:grid-cols-4
                gap-3 sm:gap-4
            ">
                {categories.map((category, index) => {
                    const active =
                        activeCategory === category.value;

                    const Icon = category.icon;

                    return (
                        <motion.button
                            key={category.value}
                            type="button"
                            aria-pressed={active}

                            onClick={() => {
                                onCategoryChange(
                                    category.value
                                );
                            }}

                            initial={{
                                opacity: 0,
                                y: 10,
                            }}

                            animate={{
                                opacity: 1,
                                y: 0,
                            }}

                            transition={{
                                duration: 0.3,
                                delay: index * 0.05,
                            }}

                            whileTap={{
                                scale: 0.97,
                            }}

                            className={`
                                relative
                                overflow-hidden
                                min-h-[125px]
                                sm:min-h-[150px]
                                rounded-[22px]
                                border
                                p-4 sm:p-5
                                text-left
                                transition-colors
                                duration-300
                                ${active
                                    ? "bg-[#0B101A] text-white border-[#0B101A]"
                                    : "bg-white text-[#0B101A] border-black/5 hover:border-black/30"
                                }
                            `}
                        >
                            {/* 背景装饰 */}
                            <div className={`
                                absolute
                                -right-8 -bottom-10
                                w-32 h-32
                                rounded-full
                                border
                                pointer-events-none
                                ${active
                                    ? "border-white/10"
                                    : "border-black/5"
                                }
                            `} />

                            {/* 顶部图标 */}
                            <div className="
                                relative
                                flex items-center
                                justify-between
                            ">
                                <div className={`
                                    w-10 h-10
                                    rounded-xl
                                    flex items-center
                                    justify-center
                                    ${active
                                        ? "bg-white/10"
                                        : "bg-[#F3F2F2]"
                                    }
                                `}>
                                    <Icon
                                        size={21}
                                        strokeWidth={1.5}
                                    />
                                </div>

                                <ArrowUpRight
                                    size={17}
                                    strokeWidth={1.5}
                                    className={`
                                        ${active
                                            ? "text-white"
                                            : "text-[#AAAAAA]"
                                        }
                                    `}
                                />
                            </div>

                            {/* 分类名称 */}
                            <div className="relative mt-5">
                                <h3 className="
                                    text-base
                                    sm:text-lg
                                    font-bold
                                ">
                                    {category.label}
                                </h3>

                                <p className={`
                                    mt-1
                                    text-[9px]
                                    sm:text-[10px]
                                    tracking-[1.5px]
                                    ${active
                                        ? "text-white/50"
                                        : "text-[#999999]"
                                    }
                                `}>
                                    {category.english}
                                </p>
                            </div>

                            {/* 选中指示器 */}
                            {active && (
                                <motion.div
                                    layoutId="shop-category-active"
                                    className="
                                        absolute
                                        bottom-0
                                        left-5
                                        w-8 h-[3px]
                                        rounded-full
                                        bg-white
                                    "
                                />
                            )}
                        </motion.button>
                    );
                })}
            </div>
        </section>
    );
}
