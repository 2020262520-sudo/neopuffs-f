
"use client";

import React, { useState } from "react";
import { toast } from "@/lib/feedback";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { loginApi } from "@/api/user";
import { saveAuth } from "@/lib/auth";
import Image from "@/components/common/SiteImage";
import { motion } from "framer-motion";
import { integralCF } from "@/styles/fonts";
import { cn } from "@/lib/utils";

const Login = () => {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [phone, setPhone] = useState("");
    const [password, setPassword] = useState("");
    const [remember, setRemember] = useState(false);

    const isValidPhone = /^1[3-9]\d{9}$/.test(phone);
    const canSubmit = isValidPhone && password.length > 0 && !loading;

    const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (loading) return;
        setError("");
        if (!isValidPhone || !password || new TextEncoder().encode(password).length > 72) {
            setError("请输入有效的手机号和密码");
            return;
        }
        setLoading(true);
        try {
            setLoading(true);

            const result = await loginApi({
                phone: `+86${phone}`,
                password,
            });

            saveAuth(result, remember);

            const next = new URLSearchParams(
                window.location.search
            ).get("next");

            let target = "/user/usercenter";

            if (next && next.startsWith("/") && !next.startsWith("//")) {
                try {
                    const url = new URL(next, window.location.origin);

                    if (
                        url.origin === window.location.origin &&
                        !["/user/login", "/user/register"].includes(url.pathname)
                    ) {
                        target = url.pathname + url.search + url.hash;
                    }
                } catch {
                    // 使用默认个人中心
                }
            }

            router.replace(target);
            router.refresh();

        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "登录失败"
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="min-h-[100dvh] grid grid-cols-1 lg:grid-cols-2 bg-white">

            {/* ==================== 品牌展示区域 ==================== */}

            <section className="relative isolate overflow-hidden bg-[#0B101A] text-white flex flex-col items-center justify-center px-6 pt-16 pb-8 lg:min-h-screen lg:py-16">

                {/* 背景氛围光 */}
                <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_center,rgba(0,132,255,0.25),transparent_70%)]" />

                {/* 背景网格 */}
                <div
                    className="absolute inset-0 opacity-[0.035] pointer-events-none"
                    style={{
                        backgroundImage:
                            "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)",
                        backgroundSize: "40px 40px",
                    }}
                />

                {/* 星球轨道 */}
                {[200, 260, 320, 380].map((size, index) => (
                    <div
                        key={size}
                        className="absolute rounded-full border border-white/10 pointer-events-none"
                        style={{
                            width: `${size}px`,
                            height: `${size}px`,
                            transform: `rotate(${index * 20}deg)`,
                        }}
                    />
                ))}

                <div className="absolute hidden lg:block w-[520px] h-[520px] rounded-full border border-white/10 pointer-events-none" />

                <div className="absolute hidden lg:block w-[640px] h-[640px] rounded-full border border-white/5 pointer-events-none" />

                {/* 返回首页 */}
                <Link
                    href="/"
                    className="absolute z-20 top-6 left-6 lg:top-10 lg:left-10 flex items-center gap-2 text-xs tracking-widest text-white/50 hover:text-white transition-colors"
                >
                    <span>←</span>
                    BACK TO HOME
                </Link>

                {/* 背景品牌水印 */}
                <div
                    aria-hidden="true"
                    className={cn(
                        integralCF.className,
                        "absolute bottom-0 left-1/2 -translate-x-1/2 text-[85px] lg:text-[180px] whitespace-nowrap text-white/[0.025] select-none pointer-events-none"
                    )}
                >
                    NEOPUFFONE
                </div>

                {/* 装饰星星 */}
                <motion.div
                    animate={{ rotate: 360 }}
                    transition={{
                        duration: 12,
                        repeat: Infinity,
                        ease: "linear",
                    }}
                    className="absolute top-[25%] right-[12%]"
                >
                    <Image
                        src="/icons/big-star.svg"
                        width={60}
                        height={60}
                        alt=""
                        className="w-8 lg:w-14 h-auto invert opacity-80"
                    />
                </motion.div>

                <motion.div
                    animate={{ rotate: -360 }}
                    transition={{
                        duration: 10,
                        repeat: Infinity,
                        ease: "linear",
                    }}
                    className="absolute bottom-[30%] left-[12%]"
                >
                    <Image
                        src="/icons/small-star.svg"
                        width={40}
                        height={40}
                        alt=""
                        className="w-5 lg:w-9 h-auto invert opacity-60"
                    />
                </motion.div>

                {/* 狗狗品牌 Logo */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.8 }}
                    className="relative z-10"
                >
                    {/* Logo 蓝色光晕 */}
                    <div className="absolute inset-0 rounded-full bg-blue-500/30 blur-[60px] pointer-events-none" />

                    {/* 狗狗悬浮动画 */}
                    <motion.div
                        animate={{ y: [0, -10, 0] }}
                        transition={{
                            duration: 5,
                            repeat: Infinity,
                            ease: "easeInOut",
                        }}
                        className="relative"
                    >
                        <Image
                            src="/images/icon.png"
                            alt="NeoPuffOne Logo"
                            width={420}
                            height={420}
                            priority
                            unoptimized
                            className="
                                w-[150px]
                                sm:w-[200px]
                                lg:w-[340px]
                                xl:w-[420px]
                                h-auto
                                object-contain
                                drop-shadow-[0_0_30px_rgba(0,132,255,0.4)]
                            "
                        />
                    </motion.div>
                </motion.div>

                {/* 品牌名称 */}
                <motion.div
                    initial={{ opacity: 0, y: 25 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                        duration: 0.6,
                        delay: 0.3,
                    }}
                    className="relative z-10 text-center mt-5"
                >
                    <h1
                        className={cn(
                            integralCF.className,
                            "text-3xl sm:text-4xl lg:text-5xl xl:text-6xl tracking-tight"
                        )}
                    >
                        NeoPuffOne
                    </h1>

                    <p className="mt-4 text-[10px] lg:text-xs tracking-[5px] text-blue-200/60">
                        EXPLORE YOUR WORLD
                    </p>

                    <div className="flex items-center justify-center gap-3 mt-5">
                        <div className="w-10 h-px bg-white/20" />

                        <span className="w-1.5 h-1.5 rounded-full bg-blue-400 shadow-[0_0_10px_#60a5fa]" />

                        <div className="w-10 h-px bg-white/20" />
                    </div>
                </motion.div>

                {/* PC 端版权 */}
                <div className="hidden lg:block absolute bottom-8 text-[10px] tracking-[3px] text-white/30">
                    © NEOPUFFONE. ALL RIGHTS RESERVED.
                </div>
            </section>

            {/* ==================== 登录表单区域 ==================== */}

            <section className="relative flex items-center justify-center px-6 py-10 sm:px-12 lg:py-16">

                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                        duration: 0.6,
                        delay: 0.2,
                    }}
                    className="w-full max-w-[420px]"
                >

                    {/* 登录标题 */}
                    <div className="mb-8">
                        <div className="flex items-center gap-2 mb-4">
                            <span className="w-2 h-2 rounded-full bg-blue-500" />

                            <span className="text-[11px] tracking-[4px] font-medium text-black/40">
                                MEMBER ACCESS
                            </span>
                        </div>

                        <h2 className="text-4xl lg:text-5xl font-bold tracking-tight">
                            欢迎回来
                            <span className="text-blue-500">.</span>
                        </h2>

                        <p className="mt-3 text-sm text-black/50">
                            登录您的 NeoPuffOne 账户
                        </p>
                    </div>

                    {/* 登录表单 */}
                    <form
                        onSubmit={handleLogin}
                        className="space-y-6"
                    >

                        {/* ================= 手机号码 ================= */}

                        <div>
                            <label
                                htmlFor="phone"
                                className="block text-sm font-medium mb-3"
                            >
                                手机号码
                            </label>

                            <div
                                className={cn(
                                    "flex items-center w-full h-14 rounded-2xl bg-[#F5F5F5] border border-transparent px-4 sm:px-5 transition-all duration-300",
                                    "focus-within:bg-white focus-within:border-black/30",
                                    phone.length === 11 &&
                                    !isValidPhone &&
                                    "border-red-400"
                                )}
                            >

                                {/* 手机图标 */}
                                <svg
                                    width="19"
                                    height="19"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.5"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    aria-hidden="true"
                                    className="shrink-0 text-black/40 mr-3"
                                >
                                    <rect
                                        x="6"
                                        y="2"
                                        width="12"
                                        height="20"
                                        rx="3"
                                    />

                                    <path d="M11 18h2" />
                                </svg>

                                {/* 固定中国大陆区号 */}
                                <div className="flex items-center gap-2 shrink-0">
                                    <span className="text-lg">
                                        🇨🇳
                                    </span>

                                    <span className="text-sm font-medium">
                                        +86
                                    </span>
                                </div>

                                {/* 分割线 */}
                                <div className="w-px h-5 bg-black/15 mx-3 sm:mx-4 shrink-0" />

                                {/* 手机号码输入框 */}
                                <input
                                    id="phone"
                                    type="tel"
                                    inputMode="numeric"
                                    autoComplete="tel-national"
                                    value={phone}
                                    maxLength={11}
                                    pattern="1[3-9][0-9]{9}"
                                    onChange={(e) =>
                                        setPhone(
                                            e.target.value
                                                .replace(/\D/g, "")
                                                .slice(0, 11)
                                        )
                                    }
                                    placeholder="请输入手机号码"
                                    required
                                    aria-invalid={
                                        phone.length === 11 &&
                                        !isValidPhone
                                    }
                                    className="flex-1 min-w-0 bg-transparent text-sm outline-none"
                                />

                                {/* 手机号验证成功 */}
                                {isValidPhone && (
                                    <motion.svg
                                        initial={{ scale: 0 }}
                                        animate={{ scale: 1 }}
                                        width="18"
                                        height="18"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        className="shrink-0 text-green-500 ml-2"
                                    >
                                        <path d="m5 12 4 4L19 6" />
                                    </motion.svg>
                                )}
                            </div>

                            {/* 手机号提示 */}
                            <div className="flex justify-between items-center mt-2">
                                {phone.length === 11 &&
                                    !isValidPhone ? (
                                    <p className="text-xs text-red-500">
                                        请输入有效的中国大陆手机号码
                                    </p>
                                ) : (
                                    <p
                                        className={cn(
                                            "text-xs",
                                            isValidPhone
                                                ? "text-green-500"
                                                : "text-black/40"
                                        )}
                                    >
                                        {isValidPhone
                                            ? "手机号码格式正确"
                                            : "仅支持中国大陆 +86 手机号码"}
                                    </p>
                                )}

                                <span className="text-[10px] text-black/30">
                                    {phone.length}/11
                                </span>
                            </div>
                        </div>

                        {/* 密码 */}
                        <div>
                            <label
                                htmlFor="password"
                                className="block text-sm font-medium mb-3"
                            >
                                密码
                            </label>

                            <div className="relative">
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    width="19"
                                    height="19"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.5"
                                    className="absolute left-5 top-1/2 -translate-y-1/2 text-black/40 pointer-events-none"
                                >
                                    <rect
                                        x="5"
                                        y="10"
                                        width="14"
                                        height="11"
                                        rx="3"
                                    />
                                    <path d="M8 10V7a4 4 0 0 1 8 0v3" />
                                </svg>

                                <input
                                    id="password"
                                    type={
                                        showPassword
                                            ? "text"
                                            : "password"
                                    }
                                    value={password}
                                    onChange={(e) =>
                                        setPassword(e.target.value)
                                    }
                                    placeholder="请输入密码"
                                    autoComplete="current-password"
                                    required
                                    className="w-full h-14 rounded-2xl bg-[#F5F5F5] border border-transparent pl-14 pr-16 text-sm outline-none focus:bg-white focus:border-black/30 transition-all duration-300"
                                />

                                <button
                                    type="button"
                                    aria-label={
                                        showPassword
                                            ? "隐藏密码"
                                            : "显示密码"
                                    }
                                    onClick={() =>
                                        setShowPassword(!showPassword)
                                    }
                                    className="absolute right-5 top-1/2 -translate-y-1/2 text-black/40 hover:text-black transition-colors"
                                >
                                    {showPassword ? (
                                        <svg
                                            width="20"
                                            height="20"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="1.5"
                                        >
                                            <path d="M3 3l18 18" />
                                            <path d="M10.5 10.5a2 2 0 0 0 3 3" />
                                            <path d="M9.8 5.2A11 11 0 0 1 12 5c6 0 10 7 10 7a17 17 0 0 1-3 3.8M6.5 6.5C3.6 8.5 2 12 2 12s4 7 10 7a10 10 0 0 0 4.5-1.2" />
                                        </svg>
                                    ) : (
                                        <svg
                                            width="20"
                                            height="20"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="1.5"
                                        >
                                            <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7Z" />
                                            <circle
                                                cx="12"
                                                cy="12"
                                                r="3"
                                            />
                                        </svg>
                                    )}
                                </button>
                            </div>
                        </div>

                        {/* 记住我 / 忘记密码 */}
                        <div className="flex items-center justify-between text-sm">
                            <label className="flex items-center gap-2 text-black/60 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={remember}
                                    onChange={(e) =>
                                        setRemember(e.target.checked)
                                    }
                                    className="w-4 h-4 accent-black cursor-pointer"
                                />

                                记住我
                            </label>
                        </div>

                        {error && (
                            <div role="alert" className="rounded-xl bg-red-50 border border-red-100 px-4 py-3 text-xs text-red-600">{error}</div>
                        )}
                        {/* 登录按钮 */}
                        <motion.button
                            type="submit"
                            disabled={!canSubmit}
                            whileHover={{ scale: 1.015 }}
                            whileTap={{ scale: 0.98 }}
                            className="group relative overflow-hidden w-full h-14 rounded-full bg-[#0B101A] text-white font-medium transition-all hover:shadow-[0_8px_30px_rgba(0,0,0,0.18)] disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                            <span className="absolute inset-0 bg-gradient-to-r from-transparent via-blue-500/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />

                            <span className="relative flex items-center justify-center gap-4">
                                {loading ? "正在登录..." : "登 录"}

                                <span className="group-hover:translate-x-1 transition-transform">
                                    →
                                </span>
                            </span>
                        </motion.button>
                    </form>

                    {/* 分割线 */}
                    <div className="flex items-center gap-4 my-8">
                        <div className="flex-1 h-px bg-black/10" />

                        <span className="text-[10px] tracking-wider text-black/40">
                            NEW TO NEOPUFFONE?
                        </span>

                        <div className="flex-1 h-px bg-black/10" />
                    </div>

                    {/* 注册按钮 */}
                    <Link
                        href="/user/register"
                        className="flex items-center justify-center w-full h-14 border border-black/15 rounded-full text-sm font-medium hover:bg-[#F2F0F1] hover:border-black/30 transition-all"
                    >
                        创建新账户
                    </Link>

                    {/* 服务条款 */}
                    <p className="mt-8 text-center text-xs leading-relaxed text-black/40">
                        登录即表示您同意我们的
                        <br />

                        <Link
                            href="/terms"
                            className="underline hover:text-black"
                        >
                            服务条款
                        </Link>

                        {" · "}

                        <Link
                            href="/privacy"
                            className="underline hover:text-black"
                        >
                            隐私政策
                        </Link>
                    </p>

                    {/* 移动端版权 */}
                    <div className="lg:hidden border-t border-black/5 mt-8 pt-5 text-center">
                        <p
                            className={cn(
                                integralCF.className,
                                "text-xs text-black/25"
                            )}
                        >
                            NeoPuffOne
                        </p>

                        <p className="mt-2 text-[9px] tracking-widest text-black/30">
                            ALL RIGHTS RESERVED.
                        </p>
                    </div>
                </motion.div>
            </section>
        </main>
    );
};

export default Login;
