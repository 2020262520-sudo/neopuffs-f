
"use client";

import Image from "@/components/common/SiteImage";

import {
    motion,
    useReducedMotion,
} from "framer-motion";

import {
    Sparkles,
    ArrowUpRight,
} from "lucide-react";

export default function ShopBanner() {
    const reduceMotion = useReducedMotion();

    return (
        <motion.section
            initial={
                reduceMotion
                    ? false
                    : { opacity: 0, y: 12 }
            }
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="
                relative isolate
                overflow-hidden
                rounded-[24px]
                sm:rounded-[32px]
                bg-white
                border border-black/[0.04]
                h-[200px]
                sm:h-[280px]
                lg:h-[340px]
            "
        >
            {/* 科技网格背景 */}
            <div
                aria-hidden="true"
                className="
                    absolute inset-0
                    pointer-events-none
                    opacity-[0.035]
                "
                style={{
                    backgroundImage: `
                        linear-gradient(
                            #0B101A 1px,
                            transparent 1px
                        ),
                        linear-gradient(
                            90deg,
                            #0B101A 1px,
                            transparent 1px
                        )
                    `,
                    backgroundSize: "26px 26px",
                    maskImage:
                        "linear-gradient(to left, black, transparent 85%)",
                }}
            />

            {/* 巨型背景文字 */}
            <span
                aria-hidden="true"
                className="
                    absolute
                    -bottom-8
                    sm:-bottom-14
                    lg:-bottom-20
                    left-2
                    select-none
                    pointer-events-none
                    whitespace-nowrap
                    text-[100px]
                    sm:text-[170px]
                    lg:text-[230px]
                    font-black
                    tracking-[-0.08em]
                    text-black/[0.025]
                "
            >
                NEO.
            </span>

            {/* 左侧文案 */}
            <motion.div
                initial={
                    reduceMotion
                        ? false
                        : { opacity: 0, x: -15 }
                }
                animate={{
                    opacity: 1,
                    x: 0,
                }}
                transition={{
                    duration: 0.6,
                    delay: reduceMotion ? 0 : 0.1,
                }}
                className="
                    absolute z-20
                    left-5
                    sm:left-10
                    lg:left-14
                    top-1/2
                    -translate-y-1/2
                    w-[56%]
                "
                style={{
                    top: "50%",
                    translateY: "-50%",
                }}
            >
                {/* 品牌标识 */}
                <div className="
                    flex items-center gap-2
                    text-[9px]
                    sm:text-xs
                    tracking-[2px]
                    text-[#808080]
                    whitespace-nowrap
                ">
                    <span className="relative flex h-2 w-2">

                        {!reduceMotion && (
                            <span className="
                                absolute inline-flex
                                h-full w-full
                                rounded-full
                                bg-[#0B101A]
                                opacity-40
                                animate-ping
                            " />
                        )}

                        <span className="
                            relative inline-flex
                            rounded-full
                            h-2 w-2
                            bg-[#0B101A]
                        " />
                    </span>

                    NEOPUFFONE / 01
                </div>

                {/* 主标题 */}
                <h1 className="
                    mt-3
                    text-[30px]
                    sm:text-[48px]
                    lg:text-[68px]
                    font-black
                    leading-[1.1]
                    tracking-[-0.06em]
                    whitespace-nowrap
                ">
                    品牌空间
                    <span className="text-[#AAAAAA]">
                        .
                    </span>
                </h1>

                {/* 副标题 */}
                <p className="
                    mt-3
                    text-[10px]
                    sm:text-sm
                    tracking-[1px]
                    text-[#808080]
                ">
                    DESIGN. IDENTITY. SPACE.
                </p>

                {/* 动态装饰线 */}
                <motion.div
                    initial={
                        reduceMotion
                            ? false
                            : { width: 0 }
                    }
                    animate={{ width: 38 }}
                    transition={{
                        duration: reduceMotion ? 0 : 0.8,
                        delay: reduceMotion ? 0 : 0.3,
                    }}
                    className="
                        mt-5
                        h-[3px]
                        bg-[#0B101A]
                        rounded-full
                    "
                />
            </motion.div>

            {/* 右侧品牌小狗 */}
            <div className="
                absolute
                right-0
                sm:right-8
                lg:right-16
                top-1/2
                -translate-y-1/2
                w-[44%]
                sm:w-[240px]
                lg:w-[300px]
                aspect-square
                pointer-events-none
            ">

                {/* 外层旋转轨道 */}
                <motion.div
                    animate={
                        reduceMotion
                            ? {}
                            : { rotate: 360 }
                    }
                    transition={{
                        duration: 20,
                        repeat: reduceMotion
                            ? 0
                            : Infinity,
                        ease: "linear",
                    }}
                    className="
                        absolute inset-[5%]
                        rounded-full
                        border border-black/10
                    "
                >
                    <span className="
                        absolute
                        top-[5%]
                        left-[24%]
                        w-2 h-2
                        rounded-full
                        bg-[#0B101A]
                    " />

                    <span className="
                        absolute
                        bottom-[8%]
                        right-[20%]
                        w-1.5 h-1.5
                        rounded-full
                        bg-[#BBBBBB]
                    " />
                </motion.div>

                {/* 内层反向旋转轨道 */}
                <motion.div
                    animate={
                        reduceMotion
                            ? {}
                            : { rotate: -360 }
                    }
                    transition={{
                        duration: 28,
                        repeat: reduceMotion
                            ? 0
                            : Infinity,
                        ease: "linear",
                    }}
                    className="
                        absolute inset-[12%]
                        rounded-full
                        border border-dashed
                        border-black/10
                    "
                />

                {/* 小狗底部动态阴影 */}
                <motion.div
                    animate={
                        reduceMotion
                            ? {}
                            : {
                                scaleX: [1, 0.85, 1],
                                opacity: [0.12, 0.06, 0.12],
                            }
                    }
                    transition={{
                        duration: 4,
                        repeat: reduceMotion
                            ? 0
                            : Infinity,
                        ease: "easeInOut",
                    }}
                    className="
                        absolute
                        bottom-[8%]
                        left-[20%]
                        right-[20%]
                        h-4
                        rounded-full
                        bg-black
                        blur-lg
                    "
                />

                {/* 小狗悬浮动画 */}
                <motion.div
                    animate={
                        reduceMotion
                            ? {}
                            : {
                                y: [0, -8, 0],
                                rotate: [-1.5, 1.5, -1.5],
                            }
                    }
                    transition={{
                        duration: 4,
                        repeat: reduceMotion
                            ? 0
                            : Infinity,
                        ease: "easeInOut",
                    }}
                    className="
                        absolute inset-0
                        z-10
                    "
                >
                    <Image
                        src="/images/icon.png"
                        alt="NeoPuffOne 品牌小狗"
                        fill
                        priority
                        unoptimized
                        sizes="(max-width: 640px) 180px, 300px"
                        className="
                            object-contain
                            object-center
                            scale-[1.15]
                            sm:scale-[1.2]
                            lg:scale-[1.25]
                            translate-x-[5px]
                            translate-y-[5px]
                        "
                    />
                </motion.div>

                {/* 星星装饰 */}
                <motion.div
                    animate={
                        reduceMotion
                            ? {}
                            : {
                                opacity: [0.4, 1, 0.4],
                                rotate: [0, 15, 0],
                            }
                    }
                    transition={{
                        duration: 3,
                        repeat: reduceMotion
                            ? 0
                            : Infinity,
                    }}
                    className="
                        absolute
                        top-[8%]
                        right-[8%]
                        z-20
                    "
                >
                    <Sparkles
                        size={20}
                        strokeWidth={1.5}
                    />
                </motion.div>

                <div className="
                    absolute
                    bottom-[15%]
                    left-0
                    z-20
                ">
                    <Sparkles
                        size={13}
                        strokeWidth={1.5}
                    />
                </div>

            </div>

            {/* 右下角编号 */}
            <div className="
                absolute
                bottom-3 right-4
                sm:bottom-5 sm:right-6
                flex items-center gap-1
                text-[8px]
                sm:text-[10px]
                tracking-[2px]
                text-[#AAAAAA]
            ">
                NP / 001
                <ArrowUpRight size={12} />
            </div>
        </motion.section>
    );
}
