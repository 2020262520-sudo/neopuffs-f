
"use client";

import {
    useEffect,
    useState,
    type MouseEvent,
} from "react";

import Image from "@/components/common/SiteImage";
import Link from "next/link";
import { useRouter } from "next/navigation";

import {
    motion,
    useReducedMotion,
    useMotionValue,
    useMotionTemplate,
} from "framer-motion";

import {
    ClipboardCheck,
    ArrowUpRight,
    Crown,
    CreditCard,
    Package,
    Truck,
    CircleCheck,
    Sparkles,
    ShieldCheck,
} from "lucide-react";

import { getUserInfo } from "@/lib/auth";
import { useOrderCounts } from "@/lib/hooks/useOrderCounts";
interface UserInfo {
    id: string;
    username: string;
    phone: string;
    role: "STANDARD" | "ADMIN";
}

const LOGO = "/images/icon.png";
const orderList = [
    {
        label: "待付款",
        english: "UNPAID",
        icon: CreditCard,
        status: "UNPAID",
        countKey: "unpaid",
    },
    {
        label: "待核验",
        english: "VERIFYING",
        icon: ClipboardCheck,
        status: "TOBEVERIFIED",
        countKey: "tobeverified",
    },
    {
        label: "待发货",
        english: "PENDING",
        icon: Package,
        status: "PENDING",
        countKey: "pending",
    },
    {
        label: "待收货",
        english: "SHIPPING",
        icon: Truck,
        status: "SHIPPING",
        countKey: "shipping",
    },
    {
        label: "已完成",
        english: "COMPLETED",
        icon: CircleCheck,
        status: "COMPLETED",
        countKey: "completed",
    },
] as const;

// 页面交错入场动画
const containerVariants = {
    hidden: {},
    visible: {
        transition: {
            staggerChildren: 0.12,
        },
    },
};

const itemVariants = {
    hidden: {
        opacity: 0,
        y: 18,
    },
    visible: {
        opacity: 1,
        y: 0,
        transition: {
            duration: 0.5,
        },
    },
};

const UserCenter = () => {
    const router = useRouter();
    const reduceMotion = useReducedMotion();

    const [user, setUser] = useState<UserInfo | null>(null);
    const orderCounts = useOrderCounts(Boolean(user));
    // 会员数据：后续接入后端接口
    const member = {
        level: 0,
        name: "普通会员",
        growth: 0,
        nextGrowth: 1000,
    };

    const progress = member.nextGrowth > 0
        ? Math.min(
            100,
            Math.max(
                0,
                member.growth / member.nextGrowth * 100
            )
        )
        : 0;

    const remaining = Math.max(
        0,
        member.nextGrowth - member.growth
    );

    const vipLevel = String(member.level).padStart(2, "0");

    // 鼠标跟随光影
    const mouseX = useMotionValue(-500);
    const mouseY = useMotionValue(-500);

    const spotlight = useMotionTemplate`
        radial-gradient(
            260px circle at ${mouseX}px ${mouseY}px,
            rgba(255,255,255,0.16),
            transparent 80%
        )
    `;

    const handleMouseMove = (
        event: MouseEvent<HTMLElement>
    ) => {
        if (reduceMotion) return;

        const rect =
            event.currentTarget.getBoundingClientRect();

        mouseX.set(event.clientX - rect.left);
        mouseY.set(event.clientY - rect.top);
    };

    const handleMouseLeave = () => {
        mouseX.set(-500);
        mouseY.set(-500);
    };

    useEffect(() => {
        const currentUser = getUserInfo();

        if (!currentUser) {
            router.replace("/user/login");
            return;
        }

        setUser(currentUser);
    }, [router]);

    const formatPhone = (phone: string) => {
        return phone.replace(
            /(\d{3})\d{4}(\d{4})$/,
            "$1****$2"
        );
    };

    // 初始化加载
    if (!user) {
        return (
            <div className="
                min-h-[65vh]
                bg-[#F3F2F2]
                flex flex-col
                items-center justify-center
                gap-5
            ">
                <motion.div
                    animate={
                        reduceMotion
                            ? {}
                            : { y: [0, -8, 0] }
                    }
                    transition={{
                        duration: 1.8,
                        repeat: reduceMotion ? 0 : Infinity,
                        ease: "easeInOut",
                    }}
                    className="relative w-24 h-24"
                >
                    <Image
                        src={LOGO}
                        alt="正在加载"
                        fill
                        unoptimized
                        sizes="96px"
                        className="object-contain"
                    />
                </motion.div>

                <div className="
                    relative
                    w-20 h-[2px]
                    bg-[#DDDDDD]
                    overflow-hidden
                    rounded-full
                ">
                    <motion.div
                        animate={
                            reduceMotion
                                ? { x: 20 }
                                : { x: [-30, 80] }
                        }
                        transition={{
                            duration: 1.2,
                            repeat: reduceMotion ? 0 : Infinity,
                            ease: "easeInOut",
                        }}
                        className="
                            absolute
                            w-8 h-full
                            bg-[#0B101A]
                        "
                    />
                </div>

                <span className="
                    text-[10px]
                    tracking-[4px]
                    text-[#808080]
                ">
                    LOADING
                </span>
            </div>
        );
    }

    return (
        <main className="
            min-h-screen
            bg-[#F3F2F2]
            text-[#0B101A]
        ">
            <motion.div
                variants={containerVariants}
                initial={reduceMotion ? false : "hidden"}
                animate="visible"
                className="
                    max-w-[1100px]
                    mx-auto
                    px-4 sm:px-8 lg:px-10
                    pb-24
                "
            >

                {/* ==============================
                    01. 顶部未来主义 Banner
                ============================== */}

                <motion.section
                    variants={itemVariants}
                    className="
                        relative isolate
                        flex items-center
                        h-[190px]
                        sm:h-[260px]
                        lg:h-[310px]
                        overflow-hidden
                    "
                >
                    {/* 背景网格纹理 */}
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
                            backgroundSize: "30px 30px",
                            maskImage:
                                "linear-gradient(to left, black, transparent 80%)",
                        }}
                    />

                    {/* 左侧标题 */}
                    <div className="
                        relative z-20
                        w-[56%]
                        shrink-0
                    ">
                        <div className="
                            flex items-center gap-2
                            mb-3 sm:mb-4
                        ">
                            <span className="relative flex w-2 h-2">
                                <span className="
                                    absolute inset-0
                                    rounded-full
                                    bg-[#0B101A]
                                    opacity-40
                                    motion-safe:animate-ping
                                " />

                                <span className="
                                    relative
                                    w-2 h-2
                                    rounded-full
                                    bg-[#0B101A]
                                " />
                            </span>

                            <span className="
                                text-[9px]
                                sm:text-xs
                                font-semibold
                                tracking-[2px]
                                text-[#808080]
                            ">
                                PERSONAL SPACE
                            </span>
                        </div>

                        <h1 className="
                            text-[32px]
                            sm:text-[50px]
                            lg:text-[68px]
                            leading-[1.1]
                            font-black
                            tracking-[-0.05em]
                            whitespace-nowrap
                        ">
                            用户中心
                            <span className="text-[#AAAAAA]">.</span>
                        </h1>

                        <p className="
                            mt-3 sm:mt-4
                            text-[11px]
                            sm:text-sm
                            text-[#808080]
                            leading-relaxed
                        ">
                            属于你的 NeoPuff 空间
                        </p>

                        <motion.div
                            initial={
                                reduceMotion
                                    ? false
                                    : { width: 0 }
                            }
                            animate={{ width: 36 }}
                            transition={{
                                duration: 0.7,
                                delay: reduceMotion ? 0 : 0.4,
                            }}
                            className="
                                mt-5
                                h-[3px]
                                rounded-full
                                bg-[#0B101A]
                            "
                        />
                    </div>

                    {/* 右侧独立 Logo 区域 */}
                    <div className="
                        absolute
                        z-10
                        right-0
                        sm:right-6
                        lg:right-12
                        top-1/2
                        -translate-y-1/2
                        w-[44%]
                        sm:w-[260px]
                        lg:w-[320px]
                        h-[90%]
                        pointer-events-none
                        select-none
                    ">

                        {/* 外层星轨 */}
                        <div className="
                            absolute
                            left-1/2 top-1/2
                            -translate-x-1/2
                            -translate-y-1/2
                            w-[125px] h-[125px]
                            sm:w-[200px] sm:h-[200px]
                            lg:w-[245px] lg:h-[245px]
                        ">
                            <motion.div
                                animate={
                                    reduceMotion
                                        ? {}
                                        : { rotate: 360 }
                                }
                                transition={{
                                    duration: 18,
                                    repeat: reduceMotion ? 0 : Infinity,
                                    ease: "linear",
                                }}
                                className="
                                    absolute inset-0
                                    rounded-full
                                    border border-[#D1D1D1]
                                "
                            >
                                <span className="
                                    absolute
                                    top-[8%] left-[18%]
                                    w-2 h-2
                                    rounded-full
                                    bg-[#0B101A]
                                " />

                                <span className="
                                    absolute
                                    bottom-[7%] right-[18%]
                                    w-1.5 h-1.5
                                    rounded-full
                                    bg-[#A0A0A0]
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
                                    duration: 24,
                                    repeat: reduceMotion ? 0 : Infinity,
                                    ease: "linear",
                                }}
                                className="
                                    absolute
                                    inset-3 sm:inset-5
                                    rounded-full
                                    border border-dashed
                                    border-[#C8C8C8]
                                "
                            >
                                <span className="
                                    absolute
                                    right-0 top-1/2
                                    w-1.5 h-1.5
                                    rounded-full
                                    bg-[#808080]
                                " />
                            </motion.div>
                        </div>

                        {/* 小狗底部动态阴影 */}
                        <motion.div
                            animate={
                                reduceMotion
                                    ? {}
                                    : {
                                        scaleX: [1, 0.8, 1],
                                        opacity: [0.12, 0.06, 0.12],
                                    }
                            }
                            transition={{
                                duration: 4,
                                repeat: reduceMotion ? 0 : Infinity,
                                ease: "easeInOut",
                            }}
                            className="
                                absolute
                                bottom-[9%]
                                left-[20%]
                                right-[20%]
                                h-3 sm:h-5
                                rounded-[50%]
                                bg-black
                                blur-md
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
                                repeat: reduceMotion ? 0 : Infinity,
                                ease: "easeInOut",
                            }}
                            className="
                                relative
                                z-10
                                w-full h-full
                            "
                        >
                            <Image
                                src={LOGO}
                                alt="NeoPuffOne"
                                fill
                                unoptimized
                                priority
                                sizes="
                                    (max-width: 640px) 44vw,
                                    (max-width: 1024px) 260px,
                                    320px
                                "
                                className="
                                    object-contain
                                    object-center
                                    origin-center
                                    scale-[1.2]
                                    sm:scale-[1.3]
                                    lg:scale-[1.35]
                                    translate-x-[5px]
                                    translate-y-[5px]
                                    drop-shadow-[0_12px_12px_rgba(0,0,0,0.10)]
                                "
                            />
                        </motion.div>

                        {/* 左侧星星 */}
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
                                repeat: reduceMotion ? 0 : Infinity,
                                ease: "easeInOut",
                            }}
                            className="
                                absolute z-20
                                left-0 top-[15%]
                            "
                        >
                            <Sparkles
                                strokeWidth={1.6}
                                className="w-4 h-4 sm:w-7 sm:h-7"
                            />
                        </motion.div>

                        {/* 右侧星星 */}
                        <motion.div
                            animate={
                                reduceMotion
                                    ? {}
                                    : {
                                        opacity: [1, 0.3, 1],
                                        rotate: [0, -20, 0],
                                    }
                            }
                            transition={{
                                duration: 3.5,
                                repeat: reduceMotion ? 0 : Infinity,
                                ease: "easeInOut",
                            }}
                            className="
                                absolute z-20
                                right-0 top-[10%]
                            "
                        >
                            <Sparkles
                                strokeWidth={1.5}
                                className="w-3 h-3 sm:w-5 sm:h-5"
                            />
                        </motion.div>

                        {/* 装饰编号 */}
                        <span className="
                            absolute
                            right-0 bottom-1
                            text-[8px]
                            sm:text-[10px]
                            tracking-[2px]
                            text-[#AAAAAA]
                        ">
                            NP / 001
                        </span>
                    </div>
                </motion.section>

                {/* ==============================
                    02. 用户信息卡片
                ============================== */}

                <motion.div
                    variants={itemVariants}
                    className="
                        relative
                        cursor-pointer
                        hover:border-[#AAAAAA]
                        transition-colors duration-300
                        flex items-center
                        gap-4 sm:gap-6
                        p-5 sm:p-7
                        bg-white
                        border border-[#E8E8E8]
                        rounded-[22px]
                        sm:rounded-[28px]
                    "
                >
                    {/* 头像 */}
                    <div className="
                        relative
                        shrink-0
                        w-[64px] h-[64px]
                        sm:w-[86px] sm:h-[86px]
                        rounded-full
                        border border-[#EEEEEE]
                        bg-[#F3F2F2]
                    ">
                        <div className="
                            absolute inset-1
                            rounded-full
                            overflow-hidden
                        ">
                            <Image
                                src={LOGO}
                                alt="用户头像"
                                fill
                                unoptimized
                                sizes="86px"
                                className="object-contain"
                            />
                        </div>

                        {/* 登录状态 */}
                        <span className="
                            absolute
                            right-0 bottom-0
                            w-3.5 h-3.5
                            rounded-full
                            bg-[#0B101A]
                            border-[3px]
                            border-white
                        " />
                    </div>

                    {/* 用户信息 */}
                    <div className="flex-1 min-w-0">
                        <p className="
                            text-[9px]
                            sm:text-[10px]
                            tracking-[2px]
                            text-[#999999]
                            font-semibold
                        ">
                            WELCOME BACK
                        </p>

                        <h2 className="
                            mt-1
                            text-xl sm:text-2xl
                            font-black
                            tracking-tight
                            truncate
                        ">
                            {user.username}
                        </h2>

                        <p className="
                            mt-1
                            text-xs sm:text-sm
                            text-[#808080]
                        ">
                            {formatPhone(user.phone)}
                        </p>

                        <div className="
                            mt-2
                            flex items-center gap-1.5
                            text-[10px]
                            text-[#808080]
                        ">
                            <ShieldCheck
                                size={13}
                                strokeWidth={1.8}
                            />

                            <span>
                                {user.role === "ADMIN"
                                    ? "管理员账户"
                                    : "已登录账户"}
                            </span>
                        </div>
                    </div>

                    {/* 个人设置 */}
                    <Link
                        href="/user/profile"
                        aria-label="进入个人中心"
                        className="
                            group
                            after:absolute after:inset-0 after:z-10
                            shrink-0
                            flex items-center justify-center
                            w-10 h-10
                            sm:w-12 sm:h-12
                            rounded-full
                            bg-[#F3F2F2]
                            hover:bg-[#0B101A]
                            hover:text-white
                            transition-colors duration-300
                        "
                    >
                        <ArrowUpRight
                            strokeWidth={1.7}
                            className="
                                w-5 h-5
                                transition-transform
                                duration-300
                                group-hover:rotate-12
                            "
                        />
                    </Link>
                </motion.div>

                {/* ==============================
                    03. 黑曜石会员卡
                ============================== */}

                <motion.section
                    variants={itemVariants}
                    onMouseMove={handleMouseMove}
                    onMouseLeave={handleMouseLeave}
                    className="
                        group
                        relative isolate
                        mt-3 sm:mt-5
                        p-5 sm:p-8
                        rounded-[22px]
                        sm:rounded-[28px]
                        bg-[#0B101A]
                        text-white
                        overflow-hidden
                        shadow-[0_8px_25px_rgba(11,16,26,0.10)]
                    "
                >
                    {/* 科技斜线纹理 */}
                    <div
                        aria-hidden="true"
                        className="
                            absolute inset-0
                            pointer-events-none
                            opacity-[0.055]
                        "
                        style={{
                            backgroundImage: `
                                repeating-linear-gradient(
                                    125deg,
                                    transparent 0px,
                                    transparent 25px,
                                    #FFFFFF 26px,
                                    transparent 27px
                                )
                            `,
                        }}
                    />

                    {/* 鼠标跟随光影 */}
                    <motion.div
                        aria-hidden="true"
                        style={{ background: spotlight }}
                        className="
                            absolute inset-0
                            pointer-events-none
                            opacity-0
                            group-hover:opacity-100
                            transition-opacity duration-300
                        "
                    />

                    {/* 自动流光 */}
                    {!reduceMotion && (
                        <motion.div
                            aria-hidden="true"
                            initial={{ x: "-180%" }}
                            animate={{ x: "350%" }}
                            transition={{
                                duration: 2.5,
                                repeat: Infinity,
                                repeatDelay: 4,
                                ease: "easeInOut",
                            }}
                            className="
                                absolute
                                top-0 bottom-0
                                w-[40%]
                                -skew-x-12
                                pointer-events-none
                            "
                            style={{
                                background: `
                                    linear-gradient(
                                        90deg,
                                        transparent,
                                        rgba(255,255,255,0.10),
                                        transparent
                                    )
                                `,
                            }}
                        />
                    )}

                    {/* 背景超大 VIP 字样 */}
                    <span
                        aria-hidden="true"
                        className="
                            absolute
                            -right-4 -bottom-10
                            text-[140px]
                            sm:text-[210px]
                            font-black
                            tracking-tighter
                            leading-none
                            text-white/[0.025]
                            pointer-events-none
                            select-none
                        "
                    >
                        VIP
                    </span>

                    <div className="relative z-10">

                        {/* 会员卡头部 */}
                        <div className="
                            flex items-start
                            justify-between
                        ">
                            <div>
                                <div className="
                                    flex items-center gap-2
                                    text-[9px]
                                    sm:text-xs
                                    tracking-[3px]
                                    text-white/50
                                ">
                                    <span className="
                                        w-1.5 h-1.5
                                        bg-white/70
                                        rounded-full
                                    " />

                                    MEMBERSHIP
                                </div>

                                <div className="
                                    mt-3
                                    flex items-end
                                    gap-3
                                ">
                                    <h2 className="
                                        text-[40px]
                                        sm:text-[56px]
                                        font-black
                                        tracking-[-0.07em]
                                        leading-none
                                    ">
                                        VIP {vipLevel}
                                    </h2>

                                    <span className="
                                        mb-1
                                        text-[10px]
                                        sm:text-xs
                                        text-white/60
                                        whitespace-nowrap
                                    ">
                                        {member.name}
                                    </span>
                                </div>
                            </div>

                            {/* 皇冠图标 */}
                            <motion.div
                                animate={
                                    reduceMotion
                                        ? {}
                                        : {
                                            y: [0, -4, 0],
                                        }
                                }
                                transition={{
                                    duration: 4,
                                    repeat: reduceMotion ? 0 : Infinity,
                                    ease: "easeInOut",
                                }}
                                className="
                                    flex items-center justify-center
                                    w-12 h-12
                                    sm:w-[72px] sm:h-[72px]
                                    border border-white/15
                                    rounded-2xl
                                    bg-white/5
                                    backdrop-blur-sm
                                "
                            >
                                <Crown
                                    strokeWidth={1.3}
                                    className="
                                        w-7 h-7
                                        sm:w-10 sm:h-10
                                    "
                                />
                            </motion.div>
                        </div>

                        {/* 会员进度 */}
                        <div className="mt-7 sm:mt-9">

                            <div className="
                                flex items-center
                                justify-between
                                gap-2
                                mb-3
                            ">
                                <span className="
                                    text-[10px]
                                    sm:text-xs
                                    tracking-[1px]
                                    text-white/50
                                ">
                                    NEXT LEVEL / {String(
                                        member.level + 1
                                    ).padStart(2, "0")}
                                </span>

                                <span className="
                                    text-[11px]
                                    sm:text-sm
                                    tabular-nums
                                ">
                                    {member.growth.toLocaleString()}
                                    <span className="text-white/40">
                                        {" / "}
                                        {member.nextGrowth.toLocaleString()}
                                    </span>
                                </span>
                            </div>

                            {/* 动态进度条 */}
                            <div
                                role="progressbar"
                                aria-label="会员成长进度"
                                aria-valuemin={0}
                                aria-valuemax={100}
                                aria-valuenow={progress}
                                className="
                                    relative
                                    h-[5px]
                                    sm:h-[6px]
                                    rounded-full
                                    bg-white/15
                                    overflow-hidden
                                "
                            >
                                <motion.div
                                    initial={
                                        reduceMotion
                                            ? false
                                            : { width: 0 }
                                    }
                                    animate={{
                                        width: `${progress}%`,
                                    }}
                                    transition={{
                                        duration: reduceMotion ? 0 : 1.4,
                                        delay: reduceMotion ? 0 : 0.5,
                                        ease: "easeOut",
                                    }}
                                    className="
                                        relative
                                        h-full
                                        rounded-full
                                        bg-white
                                    "
                                />
                            </div>

                            <p className="
                                mt-3
                                text-[10px]
                                sm:text-xs
                                text-white/50
                            ">
                                距离下一等级还需
                                <strong className="mx-1 text-white">
                                    {remaining.toLocaleString()}
                                </strong>
                                成长值
                            </p>
                        </div>
                    </div>
                </motion.section>

                {/* ==============================
                    04. 我的订单
                ============================== */}

                <motion.section
                    variants={itemVariants}
                    className="
                        mt-3 sm:mt-5
                        bg-white
                        border border-[#E8E8E8]
                        rounded-[22px]
                        sm:rounded-[28px]
                        p-5 sm:p-7
                    "
                >
                    {/* 订单标题 */}
                    <div className="
                        flex items-center
                        justify-between
                        gap-3
                    ">
                        <div>
                            <p className="
                                text-[9px]
                                sm:text-[10px]
                                tracking-[3px]
                                font-semibold
                                text-[#999999]
                            ">
                                MY ORDERS
                            </p>

                            <h3 className="
                                mt-1
                                text-xl
                                sm:text-2xl
                                font-black
                                tracking-tight
                            ">
                                我的订单
                            </h3>
                        </div>

                        <Link
                            href="/user/orders"
                            className="
                                group
                                flex items-center gap-1
                                text-xs sm:text-sm
                                text-[#808080]
                                hover:text-[#0B101A]
                                transition-colors
                            "
                        >
                            全部订单

                            <ArrowUpRight
                                size={16}
                                strokeWidth={1.7}
                                className="
                                    transition-transform
                                    duration-300
                                    group-hover:translate-x-0.5
                                    group-hover:-translate-y-0.5
                                "
                            />
                        </Link>
                    </div>

                    <div className="
                        my-4 sm:my-6
                        h-px
                        bg-[#EEEEEE]
                    " />

                    {/* 订单状态 */}
                    <div className="
    grid grid-cols-5
    gap-0.5 sm:gap-3
">
                        {orderList.map((item) => {
                            const Icon = item.icon;

                            const count = Number(
                                orderCounts?.[item.countKey] ?? 0,
                            );

                            return (
                                <motion.button
                                    key={item.status}
                                    type="button"
                                    aria-label={`${item.label}，${count}个订单`}
                                    whileHover={
                                        reduceMotion
                                            ? {}
                                            : { y: -4 }
                                    }
                                    whileTap={
                                        reduceMotion
                                            ? {}
                                            : { scale: 0.95 }
                                    }
                                    onClick={() =>
                                        router.push(
                                            `/user/orders?status=${item.status}`,
                                        )
                                    }
                                    className="
                    group
                    relative
                    flex flex-col
                    items-center
                    justify-center
                    gap-2
                    min-w-0
                    py-4 sm:py-6
                    rounded-xl
                    sm:rounded-2xl
                    bg-transparent
                    hover:bg-[#0B101A]
                    hover:text-white
                    focus-visible:bg-[#0B101A]
                    focus-visible:text-white
                    transition-colors
                    duration-300
                "
                                >
                                    {/* 订单图标 */}
                                    <div className="
                    relative
                    flex items-center
                    justify-center
                    w-9 h-10
                    sm:w-14 sm:h-14
                ">
                                        <Icon
                                            strokeWidth={1.5}
                                            className="
                            w-6 h-6
                            sm:w-9 sm:h-9
                            transition-transform
                            duration-300
                            motion-safe:group-hover:scale-110
                        "
                                        />

                                        {/* 订单数量角标 */}
                                        {count > 0 && (
                                            <motion.span
                                                key={count}
                                                initial={
                                                    reduceMotion
                                                        ? false
                                                        : {
                                                            scale: 0.5,
                                                            opacity: 0,
                                                        }
                                                }
                                                animate={{
                                                    scale: 1,
                                                    opacity: 1,
                                                }}
                                                transition={{
                                                    type: "spring",
                                                    stiffness: 500,
                                                    damping: 25,
                                                }}
                                                className="
                                absolute
                                -top-1 -right-1
                                z-10
                                min-w-[18px]
                                h-[18px]
                                px-1
                                rounded-full
                                bg-[#0B101A]
                                text-white
                                border border-white
                                group-hover:bg-white
                                group-hover:text-[#0B101A]
                                text-[10px]
                                font-bold
                                flex items-center
                                justify-center
                                leading-none
                                whitespace-nowrap
                                shadow-sm
                            "
                                            >
                                                {count > 99 ? "99+" : count}
                                            </motion.span>
                                        )}
                                    </div>

                                    <span className="
                    text-[11px]
                    sm:text-sm
                    font-medium
                    whitespace-nowrap
                ">
                                        {item.label}
                                    </span>

                                    <span className="
                    hidden sm:block
                    text-[8px]
                    tracking-[0.5px]
                    text-[#AAAAAA]
                    group-hover:text-white/50
                ">
                                        {item.english}
                                    </span>
                                </motion.button>
                            );
                        })}
                    </div>
                </motion.section>

                
                <motion.section
                    variants={itemVariants}
                    className="mt-5 rounded-[24px] border border-[#E8E8E8] bg-white p-5 sm:p-7"
                >
                    <p className="text-[10px] tracking-[3px] text-[#999999]">
                        ACCOUNT SETTINGS
                    </p>

                    <h3 className="mt-2 text-xl font-black">
                        个人中心
                    </h3>

                    <Link
                        href="/user/profile"
                        className="mt-5 flex items-center gap-4 rounded-2xl bg-[#F3F2F2] p-4 transition-colors hover:bg-gray-200"
                    >
                        <ShieldCheck size={26} strokeWidth={1.5} />

                        <div className="flex-1">
                            <p className="text-sm font-semibold">
                                账户与安全
                            </p>
                            <p className="mt-1 text-xs text-[#808080]">
                                修改用户名、修改密码、退出登录
                            </p>
                        </div>

                        <ArrowUpRight size={18} />
                    </Link>
                </motion.section>

                {/* ==============================
                    05. 品牌底部装饰
                ============================== */}

                <motion.div
                    variants={itemVariants}
                    className="
                        mt-6 sm:mt-8
                        flex items-center
                        justify-between
                        gap-2
                        px-1
                    "
                >
                    <span className="
                        text-[8px]
                        sm:text-[10px]
                        tracking-[1.5px]
                        text-[#999999]
                    ">
                        DESIGNED FOR YOU.
                    </span>

                    <span className="
                        flex-1
                        mx-2 sm:mx-5
                        h-px
                        bg-[#DDDDDD]
                    " />

                    <span className="
                        text-[8px]
                        sm:text-[10px]
                        tracking-[1px]
                        text-[#999999]
                        whitespace-nowrap
                    ">
                        NEOPUFFONE © {new Date().getFullYear()}
                    </span>
                </motion.div>
            </motion.div>
        </main>
    );
};

export default UserCenter;
