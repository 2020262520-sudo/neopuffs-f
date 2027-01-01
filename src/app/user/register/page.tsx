
"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { registerApi } from "@/api/user";
import Image from "@/components/common/SiteImage";
import { motion } from "framer-motion";
import { integralCF } from "@/styles/fonts";
import { cn } from "@/lib/utils";

const Register = () => {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [username, setUsername] = useState("");
    const [phone, setPhone] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [agreed, setAgreed] = useState(false);
    const [error, setError] = useState("");

    // 中国大陆手机号校验
    const isValidPhone = /^1[3-9]\d{9}$/.test(phone);

    // 密码强度检测
    const passwordStrength = [
        password.length >= 8,
        /[A-Z]/.test(password) && /[a-z]/.test(password),
        /[0-9]/.test(password),
        /[^a-zA-Z0-9]/.test(password),
    ].filter(Boolean).length;

    const strengthLabels = [
        "较弱",
        "较弱",
        "一般",
        "良好",
        "强",
    ];

    const strengthColors = [
        "bg-gray-200",
        "bg-red-500",
        "bg-orange-400",
        "bg-blue-500",
        "bg-green-500",
    ];

    // 两次密码是否一致
    const passwordMismatch =
        confirmPassword.length > 0 &&
        password !== confirmPassword;

    // 是否允许提交
    const canSubmit =
        username.trim().length > 0 &&
        isValidPhone &&
        password.length >= 8 &&
        password === confirmPassword &&
        agreed && !loading && username.trim().length <= 30 &&
        new TextEncoder().encode(password).length <= 72;

    // 注册
    const handleRegister = async (
        e: React.FormEvent<HTMLFormElement>
    ) => {
        e.preventDefault();
        if (loading) return;
        setError("");

        if (!username.trim()) {
            setError("请输入用户名");
            return;
        }

        if (!isValidPhone) {
            setError("请输入有效的中国大陆手机号码");
            return;
        }

        if (password.length < 8) {
            setError("密码长度不能少于 8 位");
            return;
        }

        if (password !== confirmPassword) {
            setError("两次输入的密码不一致");
            return;
        }

        if (!agreed) {
            setError("请阅读并同意服务条款");
            return;
        }

        const data = {
            username: username.trim(),
            phone: `+86${phone}`,
            password,
        };

        if (data.username.length > 30 || new TextEncoder().encode(password).length > 72) {
            setError("用户名或密码长度超出限制");
            return;
        }
        setLoading(true);
        try {
            await registerApi(data);
            router.replace("/user/login");
        } catch (error) {
            setError(error instanceof Error ? error.message : "注册失败，请稍后重试");
        } finally {
            setLoading(false);
        }
    };

    // 公共输入框样式
    const inputClass =
        "w-full h-14 rounded-2xl bg-[#F5F5F5] border border-transparent pl-14 pr-5 text-sm outline-none focus:bg-white focus:border-black/30 transition-all duration-300";

    return (
        <main className="min-h-[100dvh] grid grid-cols-1 lg:grid-cols-2 bg-white">

            {/* ==================== 品牌展示区域 ==================== */}

            <section className="relative isolate overflow-hidden bg-[#0B101A] text-white flex flex-col items-center justify-center px-6 pt-16 pb-8 lg:min-h-screen lg:py-16">

                {/* 蓝色氛围光 */}
                <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_center,rgba(0,132,255,0.25),transparent_70%)]" />

                {/* 科技网格背景 */}
                <div
                    className="absolute inset-0 opacity-[0.035] pointer-events-none"
                    style={{
                        backgroundImage:
                            "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)",
                        backgroundSize: "40px 40px",
                    }}
                />

                {/* 星球轨道 */}
                {[200, 260, 320, 380].map((size) => (
                    <div
                        key={size}
                        className="absolute rounded-full border border-white/10 pointer-events-none"
                        style={{
                            width: size,
                            height: size,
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

                {/* 大星星 */}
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

                {/* 小星星 */}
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
                    {/* Logo 光晕 */}
                    <div className="absolute inset-0 rounded-full bg-blue-500/30 blur-[60px] pointer-events-none" />

                    {/* 悬浮动画 */}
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
                            className="w-[150px] sm:w-[200px] lg:w-[340px] xl:w-[420px] h-auto object-contain drop-shadow-[0_0_30px_rgba(0,132,255,0.4)]"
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

                    <p className="mt-4 text-[10px] lg:text-xs tracking-[3px] text-blue-200/60">
                        YOUR JOURNEY STARTS HERE
                    </p>

                    <p className="hidden lg:block mt-6 text-sm text-white/40 leading-relaxed">
                        全新的旅程，从这里开始。
                    </p>

                    <div className="flex items-center justify-center gap-3 mt-5">
                        <div className="w-10 h-px bg-white/20" />

                        <span className="w-1.5 h-1.5 rounded-full bg-blue-400 shadow-[0_0_10px_#60a5fa]" />

                        <div className="w-10 h-px bg-white/20" />
                    </div>
                </motion.div>

                {/* PC 端版权信息 */}
                <div className="hidden lg:block absolute bottom-8 text-[10px] tracking-[3px] text-white/30">
                    © NEOPUFFONE. ALL RIGHTS RESERVED.
                </div>
            </section>

            {/* ==================== 注册表单区域 ==================== */}

            <section className="relative flex items-center justify-center px-6 py-10 sm:px-12 lg:py-12">

                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                        duration: 0.6,
                        delay: 0.2,
                    }}
                    className="w-full max-w-[420px]"
                >

                    {/* 注册标题 */}
                    <div className="mb-8">
                        <div className="flex items-center gap-2 mb-4">
                            <span className="w-2 h-2 rounded-full bg-blue-500" />

                            <span className="text-[11px] tracking-[3px] font-medium text-black/40">
                                JOIN THE COMMUNITY
                            </span>
                        </div>

                        <h2 className="text-4xl lg:text-5xl font-bold tracking-tight">
                            创建账户
                            <span className="text-blue-500">.</span>
                        </h2>

                        <p className="mt-3 text-sm text-black/50">
                            开启您的 NeoPuffOne 专属体验
                        </p>
                    </div>

                    <form
                        onSubmit={handleRegister}
                        className="space-y-5"
                    >

                        {/* ================= 用户名 ================= */}

                        <div>
                            <label
                                htmlFor="username"
                                className="block text-sm font-medium mb-3"
                            >
                                用户名
                            </label>

                            <div className="relative">
                                <FieldIcon type="user" />

                                <input
                                    id="username"
                                    type="text"
                                    value={username}
                                    onChange={(e) =>
                                        setUsername(e.target.value)
                                    }
                                    placeholder="请输入用户名"
                                    autoComplete="username"
                                    required
                                    className={inputClass}
                                />
                            </div>
                        </div>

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

                        {/* ================= 密码 ================= */}

                        <div>
                            <label
                                htmlFor="password"
                                className="block text-sm font-medium mb-3"
                            >
                                密码
                            </label>

                            <div className="relative">
                                <FieldIcon type="lock" />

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
                                    placeholder="至少输入 8 位密码"
                                    autoComplete="new-password"
                                    minLength={8}
                                    required
                                    className={cn(
                                        inputClass,
                                        "pr-16"
                                    )}
                                />

                                <PasswordToggle
                                    visible={showPassword}
                                    onClick={() =>
                                        setShowPassword(!showPassword)
                                    }
                                />
                            </div>

                            {/* 密码强度进度条 */}
                            <div className="mt-3">
                                <div className="flex gap-1.5">
                                    {[1, 2, 3, 4].map((level) => (
                                        <div
                                            key={level}
                                            className={cn(
                                                "flex-1 h-1 rounded-full transition-all duration-300",
                                                passwordStrength >= level
                                                    ? strengthColors[
                                                    passwordStrength
                                                    ]
                                                    : "bg-gray-200"
                                            )}
                                        />
                                    ))}
                                </div>

                                <div className="flex justify-between mt-2 text-xs text-black/40">
                                    <span>
                                        建议使用字母、数字和特殊符号
                                    </span>

                                    {password && (
                                        <span
                                            className={cn(
                                                passwordStrength <= 1 &&
                                                "text-red-500",
                                                passwordStrength === 2 &&
                                                "text-orange-500",
                                                passwordStrength === 3 &&
                                                "text-blue-500",
                                                passwordStrength === 4 &&
                                                "text-green-500"
                                            )}
                                        >
                                            {
                                                strengthLabels[
                                                passwordStrength
                                                ]
                                            }
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* ================= 确认密码 ================= */}

                        <div>
                            <label
                                htmlFor="confirmPassword"
                                className="block text-sm font-medium mb-3"
                            >
                                确认密码
                            </label>

                            <div className="relative">
                                <FieldIcon type="lock" />

                                <input
                                    id="confirmPassword"
                                    type={
                                        showConfirmPassword
                                            ? "text"
                                            : "password"
                                    }
                                    value={confirmPassword}
                                    onChange={(e) =>
                                        setConfirmPassword(
                                            e.target.value
                                        )
                                    }
                                    placeholder="请再次输入密码"
                                    autoComplete="new-password"
                                    required
                                    aria-invalid={passwordMismatch}
                                    className={cn(
                                        inputClass,
                                        "pr-16",
                                        passwordMismatch &&
                                        "border-red-400 focus:border-red-500"
                                    )}
                                />

                                <PasswordToggle
                                    visible={showConfirmPassword}
                                    onClick={() =>
                                        setShowConfirmPassword(
                                            !showConfirmPassword
                                        )
                                    }
                                />
                            </div>

                            {passwordMismatch && (
                                <p className="mt-2 text-xs text-red-500">
                                    两次输入的密码不一致
                                </p>
                            )}

                            {confirmPassword.length > 0 &&
                                password === confirmPassword && (
                                    <p className="mt-2 text-xs text-green-500">
                                        两次输入的密码一致
                                    </p>
                                )}
                        </div>

                        {/* ================= 服务条款 ================= */}

                        <div className="flex items-start gap-3">
                            <input
                                id="agreement"
                                type="checkbox"
                                checked={agreed}
                                onChange={(e) =>
                                    setAgreed(e.target.checked)
                                }
                                required
                                className="mt-0.5 w-4 h-4 shrink-0 accent-black cursor-pointer"
                            />

                            <div className="text-xs text-black/50 leading-relaxed">
                                <label
                                    htmlFor="agreement"
                                    className="cursor-pointer"
                                >
                                    我已阅读并同意
                                </label>

                                <Link
                                    href="/terms"
                                    className="text-black underline"
                                >
                                    服务条款
                                </Link>

                                {" 和 "}

                                <Link
                                    href="/privacy"
                                    className="text-black underline"
                                >
                                    隐私政策
                                </Link>
                            </div>
                        </div>

                        {/* ================= 错误提示 ================= */}

                        {error && (
                            <motion.div
                                initial={{ opacity: 0, y: -5 }}
                                animate={{ opacity: 1, y: 0 }}
                                role="alert"
                                className="rounded-xl bg-red-50 border border-red-100 px-4 py-3 text-xs text-red-600"
                            >
                                {error}
                            </motion.div>
                        )}

                        {/* ================= 注册按钮 ================= */}

                        <motion.button
                            type="submit"
                            disabled={!canSubmit}
                            whileTap={{
                                scale: canSubmit ? 0.98 : 1,
                            }}
                            className="group relative overflow-hidden w-full h-14 rounded-full bg-[#0B101A] text-white font-medium transition-all hover:shadow-[0_8px_30px_rgba(0,0,0,0.18)] disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none"
                        >
                            {/* 按钮流光效果 */}
                            <span className="absolute inset-0 bg-gradient-to-r from-transparent via-blue-500/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />

                            <span className="relative flex items-center justify-center gap-4">
                                {loading ? "正在创建账户..." : "创建账户"}

                                <span className="group-hover:translate-x-1 transition-transform">
                                    →
                                </span>
                            </span>
                        </motion.button>
                    </form>

                    {/* ================= 分割线 ================= */}

                    <div className="flex items-center gap-4 my-7">
                        <div className="flex-1 h-px bg-black/10" />

                        <span className="text-[10px] tracking-wider text-black/40">
                            ALREADY A MEMBER?
                        </span>

                        <div className="flex-1 h-px bg-black/10" />
                    </div>

                    {/* ================= 返回登录 ================= */}

                    <Link
                        href="/user/login"
                        className="flex items-center justify-center w-full h-14 border border-black/15 rounded-full text-sm font-medium hover:bg-[#F2F0F1] hover:border-black/30 transition-all"
                    >
                        已有账户，立即登录
                    </Link>

                    {/* ================= 移动端版权 ================= */}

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

// ==================== 输入框图标组件 ====================

const FieldIcon = ({
    type,
}: {
    type: "user" | "lock";
}) => (
    <svg
        xmlns="http://www.w3.org/2000/svg"
        width="19"
        height="19"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="absolute left-5 top-1/2 -translate-y-1/2 text-black/40 pointer-events-none"
    >
        {type === "user" && (
            <>
                <circle cx="12" cy="8" r="4" />

                <path d="M4 21v-2a8 8 0 0 1 16 0v2" />
            </>
        )}

        {type === "lock" && (
            <>
                <rect
                    x="5"
                    y="10"
                    width="14"
                    height="11"
                    rx="3"
                />

                <path d="M8 10V7a4 4 0 0 1 8 0v3" />
            </>
        )}
    </svg>
);

// ==================== 密码显示隐藏组件 ====================

const PasswordToggle = ({
    visible,
    onClick,
}: {
    visible: boolean;
    onClick: () => void;
}) => (
    <button
        type="button"
        onClick={onClick}
        aria-label={visible ? "隐藏密码" : "显示密码"}
        className="absolute right-5 top-1/2 -translate-y-1/2 text-black/40 hover:text-black transition-colors"
    >
        <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7Z" />

            <circle cx="12" cy="12" r="3" />

            {visible && <path d="M3 3l18 18" />}
        </svg>
    </button>
);

export default Register;
