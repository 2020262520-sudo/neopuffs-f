"use client";

import React, { useEffect, useState } from "react";
import Image from "@/components/common/SiteImage";
import { AnimatePresence, motion } from "framer-motion";
import {
    useFeedback,
    removeToast,
} from "@/lib/feedback";

export default function GlobalFeedback() {
    const { pendingCount, toasts } = useFeedback();

    const [visible, setVisible] = useState(false);

    const loading = pendingCount > 0;

    // 延迟显示，避免快速请求导致页面闪烁
    useEffect(() => {
        if (!loading) {
            setVisible(false);
            return;
        }

        const timer = setTimeout(() => {
            setVisible(true);
        }, 180);

        return () => clearTimeout(timer);
    }, [loading]);

    return (
        <>
            {/* 全局 Loading */}
            <AnimatePresence>
                {visible && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        role="status"
                        aria-live="polite"
                        className="
                            fixed inset-0 z-[9998]
                            flex items-center justify-center
                            bg-white/70 backdrop-blur-sm
                        "
                    >
                        <motion.div
                            initial={{
                                opacity: 0,
                                scale: 0.85,
                            }}
                            animate={{
                                opacity: 1,
                                scale: 1,
                            }}
                            exit={{
                                opacity: 0,
                                scale: 0.85,
                            }}
                            className="flex flex-col items-center"
                        >
                            {/* 小狗动画 */}
                            <div className="relative w-44 h-44 flex items-center justify-center">

                                {/* 蓝色背景光晕 */}
                                <motion.div
                                    animate={{
                                        scale: [1, 1.2, 1],
                                        opacity: [0.2, 0.4, 0.2],
                                    }}
                                    transition={{
                                        duration: 2,
                                        repeat: Infinity,
                                    }}
                                    className="
                                        absolute inset-5
                                        rounded-full
                                        bg-blue-400/40
                                        blur-2xl
                                    "
                                />

                                {/* 小狗悬浮 */}
                                <motion.div
                                    animate={{
                                        y: [0, -8, 0],
                                    }}
                                    transition={{
                                        duration: 1.8,
                                        repeat: Infinity,
                                        ease: "easeInOut",
                                    }}
                                    className="relative z-10"
                                >
                                    <Image
                                        src="/images/NeopuffoneLoading.gif"
                                        alt="NeoPuffOne Loading"
                                        width={180}
                                        height={180}
                                        unoptimized
                                        className="
                                            w-44 h-44
                                            object-contain
                                        "
                                    />
                                </motion.div>
                            </div>

                            {/* 品牌名称 */}
                            <h3 className="
                                mt-3 text-lg font-black
                                tracking-[4px] text-[#0B101A]
                            ">
                                NEOPUFFONE
                            </h3>

                            {/* 加载文字 */}
                            <p className="
                                mt-2 text-xs text-black/40
                                tracking-widest
                            ">
                                正在努力加载
                            </p>

                            {/* 动态圆点 */}
                            <div className="flex gap-2 mt-5">
                                {[0, 1, 2].map((index) => (
                                    <motion.span
                                        key={index}
                                        animate={{
                                            y: [0, -5, 0],
                                            opacity: [0.3, 1, 0.3],
                                        }}
                                        transition={{
                                            duration: 0.9,
                                            delay: index * 0.15,
                                            repeat: Infinity,
                                        }}
                                        className="
                                            w-2 h-2 rounded-full
                                            bg-blue-500
                                        "
                                    />
                                ))}
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* 全局 Toast */}
            <div
                aria-live="polite"
                className="
                    fixed top-6 left-1/2
                    -translate-x-1/2
                    z-[9999]
                    flex flex-col gap-3
                    w-max max-w-[90vw]
                    pointer-events-none
                "
            >
                <AnimatePresence>
                    {toasts.map((item) => (
                        <motion.div
                            layout
                            key={item.id}
                            initial={{
                                opacity: 0,
                                y: -25,
                                scale: 0.95,
                            }}
                            animate={{
                                opacity: 1,
                                y: 0,
                                scale: 1,
                            }}
                            exit={{
                                opacity: 0,
                                y: -15,
                                scale: 0.95,
                            }}
                            className="
                                pointer-events-auto
                                flex items-center gap-3
                                rounded-2xl bg-white
                                border border-black/5
                                px-5 py-4
                                shadow-[0_8px_40px_rgba(0,0,0,0.12)]
                            "
                        >
                            <div
                                className={`
                                    w-8 h-8 shrink-0
                                    rounded-full
                                    flex items-center
                                    justify-center
                                    font-bold
                                    ${item.type === "success"
                                        ? "bg-green-50 text-green-600"
                                        : item.type === "error"
                                            ? "bg-red-50 text-red-600"
                                            : "bg-blue-50 text-blue-600"
                                    }
                                `}
                            >
                                {item.type === "success"
                                    ? "✓"
                                    : item.type === "error"
                                        ? "!"
                                        : "i"}
                            </div>

                            <span className="text-sm font-medium text-[#0B101A]">
                                {item.message}
                            </span>

                            <button
                                type="button"
                                aria-label="关闭提示"
                                onClick={() => removeToast(item.id)}
                                className="
                                    ml-3 text-lg text-black/30
                                    hover:text-black
                                "
                            >
                                ×
                            </button>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>
        </>
    );
}