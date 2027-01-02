
"use client";

import {
    Suspense,
    useEffect,
    useState,
    useRef,
} from "react";

import { useOrderCounts } from "@/lib/hooks/useOrderCounts";
import Image from "@/components/common/SiteImage";
import * as Dialog from "@radix-ui/react-dialog";
import AfterSaleButton from "@/components/order/AfterSaleButton";
import OrderPaymentDialog from "@/components/order/OrderPaymentDialog";
import { integralCF } from "@/styles/fonts";


import Link from "next/link";

import {
    useRouter,
    useSearchParams,
} from "next/navigation";

import {
    motion,
    AnimatePresence,
    useReducedMotion,
} from "framer-motion";

import {
    ArrowUpRight,
    ArrowRight,
    Package,
    PackageOpen,
    CreditCard,
    Truck,
    CircleCheck,
    CircleX,
    RefreshCw,
    ChevronDown,
    LoaderCircle,
    ClipboardCheck,
    Trash2
} from "lucide-react";

import {
    getOrdersApi,
    cancelOrderApi,
    deleteOrderApi,
    confirmOrderApi,
} from "@/api/order";

import { getUserInfo } from "@/lib/auth";

import type {
    Order,
    OrderItem,
    OrderStatus,
    OrderFilter,
} from "@/types/order";
// ======================================
// 页面配置
// ======================================

const PAGE_SIZE = 10;
const tabs: {
    label: string;
    value: OrderFilter;
}[] = [
        { label: "全部", value: "ALL" },
        { label: "待付款", value: "UNPAID" },
        { label: '待核验', value: 'TOBEVERIFIED' },
        { label: "待发货", value: "PENDING" },
        { label: "待收货", value: "SHIPPING" },
        { label: "已完成", value: "COMPLETED" },
        { label: "售后", value: "AFTERSALE" },
        { label: "已取消", value: "CANCELLED" },
    ];

const statusConfig = {
    UNPAID: {
        label: "待付款",
        english: "UNPAID",
        icon: CreditCard,
    },
    TOBEVERIFIED: {
        label: "待核验",
        english: "TOBEVERIFIED",
        icon: ClipboardCheck,
    },
    PENDING: {
        label: "待发货",
        english: "PENDING",
        icon: Package,
    },
    SHIPPING: {
        label: "待收货",
        english: "SHIPPING",
        icon: Truck,
    },
    COMPLETED: {
        label: "已完成",
        english: "COMPLETED",
        icon: CircleCheck,
    },
    CANCELLED: {
        label: "已取消",
        english: "CANCELLED",
        icon: CircleX,
    },
} satisfies Record<OrderStatus, {
    label: string;
    english: string;
    icon: typeof CreditCard;
}>;
// 兼容用户中心原来的小写状态参数
function normalizeStatus(
    value: string | null
): OrderFilter {
    const status = value?.toUpperCase();

    return tabs.some(item => item.value === status)
        ? status as OrderFilter
        : "ALL";
}

// 金额格式化
function formatMoney(
    amount: string | number,
    currency = "CNY"
) {
    return new Intl.NumberFormat("zh-CN", {
        style: "currency",
        currency,
    }).format(Number(amount));
}

// 日期格式化
function formatDate(value: string) {
    return new Intl.DateTimeFormat("zh-CN", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
    }).format(new Date(value));
}

// ======================================
// 商品图片
// ======================================

function ProductImage({
    src,
    name,
}: {
    src: string;
    name: string;
}) {
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        setFailed(false);
    }, [src]);

    return (
        <div className="
            relative
            shrink-0
            w-[76px] h-[76px]
            sm:w-[96px] sm:h-[96px]
            rounded-xl
            bg-[#F3F2F2]
            overflow-hidden
            flex items-center justify-center
        ">
            {!src || failed ? (
                <Package
                    size={30}
                    strokeWidth={1.2}
                    className="text-[#AAAAAA]"
                />
            ) : (
                <Image
                    src={src}
                    alt={name}
                    fill
                    unoptimized
                    sizes="96px"
                    onError={() => setFailed(true)}
                    className="
                        object-contain
                        p-2
                        transition-transform
                        duration-500
                        motion-safe:group-hover:scale-105
                    "
                />
            )}
        </div>
    );
}

// ======================================
// 商品明细
// ======================================

function OrderProduct({
    item,
    currency,
}: {
    item: OrderItem;
    currency: string;
}) {
    return (
        <div className="
            group
            flex items-center
            gap-3 sm:gap-5
            py-3
        ">
            <ProductImage
                src={item.productImage}
                name={item.productName}
            />

            <div className="flex-1 min-w-0">
                <h3 className="
                    text-sm sm:text-base
                    font-semibold
                    line-clamp-2
                ">
                    {item.productName}
                </h3>

                {item.flavor && (
                    <p className="
                        mt-1
                        text-xs
                        text-[#808080]
                    ">
                        {item.flavor}
                    </p>
                )}

                <p className="
                    mt-2
                    text-xs
                    text-[#808080]
                ">
                    数量 × {item.quantity}
                </p>
            </div>

            <div className="
                shrink-0
                text-right
            ">
                <p className="
                    text-sm
                    font-semibold
                    tabular-nums
                ">
                    {formatMoney(
                        item.unitPrice,
                        currency
                    )}
                </p>
            </div>
        </div>
    );
}

// ======================================
// 骨架屏
// ======================================

function OrderSkeleton() {
    return (
        <div className="space-y-3">
            {[1, 2, 3].map(item => (
                <div
                    key={item}
                    className="
                        bg-white
                        rounded-[22px]
                        p-5
                        border border-[#E8E8E8]
                        motion-safe:animate-pulse
                    "
                >
                    <div className="
                        flex justify-between
                        items-center
                    ">
                        <div className="
                            w-32 h-3
                            bg-[#EEEEEE]
                            rounded-full
                        " />

                        <div className="
                            w-16 h-6
                            bg-[#EEEEEE]
                            rounded-full
                        " />
                    </div>

                    <div className="
                        my-4
                        h-px bg-[#EEEEEE]
                    " />

                    <div className="
                        flex items-center
                        gap-4
                    ">
                        <div className="
                            w-20 h-20
                            rounded-xl
                            bg-[#EEEEEE]
                        " />

                        <div className="
                            flex-1 space-y-3
                        ">
                            <div className="
                                w-3/4 h-3
                                bg-[#EEEEEE]
                                rounded-full
                            " />

                            <div className="
                                w-1/2 h-3
                                bg-[#EEEEEE]
                                rounded-full
                            " />
                        </div>
                    </div>

                    <div className="
                        mt-5
                        flex justify-end
                        gap-3
                    ">
                        <div className="
                            w-20 h-8
                            rounded-full
                            bg-[#EEEEEE]
                        " />

                        <div className="
                            w-20 h-8
                            rounded-full
                            bg-[#EEEEEE]
                        " />
                    </div>
                </div>
            ))}
        </div>
    );
}

// ======================================
// 空订单
// ======================================

function EmptyOrders({
    status,
    onReset,
}: {
    status: OrderFilter;
    onReset: () => void;
}) {
    const reduceMotion = useReducedMotion();

    return (
        <motion.div
            initial={
                reduceMotion
                    ? false
                    : { opacity: 0, y: 12 }
            }
            animate={{ opacity: 1, y: 0 }}
            className="
                bg-white
                rounded-[24px]
                border border-[#E8E8E8]
                min-h-[340px]
                flex flex-col
                items-center justify-center
                px-5 py-12
            "
        >
            <div className="
                relative
                w-32 h-32
                flex items-center justify-center
            ">
                <motion.div
                    animate={
                        reduceMotion
                            ? {}
                            : { rotate: 360 }
                    }
                    transition={{
                        duration: 18,
                        repeat: reduceMotion
                            ? 0
                            : Infinity,
                        ease: "linear",
                    }}
                    className="
                        absolute inset-0
                        rounded-full
                        border border-dashed
                        border-[#DDDDDD]
                    "
                >
                    <span className="
                        absolute
                        top-0 left-1/2
                        w-2 h-2
                        rounded-full
                        bg-[#0B101A]
                    " />
                </motion.div>

                <motion.div
                    animate={
                        reduceMotion
                            ? {}
                            : { y: [0, -6, 0] }
                    }
                    transition={{
                        duration: 3,
                        repeat: reduceMotion
                            ? 0
                            : Infinity,
                        ease: "easeInOut",
                    }}
                >
                    <PackageOpen
                        size={58}
                        strokeWidth={1.2}
                    />
                </motion.div>
            </div>

            <p className="
                mt-6
                text-[10px]
                tracking-[3px]
                text-[#AAAAAA]
            ">
                NO ORDERS FOUND
            </p>

            <h3 className="
                mt-2
                text-xl
                font-black
            ">
                暂无相关订单
            </h3>

            <p className="
                mt-2
                text-xs
                text-[#808080]
            ">
                你的订单记录将在这里展示
            </p>

            {status === "ALL" ? (
                <Link
                    href="/products"
                    className="
                        mt-6
                        inline-flex
                        items-center gap-2
                        rounded-full
                        bg-[#0B101A]
                        text-white
                        px-6 py-3
                        text-xs font-medium
                    "
                >
                    去逛逛
                    <ArrowRight size={15} />
                </Link>
            ) : (
                <button
                    type="button"
                    onClick={onReset}
                    className="
                        mt-6
                        rounded-full
                        bg-[#0B101A]
                        text-white
                        px-6 py-3
                        text-xs font-medium
                    "
                >
                    查看全部订单
                </button>
            )}
        </motion.div>
    );
}

// ======================================
// 订单卡片
// ======================================

function OrderCard({
    order,
    index,
    onAction,
    onPay,
}: {
    order: Order;
    index: number;
    onPay: (order: Order) => void;
    onAction: (
        order: Order,
        action: "cancel" | "confirm" | "delete"
    ) => void;
}) {
    const reduceMotion = useReducedMotion();
    const [expanded, setExpanded] = useState(false);

    const status = statusConfig[order.status] ?? {
        label: "未知状态",
        english: "UNKNOWN",
        icon: Package,
    };

    const StatusIcon = status.icon;

    const quantity = order.items.reduce(
        (total, item) => total + item.quantity,
        0
    );

    const visibleItems = expanded
        ? order.items
        : order.items.slice(0, 2);

    return (
        <motion.article
            initial={
                reduceMotion
                    ? false
                    : { opacity: 0, y: 16 }
            }
            animate={{ opacity: 1, y: 0 }}
            exit={
                reduceMotion
                    ? { opacity: 0 }
                    : { opacity: 0, y: -8 }
            }
            transition={{
                duration: reduceMotion ? 0 : 0.4,
                delay: reduceMotion
                    ? 0
                    : Math.min(index * 0.06, 0.3),
            }}
            className="
                relative
                overflow-hidden
                rounded-[22px]
                sm:rounded-[26px]
                bg-white
                border border-[#E8E8E8]
                p-4 sm:p-6
                transition-shadow
                duration-300
                hover:shadow-[0_8px_30px_rgba(0,0,0,0.05)]
            "
        >
            {/* 订单头部 */}
            <div className="
                flex items-start
                justify-between
                gap-3
            ">
                <div className="min-w-0">
                    <p className="
                        text-[9px]
                        tracking-[2px]
                        text-[#999999]
                    ">
                        ORDER NUMBER
                    </p>

                    <p className="
                        mt-1
                        text-xs sm:text-sm
                        font-bold
                        break-all
                    ">
                        {order.orderNo}
                    </p>

                    <p className="
                        mt-1.5
                        text-[10px]
                        sm:text-xs
                        text-[#808080]
                    ">
                        {formatDate(order.createdAt)}
                    </p>
                </div>

                <div className="
                    shrink-0
                    flex items-center gap-1.5
                    bg-[#0B101A]
                    text-white
                    rounded-full
                    px-3 py-2
                ">
                    <StatusIcon
                        size={13}
                        strokeWidth={1.7}
                    />

                    <span className="
                        text-[10px]
                        sm:text-xs
                        whitespace-nowrap
                    ">
                        {status.label}
                    </span>
                </div>
            </div>

            <div className="
                mt-4
                h-px
                bg-[#EEEEEE]
            " />

            {/* 商品明细 */}
            <div className="
                divide-y
                divide-[#F3F2F2]
            ">
                {visibleItems.map(item => (
                    <OrderProduct
                        key={item.id}
                        item={item}
                        currency={order.currency}
                    />
                ))}
            </div>

            {/* 展开更多商品 */}
            {order.items.length > 2 && (
                <button
                    type="button"
                    onClick={() =>
                        setExpanded(value => !value)
                    }
                    className="
                        w-full
                        flex items-center
                        justify-center gap-1
                        py-2
                        text-xs
                        text-[#808080]
                        hover:text-black
                    "
                >
                    {expanded
                        ? "收起商品"
                        : `展开全部 ${order.items.length} 种商品`}

                    <motion.span
                        animate={{
                            rotate: expanded ? 180 : 0,
                        }}
                    >
                        <ChevronDown size={14} />
                    </motion.span>
                </button>
            )}

            {/* 物流信息 */}
            {order.status === "SHIPPING" &&
                order.trackingNo && (
                    <div className="
                        flex items-center gap-3
                        bg-[#F3F2F2]
                        rounded-xl
                        px-3 py-3
                        mb-3
                    ">
                        <Truck
                            size={20}
                            strokeWidth={1.5}
                            className="shrink-0"
                        />

                        <div className="min-w-0">
                            <p className="
                                text-xs
                                font-semibold
                            ">
                                {order.shippingCompany
                                    || "物流运输中"}
                            </p>

                            <p className="
                                mt-1
                                text-[10px]
                                text-[#808080]
                                break-all
                            ">
                                {order.trackingNo}
                            </p>
                        </div>
                    </div>
                )}

            <div className="
                h-px
                bg-[#EEEEEE]
            " />

            {/* 订单金额 */}
            <div className="
                flex items-center
                justify-between
                gap-3
                mt-4
            ">
                <span className="
                    text-xs
                    text-[#808080]
                ">
                    共 {quantity} 件商品
                </span>

                <div className="
                    flex items-baseline
                    gap-2
                ">
                    <span className="
                        text-[10px]
                        text-[#808080]
                    ">
                        应付金额
                    </span>

                    <span className="
                        text-xl sm:text-2xl
                        font-black
                        tracking-tight
                        tabular-nums
                    ">
                        {formatMoney(
                            order.payableAmount,
                            order.currency
                        )}
                    </span>
                </div>
            </div>

            {/* 操作按钮 */}
            <div className="
                mt-5
                flex flex-wrap
                items-center
                justify-end
                gap-2
            ">
                {order.status === "UNPAID" && (
                    <motion.button type="button"
                        whileTap={reduceMotion ? {} : { scale: 0.95 }}
                        onClick={() => onAction(order, "cancel")}
                        className="rounded-full bg-white text-[#0B101A] border border-[#DDDDDD] px-5 py-2.5 text-xs font-medium hover:border-[#0B101A]">
                        取消订单
                    </motion.button>
                )}
                {(order.status === "CANCELLED" || order.status === "COMPLETED") && (
                    <motion.button type="button"
                        whileTap={reduceMotion ? {} : { scale: 0.95 }}
                        onClick={() => onAction(order, "delete")}
                        className="inline-flex items-center gap-1 rounded-full bg-white text-[#0B101A] border border-[#DDDDDD] px-4 py-2.5 text-xs font-medium hover:border-[#0B101A]">
                        <Trash2 size={14} /> 删除订单
                    </motion.button>
                )}
                <AfterSaleButton order={order} />
                {order.status === "UNPAID" ? (
                    <motion.button type="button"
                        whileTap={reduceMotion ? {} : { scale: 0.95 }}
                        onClick={() => onPay(order)}
                        className="inline-flex items-center gap-1 rounded-full bg-[#0B101A] text-white border border-[#0B101A] px-5 py-2.5 text-xs font-medium hover:bg-black">
                        支付订单 <ArrowUpRight size={14} />
                    </motion.button>
                ) : (
                    <Link
                        href={`/user/orders/${order.id}`}
                        className="
                        group
                        inline-flex
                        items-center gap-1
                        rounded-full
                        border border-[#DDDDDD]
                        px-4 py-2.5
                        text-xs
                        font-medium
                        hover:border-[#0B101A]
                        transition-colors
                    "
                    >
                        订单详情

                        <ArrowUpRight
                            size={14}
                            className="
                            transition-transform
                            group-hover:translate-x-0.5
                            group-hover:-translate-y-0.5
                        "
                        />
                    </Link>
                )}

                {order.status === "SHIPPING" && (
                    <motion.button
                        type="button"
                        whileTap={
                            reduceMotion
                                ? {}
                                : { scale: 0.95 }
                        }
                        onClick={() =>
                            onAction(order, "confirm")
                        }
                        className="
                            rounded-full
                            bg-[#0B101A]
                            text-white
                            px-5 py-2.5
                            text-xs
                            font-medium
                        "
                    >
                        确认收货
                    </motion.button>
                )}
            </div>
        </motion.article>
    );
}

// ======================================
// 订单主页面
// ======================================

function OrdersContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const reduceMotion = useReducedMotion();

    const activeStatus = normalizeStatus(
        searchParams.get("status")
    );

    const [paymentOrder, setPaymentOrder] = useState<Order | null>(null);
    const [ready, setReady] = useState(false);

    const counts = useOrderCounts(ready);

    const tabCounts: Record<string, number> = {
        ALL: counts
            ? counts.unpaid +
              counts.tobeverified +
              counts.pending +
              counts.shipping +
              counts.completed +
              counts.cancelled + (counts.afterSale ?? 0)
            : 0,
        AFTERSALE: counts?.afterSale ?? 0,
        UNPAID: counts?.unpaid ?? 0,
        TOBEVERIFIED: counts?.tobeverified ?? 0,
        PENDING: counts?.pending ?? 0,
        SHIPPING: counts?.shipping ?? 0,
        COMPLETED: counts?.completed ?? 0,
        CANCELLED: counts?.cancelled ?? 0,
    };

    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);
    const [error, setError] = useState("");
    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [refreshKey, setRefreshKey] = useState(0);

    // 防止快速切换状态时旧请求覆盖新数据
    const requestId = useRef(0);
    const moreLock = useRef(false);
    const actionLock = useRef(false);

    const [actionLoading, setActionLoading] =
        useState(false);

    const [actionError, setActionError] =
        useState("");

    const [dialog, setDialog] = useState<{
        order: Order;
        action: "cancel" | "confirm" | "delete";
    } | null>(null);

    // 登录验证
    useEffect(() => {
        if (!getUserInfo()) {
            router.replace("/user/login");
            return;
        }

        setReady(true);
    }, [router]);

    // 切换状态 / 刷新列表
    useEffect(() => {
        if (!ready) return;

        const currentId = ++requestId.current;

        moreLock.current = false;

        setLoading(true);
        setLoadingMore(false);
        setError("");
        setPage(1);
        setOrders([]);
        setTotal(0);

        getOrdersApi({
            status: activeStatus === "ALL" || activeStatus === "AFTERSALE"
                    ? undefined
                    : activeStatus,
                afterSale: activeStatus === "AFTERSALE"
                    ? "ACTIVE"
                    : undefined,
            page: 1,
            limit: PAGE_SIZE,
        })
            .then(result => {
                if (currentId !== requestId.current) {
                    return;
                }

                setOrders(result.items);
                setTotal(result.total);
            })
            .catch(err => {
                if (currentId !== requestId.current) {
                    return;
                }

                setError(
                    err instanceof Error
                        ? err.message
                        : "订单加载失败"
                );
            })
            .finally(() => {
                if (currentId === requestId.current) {
                    setLoading(false);
                }
            });

        return () => {
            requestId.current++;
        };
    }, [ready, activeStatus, refreshKey]);

    // 切换标签并同步 URL
    const changeStatus = (status: OrderFilter) => {
        const params = new URLSearchParams(
            searchParams.toString()
        );

        if (status === "ALL") {
            params.delete("status");
        } else {
            params.set("status", status);
        }

        const query = params.toString();

        router.replace(
            query
                ? `/user/orders?${query}`
                : "/user/orders",
            { scroll: false }
        );
    };

    useEffect(() => {
        const onAfterSaleCreated = () => {
            changeStatus("AFTERSALE");
            setRefreshKey(value => value + 1);
        };

        window.addEventListener(
            "after-sale-created",
            onAfterSaleCreated
        );

        return () => {
            window.removeEventListener(
                "after-sale-created",
                onAfterSaleCreated
            );
        };
    });

    // 分页加载
    const loadMore = async () => {
        if (
            loading ||
            moreLock.current ||
            orders.length >= total
        ) {
            return;
        }

        moreLock.current = true;

        const currentId = requestId.current;

        setLoadingMore(true);
        setError("");

        try {
            const nextPage = page + 1;

            const result = await getOrdersApi({
                status: activeStatus === "ALL" || activeStatus === "AFTERSALE"
                    ? undefined
                    : activeStatus,
                afterSale: activeStatus === "AFTERSALE"
                    ? "ACTIVE"
                    : undefined,
                page: nextPage,
                limit: PAGE_SIZE,
            });

            if (currentId !== requestId.current) {
                return;
            }

            setOrders(previous => {
                const existing = new Set(
                    previous.map(item => item.id)
                );

                return [
                    ...previous,
                    ...result.items.filter(
                        item => !existing.has(item.id)
                    ),
                ];
            });

            setTotal(result.total);
            setPage(nextPage);
        } catch (err) {
            if (currentId === requestId.current) {
                setError(
                    err instanceof Error
                        ? err.message
                        : "加载更多失败，请重试"
                );
            }
        } finally {
            if (currentId === requestId.current) {
                moreLock.current = false;
                setLoadingMore(false);
            }
        }
    };

    // 打开操作确认弹窗
    const openAction = (
        order: Order,
        action: "cancel" | "confirm" | "delete"
    ) => {
        setActionError("");
        setDialog({ order, action });
    };

    // 执行订单操作
    const handleAction = async () => {
        if (!dialog || actionLock.current) return;

        actionLock.current = true;
        setActionLoading(true);
        setActionError("");

        try {
            if (dialog.action === "cancel") {
                await cancelOrderApi(dialog.order.id);
            } else if (dialog.action === "delete") {
                await deleteOrderApi(dialog.order.id);
            } else {
                await confirmOrderApi(dialog.order.id);
            }

            setDialog(null);

            window.dispatchEvent(new Event("order-count-updated"));

            // 操作成功后重新获取订单
            setRefreshKey(value => value + 1);
        } catch (err) {
            setActionError(
                err instanceof Error
                    ? err.message
                    : "操作失败，请稍后重试"
            );
        } finally {
            actionLock.current = false;
            setActionLoading(false);
        }
    };

    return (
        <main className="
            min-h-screen
            bg-[#F3F2F2]
            text-[#0B101A]
        ">
            <div className="
                max-w-[1100px]
                mx-auto
                px-4 sm:px-8 lg:px-10
                pb-28
            ">

                {/* ==========================
                    顶部 Banner
                ========================== */}

                <section className="
                    relative isolate
                    flex items-center
                    h-[175px]
                    sm:h-[230px]
                    lg:h-[260px]
                    overflow-hidden
                ">
                    {/* 网格背景 */}
                    <div
                        aria-hidden="true"
                        className="
                            absolute inset-0
                            opacity-[0.035]
                            pointer-events-none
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
                            backgroundSize: "28px 28px",
                            maskImage:
                                "linear-gradient(to left, black, transparent 80%)",
                        }}
                    />

                    <motion.div
                        initial={
                            reduceMotion
                                ? false
                                : { opacity: 0, x: -12 }
                        }
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.5 }}
                        className="
                            relative z-20
                            shrink-0
                            w-[58%]
                        "
                    >
                        <div className="
                            flex items-center gap-2
                            text-[9px]
                            sm:text-xs
                            tracking-[2px]
                            text-[#808080]
                        ">
                            <span className="
                                w-1.5 h-1.5
                                rounded-full
                                bg-[#0B101A]
                            " />

                            PERSONAL SPACE / 02
                        </div>

                        <h1 className="
                            mt-3
                            text-[34px]
                            sm:text-[50px]
                            lg:text-[62px]
                            font-black
                            tracking-[-0.05em]
                            leading-tight
                            whitespace-nowrap
                        ">
                            我的订单
                            <span className="text-[#AAAAAA]">
                                .
                            </span>
                        </h1>

                        <p className="
                            mt-2
                            text-[11px]
                            sm:text-sm
                            text-[#808080]
                        ">
                            每一份期待，都有迹可循。
                        </p>

                        <motion.div
                            initial={
                                reduceMotion
                                    ? false
                                    : { width: 0 }
                            }
                            animate={{ width: 36 }}
                            transition={{ duration: 0.7 }}
                            className="
                                mt-5
                                h-[3px]
                                rounded-full
                                bg-[#0B101A]
                            "
                        />
                    </motion.div>

                    {/* 右侧星轨图标 */}
                    <div className="
                        absolute
                        right-2
                        sm:right-10
                        lg:right-16
                        top-1/2
                        -translate-y-1/2
                        w-[125px] h-[125px]
                        sm:w-[185px] sm:h-[185px]
                        lg:w-[210px] lg:h-[210px]
                        flex items-center justify-center
                        pointer-events-none
                    ">
                        <motion.div
                            animate={
                                reduceMotion
                                    ? {}
                                    : { rotate: 360 }
                            }
                            transition={{
                                duration: 18,
                                repeat: reduceMotion
                                    ? 0
                                    : Infinity,
                                ease: "linear",
                            }}
                            className="
                                absolute inset-0
                                rounded-full
                                border border-[#CCCCCC]
                            "
                        >
                            <span className="
                                absolute
                                top-[8%] left-[18%]
                                w-2 h-2
                                rounded-full
                                bg-[#0B101A]
                            " />
                        </motion.div>

                        <motion.div
                            animate={
                                reduceMotion
                                    ? {}
                                    : { rotate: -360 }
                            }
                            transition={{
                                duration: 24,
                                repeat: reduceMotion
                                    ? 0
                                    : Infinity,
                                ease: "linear",
                            }}
                            className="
                                absolute inset-3
                                rounded-full
                                border border-dashed
                                border-[#CCCCCC]
                            "
                        />

                        <motion.div
                            animate={
                                reduceMotion
                                    ? {}
                                    : {
                                        y: [0, -7, 0],
                                        rotate: [-3, 3, -3],
                                    }
                            }
                            transition={{
                                duration: 4,
                                repeat: reduceMotion
                                    ? 0
                                    : Infinity,
                                ease: "easeInOut",
                            }}
                        >
                            <Package
                                strokeWidth={1.1}
                                className="
                                    w-[65px] h-[65px]
                                    sm:w-[95px] sm:h-[95px]
                                    lg:w-[110px] lg:h-[110px]
                                "
                            />
                        </motion.div>
                    </div>
                </section>

                {/* ==========================
                    状态筛选导航
                ========================== */}

                <div className="
                    overflow-x-auto
                    rounded-[24px]
                    bg-white
                    border border-[#E8E8E8]
                    p-1.5
                    [scrollbar-width:none]
                    [&::-webkit-scrollbar]:hidden
                ">
                    <div className="
                        flex
                        min-w-[420px]
                        gap-1
                    ">
                        {tabs.map(tab => {
                            const active =
                                activeStatus === tab.value;

                            return (
                                <button
                                    key={tab.value}
                                    type="button"
                                    aria-pressed={active}
                                    onClick={() =>
                                        changeStatus(tab.value)
                                    }
                                    className="
                                        relative
                                        flex-1
                                        px-3 py-3
                                        rounded-full
                                        whitespace-nowrap
                                        text-xs sm:text-sm
                                        font-medium
                                    "
                                >
                                    {active && (
                                        <motion.div
                                            layoutId="order-active-tab"
                                            initial={false}
                                            transition={
                                                reduceMotion
                                                    ? {
                                                        duration: 0,
                                                    }
                                                    : {
                                                        type: "spring",
                                                        stiffness: 400,
                                                        damping: 32,
                                                    }
                                            }
                                            className="
                                                absolute inset-0
                                                rounded-full
                                                bg-[#0B101A]
                                            "
                                        />
                                    )}

                                    <span className={`
                                        relative z-10
                                        transition-colors
                                        duration-200
                                        ${active
                                            ? "text-white"
                                            : "text-[#808080]"
                                        }
                                    `}>
                                        {tab.label}
    <span className="ml-1 inline-flex min-w-[18px] items-center justify-center rounded-full bg-gray-100 px-1.5 py-0.5 text-[10px] font-semibold text-gray-700">
        {counts ? (tabCounts[tab.value] ?? 0) : "—"}
    </span>
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* ==========================
                    订单列表头部
                ========================== */}

                <div className="
                    flex items-center
                    justify-between
                    gap-3
                    mt-6 mb-3
                    px-1
                ">
                    <div className="
                        flex items-center
                        gap-2
                    ">
                        <span className="
                            text-[10px]
                            tracking-[2px]
                            text-[#808080]
                        ">
                            ORDER HISTORY
                        </span>

                        <span className="
                            text-xs
                            font-medium
                        ">
                            {loading ? "—" : total}
                        </span>
                    </div>

                    <button
                        type="button"
                        disabled={loading || loadingMore}
                        onClick={() =>
                            setRefreshKey(value => value + 1)
                        }
                        className="
                            flex items-center gap-1.5
                            text-xs
                            text-[#808080]
                            hover:text-[#0B101A]
                            disabled:opacity-50
                        "
                    >
                        <RefreshCw
                            size={14}
                            className={
                                loading
                                    ? "motion-safe:animate-spin"
                                    : ""
                            }
                        />
                        刷新
                    </button>
                </div>

                {/* ==========================
                    订单列表
                ========================== */}

                <div aria-busy={loading || loadingMore}>
                    {loading || !ready ? (
                        <OrderSkeleton />
                    ) : error && orders.length === 0 ? (
                        <div className="
                            bg-white
                            rounded-[24px]
                            p-10
                            text-center
                        ">
                            <CircleX
                                size={36}
                                strokeWidth={1.3}
                                className="mx-auto"
                            />

                            <p className="
                                mt-4
                                text-sm
                                font-semibold
                            ">
                                订单加载失败
                            </p>

                            <p className="
                                mt-2
                                text-xs
                                text-[#808080]
                            ">
                                {error}
                            </p>

                            <button
                                type="button"
                                onClick={() =>
                                    setRefreshKey(
                                        value => value + 1
                                    )
                                }
                                className="
                                    mt-5
                                    rounded-full
                                    bg-[#0B101A]
                                    text-white
                                    px-6 py-2.5
                                    text-xs
                                "
                            >
                                重新加载
                            </button>
                        </div>
                    ) : orders.length === 0 ? (
                        <EmptyOrders
                            status={activeStatus}
                            onReset={() =>
                                changeStatus("ALL")
                            }
                        />
                    ) : (
                        <div className="
                            grid grid-cols-1
                            lg:grid-cols-2
                            items-start
                            gap-3 sm:gap-5
                        ">
                            <AnimatePresence>
                                {orders.map((order, index) => (
                                    <OrderCard
                                        key={order.id}
                                        order={order}
                                        index={index}
                                        onAction={openAction}
                                        onPay={setPaymentOrder}
                                    />
                                ))}
                            </AnimatePresence>
                        </div>
                    )}
                </div>

                {/* ==========================
                    分页加载
                ========================== */}

                {!loading && orders.length > 0 && (
                    <div className="
                        mt-6
                        flex flex-col
                        items-center
                        gap-3
                    ">
                        {error && (
                            <p
                                role="alert"
                                className="
                                    text-xs
                                    text-[#808080]
                                "
                            >
                                {error}
                            </p>
                        )}

                        {orders.length < total ? (
                            <button
                                type="button"
                                disabled={loadingMore}
                                onClick={loadMore}
                                className="
                                    inline-flex
                                    items-center gap-2
                                    bg-white
                                    border border-[#DDDDDD]
                                    rounded-full
                                    px-6 py-3
                                    text-xs
                                    font-medium
                                    hover:bg-[#0B101A]
                                    hover:text-white
                                    transition-colors
                                    disabled:opacity-50
                                "
                            >
                                {loadingMore ? (
                                    <LoaderCircle
                                        size={15}
                                        className="animate-spin"
                                    />
                                ) : (
                                    <ChevronDown size={15} />
                                )}

                                {loadingMore
                                    ? "加载中..."
                                    : "加载更多订单"}
                            </button>
                        ) : (
                            <div className="
                                flex items-center gap-4
                                text-[10px]
                                tracking-[2px]
                                text-[#AAAAAA]
                            ">
                                <span className="
                                    w-8 h-px
                                    bg-[#DDDDDD]
                                " />

                                END OF LIST

                                <span className="
                                    w-8 h-px
                                    bg-[#DDDDDD]
                                " />
                            </div>
                        )}
                    </div>
                )}

                {/* 底部品牌文字 */}
                <div className="
                    mt-8
                    flex items-center
                    justify-between
                    gap-4
                    text-[9px]
                    tracking-[1px]
                    text-[#999999]
                ">
                    <span>DESIGNED FOR YOU.</span>

                    <span className="
                        flex-1
                        h-px
                        bg-[#DDDDDD]
                    " />

                    <span>NEOPUFFONE.</span>
                </div>
            </div>

            {paymentOrder && (
                <OrderPaymentDialog key={paymentOrder.id} order={paymentOrder}
                    onClose={() => setPaymentOrder(null)}
                    onSuccess={() => {
                        window.dispatchEvent(new Event("order-count-updated"));
                        setPaymentOrder(null);
                        changeStatus("TOBEVERIFIED");
                        setRefreshKey(value => value + 1);
                    }} />
            )}

            {/* ==========================
                操作确认弹窗
            ========================== */}

            <Dialog.Root open={!!dialog} onOpenChange={open => { if (!open && !actionLock.current) setDialog(null); }}>
                <Dialog.Portal>
                    <Dialog.Overlay className="fixed inset-0 z-[200] bg-black/45 backdrop-blur-sm" />
                    {dialog && <Dialog.Content onEscapeKeyDown={e => { if (actionLock.current) e.preventDefault(); }} onInteractOutside={e => e.preventDefault()} className="fixed z-[201] left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[calc(100%-32px)] max-w-[400px] rounded-[26px] bg-white p-6 outline-none shadow-2xl">
                        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#F3F2F2]">{dialog.action === "delete" ? <Trash2 /> : dialog.action === "cancel" ? <CircleX /> : <CircleCheck />}</div>
                        <Dialog.Title className="text-center text-xl font-bold">{dialog.action === "delete" ? "确认删除订单？" : dialog.action === "cancel" ? "确认取消订单？" : "确认收货？"}</Dialog.Title>
                        <Dialog.Description className="mt-2 text-center text-sm text-gray-500">{dialog.action === "delete" ? "删除后，该订单将不再显示于订单列表。" : dialog.action === "cancel" ? "取消后，该订单将无法继续支付。" : "请确认已经收到商品。"}</Dialog.Description>
                        <p className="my-4 break-all rounded-xl bg-gray-100 p-3 text-center text-xs">{dialog.order.orderNo}</p>
                        {actionError && <p role="alert" className="mb-3 text-sm text-red-600">{actionError}</p>}
                        <div className="grid grid-cols-2 gap-3"><button type="button" autoFocus disabled={actionLoading} onClick={() => setDialog(null)} className="rounded-full border py-3 text-sm disabled:opacity-50">暂不操作</button><button type="button" disabled={actionLoading} onClick={handleAction} className="rounded-full bg-[#0B101A] py-3 text-sm text-white disabled:opacity-50">{actionLoading ? "处理中…" : "确认"}</button></div>
                    </Dialog.Content>}
                </Dialog.Portal>
            </Dialog.Root>
        </main>
    );
}


// useSearchParams 需要 Suspense 边界
export default function OrdersPage() {
    return (
        <Suspense
            fallback={
                <main className="
                    min-h-screen
                    bg-[#F3F2F2]
                    px-4 py-10
                ">
                    <div className="
                        max-w-[1100px]
                        mx-auto
                    ">
                        <OrderSkeleton />
                    </div>
                </main>
            }
        >
            <OrdersContent />
        </Suspense>
    );
}
