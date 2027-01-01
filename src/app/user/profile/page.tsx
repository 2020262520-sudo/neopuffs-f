"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    ArrowLeft,
    UserRound,
    ShieldCheck,
    ChevronRight,
    LogOut,
    Eye,
    EyeOff,
    X,
} from "lucide-react";

import {
    getProfileApi,
    updateUsernameApi,
    changePasswordApi,
    type UserInfo,
} from "@/api/user";

import {
    clearAuth,
    updateUserInfo,
} from "@/lib/auth";

type Mode = "username" | "password" | "logout" | null;

export default function ProfilePage() {
    const router = useRouter();

    const [user, setUser] = useState<UserInfo | null>(null);
    const [mode, setMode] = useState<Mode>(null);
    const [username, setUsername] = useState("");
    const [oldPassword, setOldPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [loadError, setLoadError] = useState("");
    const dialogRef = useRef<HTMLDialogElement>(null);

    const loadProfile = async () => {
        setLoadError("");

        try {
            const data = await getProfileApi();
            setUser(data);
            updateUserInfo(data);
        } catch (e) {
            setLoadError(
                e instanceof Error ? e.message : "加载失败",
            );
        }
    };

    useEffect(() => {
        void loadProfile();
    }, []);

    const open = (next: Mode) => {
        setError("");
        setUsername(user?.username ?? "");
        setOldPassword("");
        setNewPassword("");
        setConfirmPassword("");
        setShowPassword(false);
        setMode(next);
        dialogRef.current?.showModal();
    };

    const close = () => {
        if (busy) return;
        dialogRef.current?.close();
        setMode(null);
        setOldPassword("");
        setNewPassword("");
        setConfirmPassword("");
    };

    const logout = () => {
        clearAuth();
        router.replace("/user/login");
        router.refresh();
    };

    const submit = async (
        event: React.FormEvent<HTMLFormElement>,
    ) => {
        event.preventDefault();

        if (busy) return;

        setError("");

        if (mode === "logout") {
            logout();
            return;
        }

        if (mode === "username") {
            if (!username.trim() || username.trim().length > 30) {
                setError("请输入1至30个字符的用户名");
                return;
            }
        }

        if (mode === "password") {
            if (!oldPassword) {
                setError("请输入原密码");
                return;
            }

            if (
                newPassword.length < 8 ||
                new TextEncoder().encode(newPassword).length > 72
            ) {
                setError("新密码至少8位，且不能超过72字节");
                return;
            }

            if (newPassword !== confirmPassword) {
                setError("两次输入的新密码不一致");
                return;
            }

            if (oldPassword === newPassword) {
                setError("新密码不能与原密码相同");
                return;
            }
        }

        setBusy(true);

        try {
            if (mode === "username") {
                const data = await updateUsernameApi(
                    username.trim(),
                );

                setUser(data);
                updateUserInfo(data);
            }

            if (mode === "password") {
                await changePasswordApi(
                    oldPassword,
                    newPassword,
                );

                logout();
            }

            dialogRef.current?.close();
            setMode(null);
            setOldPassword("");
            setNewPassword("");
            setConfirmPassword("");
        } catch (e) {
            setError(
                e instanceof Error ? e.message : "操作失败",
            );
        } finally {
            setBusy(false);
        }
    };

    const inputClass =
        "w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-black";

    return (
        <main className="min-h-screen bg-[#F3F2F2] text-[#0B101A]">
            <a
                href="/user/addresses"
                className="mx-auto my-4 flex w-full max-w-2xl items-center justify-between rounded-2xl border border-gray-200 bg-white p-5 text-sm font-semibold"
            >
                <span>收货地址管理</span>
                <span className="text-gray-400">›</span>
            </a>

            <div className="mx-auto max-w-3xl px-4 py-8 sm:px-8 sm:py-14">

                <Link
                    href="/user/usercenter"
                    className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-black"
                >
                    <ArrowLeft size={17} />
                    返回用户中心
                </Link>

                <header className="mb-8 mt-8">
                    <p className="text-xs tracking-[4px] text-gray-400">
                        ACCOUNT SETTINGS
                    </p>
                    <h1 className="mt-2 text-4xl font-black tracking-tight sm:text-5xl">
                        个人中心<span className="text-gray-400">.</span>
                    </h1>
                    <p className="mt-3 text-sm text-gray-500">
                        管理您的个人资料与账户安全
                    </p>
                </header>

                {!user ? (
                    <div className="rounded-3xl bg-white p-8 text-center text-sm text-gray-500">
                        {loadError || "正在加载个人信息..."}
                        {loadError && (
                            <button
                                onClick={loadProfile}
                                className="mt-4 block w-full text-black underline"
                            >
                                重新加载
                            </button>
                        )}
                    </div>
                ) : (
                    <>
                        <section className="relative overflow-hidden rounded-[28px] bg-[#0B101A] p-6 text-white sm:p-9">
                            <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full border border-white/10" />
                            <div className="absolute -right-10 -top-14 h-52 w-52 rounded-full border border-white/10" />

                            <p className="text-[10px] tracking-[4px] text-white/40">
                                NEOPUFFONE / MEMBER
                            </p>

                            <div className="relative mt-7 flex items-center gap-5">
                                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-white/10 ring-1 ring-white/20 sm:h-20 sm:w-20">
                                    <UserRound size={30} strokeWidth={1.5} />
                                </div>

                                <div className="min-w-0">
                                    <h2 className="break-all text-xl font-bold sm:text-2xl">
                                        {user.username}
                                    </h2>
                                    <p className="mt-2 text-sm text-white/50">
                                        {user.phone.replace(
                                            /(\d{3})\d{4}(\d{4})$/,
                                            "$1****$2",
                                        )}
                                    </p>
                                    <p className="mt-2 text-xs text-white/60">
                                        {user.role === "ADMIN"
                                            ? "管理员"
                                            : "普通会员"}
                                    </p>
                                </div>
                            </div>
                        </section>

                        <section className="mt-5 rounded-[24px] border border-gray-200 bg-white p-5 sm:p-7">
                            <p className="text-xs tracking-[3px] text-gray-400">
                                PERSONAL INFORMATION
                            </p>
                            <h2 className="mt-2 text-xl font-bold">
                                账户管理
                            </h2>

                            {([
                                {
                                    key: "username",
                                    icon: UserRound,
                                    title: "修改用户名",
                                    desc: "更新您的个人资料",
                                },
                                {
                                    key: "password",
                                    icon: ShieldCheck,
                                    title: "修改密码",
                                    desc: "保护您的账户安全",
                                },
                            ] as const).map(item => (
                                <button
                                    key={item.key}
                                    onClick={() => open(item.key)}
                                    className="flex w-full items-center gap-4 border-b border-gray-100 py-5 text-left transition-colors hover:bg-gray-50"
                                >
                                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#F3F2F2]">
                                        <item.icon size={22} strokeWidth={1.7} />
                                    </span>

                                    <span className="flex-1">
                                        <span className="block font-semibold">
                                            {item.title}
                                        </span>
                                        <span className="mt-1 block text-xs text-gray-400">
                                            {item.desc}
                                        </span>
                                    </span>

                                    <ChevronRight size={18} className="text-gray-400" />
                                </button>
                            ))}

                            <Link
                                href="/user/orders"
                                className="mt-5 block text-center text-sm text-gray-500 hover:text-black"
                            >
                                查看我的订单
                            </Link>
                        </section>

                        <button
                            onClick={() => open("logout")}
                            className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl border border-red-200 bg-white py-4 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50"
                        >
                            <LogOut size={18} />
                            退出登录
                        </button>
                    </>
                )}

                <p className="mt-10 text-center text-[10px] tracking-[3px] text-gray-400">
                    NEOPUFFONE © {new Date().getFullYear()}
                </p>
            </div>

            <dialog
                ref={dialogRef}
                onCancel={event => {
                    event.preventDefault();
                    close();
                }}
                className="m-auto w-[calc(100%-32px)] max-w-md rounded-[24px] p-6 text-[#0B101A] shadow-2xl backdrop:bg-black/50 sm:p-8"
            >
                <form onSubmit={submit}>
                    <div className="flex items-center justify-between">
                        <h2 className="text-xl font-bold">
                            {mode === "username"
                                ? "修改用户名"
                                : mode === "password"
                                    ? "修改密码"
                                    : "退出登录"}
                        </h2>

                        <button
                            type="button"
                            aria-label="关闭"
                            disabled={busy}
                            onClick={close}
                            className="rounded-full bg-gray-100 p-2"
                        >
                            <X size={18} />
                        </button>
                    </div>

                    <div className="mt-6 space-y-4">
                        {mode === "username" && (
                            <label className="block space-y-2">
                                <span className="text-sm font-medium">
                                    新用户名
                                </span>
                                <input
                                    className={inputClass}
                                    value={username}
                                    onChange={e => setUsername(e.target.value)}
                                    maxLength={30}
                                    required
                                    disabled={busy}
                                />
                            </label>
                        )}

                        {mode === "password" && (
                            <>
                                {[
                                    {
                                        label: "原密码",
                                        value: oldPassword,
                                        change: setOldPassword,
                                        auto: "current-password",
                                    },
                                    {
                                        label: "新密码",
                                        value: newPassword,
                                        change: setNewPassword,
                                        auto: "new-password",
                                    },
                                    {
                                        label: "确认新密码",
                                        value: confirmPassword,
                                        change: setConfirmPassword,
                                        auto: "new-password",
                                    },
                                ].map(field => (
                                    <label key={field.label} className="block space-y-2">
                                        <span className="text-sm font-medium">
                                            {field.label}
                                        </span>
                                        <input
                                            type={showPassword ? "text" : "password"}
                                            className={inputClass}
                                            value={field.value}
                                            onChange={e => field.change(e.target.value)}
                                            autoComplete={field.auto}
                                            maxLength={72}
                                            required
                                            disabled={busy}
                                        />
                                    </label>
                                ))}

                                <button
                                    type="button"
                                    onClick={() => setShowPassword(v => !v)}
                                    className="flex items-center gap-2 text-xs text-gray-500"
                                >
                                    {showPassword
                                        ? <EyeOff size={16} />
                                        : <Eye size={16} />}
                                    {showPassword ? "隐藏密码" : "显示密码"}
                                </button>

                                <p className="text-xs leading-relaxed text-gray-400">
                                    新密码至少8位，修改成功后需要重新登录。
                                </p>
                            </>
                        )}

                        {mode === "logout" && (
                            <p className="text-sm leading-relaxed text-gray-500">
                                确定退出当前账户吗？您的订单不会受到影响。
                            </p>
                        )}

                        {error && (
                            <p role="alert" className="rounded-xl bg-red-50 p-3 text-xs text-red-600">
                                {error}
                            </p>
                        )}
                    </div>

                    <div className="mt-7 grid grid-cols-2 gap-3">
                        <button
                            type="button"
                            onClick={close}
                            disabled={busy}
                            className="rounded-xl border border-gray-200 py-3 text-sm"
                        >
                            取消
                        </button>

                        <button
                            type="submit"
                            disabled={busy}
                            className={`rounded-xl py-3 text-sm font-semibold text-white disabled:opacity-50 ${
                                mode === "logout"
                                    ? "bg-red-600"
                                    : "bg-[#0B101A]"
                            }`}
                        >
                            {busy
                                ? "处理中..."
                                : mode === "logout"
                                    ? "确认退出"
                                    : "确认保存"}
                        </button>
                    </div>
                </form>
            </dialog>
        </main>
    );
}
