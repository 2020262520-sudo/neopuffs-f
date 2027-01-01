
"use client";
import PaymentProofExample from "./PaymentProofExample";
import AddressSelector from "./AddressSelector";
import { useEffect, useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import Image from "@/components/common/SiteImage";

import {
    ArrowLeft,
    ArrowRight,
    ClipboardCheck,
    Copy,
    Check,
    ImagePlus,
    LoaderCircle,
    QrCode,
    ShieldCheck,
    X,
    MapPin,
    UserRound,
    Phone,
    CreditCard,
    MessageSquare,
    Sparkles,
} from "lucide-react";

import {
    getOrderDetailApi,
    submitPaymentProofApi,
} from "@/api/order";

import { integralCF } from "@/styles/fonts";
import { cn } from "@/lib/utils";
import {
    getPaymentQrcodeApi,
} from "@/api/order";
import {
    getPaymentStatusApi,
    type PaymentMethod,
    type PaymentChannelStatus,
} from "@/api/payment";

import PaymentMethodSelector from "./PaymentMethodSelector";

type PaymentOrder = {
    id: string;
    orderNo: string;
    payableAmount: string | number;
    currency: string;
};

interface OrderPaymentDialogProps {
    order: PaymentOrder;
    onClose: () => void;
    onSuccess: () => void;
}

export default function OrderPaymentDialog({
    order,
    onClose,
    onSuccess,
}: OrderPaymentDialogProps) {

    const [paymentMethod, setPaymentMethod] =
        useState<PaymentMethod>("WECHAT");

    const [channels, setChannels] =
        useState<PaymentChannelStatus[]>([]);

    const paymentName =
        paymentMethod === "WECHAT" ? "微信支付" : "支付宝";

    const paymentApp =
        paymentMethod === "WECHAT" ? "微信" : "支付宝";

    const paymentRequest = useRef<AbortController | null>(null);

    const hasSelectedMethod = useRef(false);

    const [qrcode, setQrcode] = useState("");
    const [qrcodeLoading, setQrcodeLoading] = useState(true);
    const [qrcodeError, setQrcodeError] = useState("");
    const [qrcodeRetry, setQrcodeRetry] = useState(0);
    const [paymentPaused, setPaymentPaused] =
        useState(false);

    const [paymentVersion, setPaymentVersion] =
        useState<number | null>(null);
    // ======================================
    // 支付步骤
    // ======================================

    const [step, setStep] = useState<"checkout" | "proof">(
        "checkout",
    );

    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [copied, setCopied] = useState(false);

    // ======================================
    // 收货信息
    // ======================================

    const [receiverName, setReceiverName] = useState("");
    const [receiverPhone, setReceiverPhone] = useState("");
    const [receiverRegion, setReceiverRegion] = useState("");
    const [receiverAddress, setReceiverAddress] = useState("");
    const [remark, setRemark] = useState("");

    // ======================================
    // 付款凭证
    // ======================================

    const [file, setFile] = useState<File | null>(null);
    const [preview, setPreview] = useState("");

    const lock = useRef(false);
    const upload = useRef<HTMLInputElement>(null);
    const scrollRef = useRef<HTMLDivElement>(null);

    const amount = new Intl.NumberFormat("zh-CN", {
        style: "currency",
        currency: order.currency,
    }).format(Number(order.payableAmount));


    function changePaymentMethod(method: PaymentMethod) {
        if (method === paymentMethod || busy) return;

        hasSelectedMethod.current = true;

        paymentRequest.current?.abort();

        setQrcode("");
        setPaymentVersion(null);
        setQrcodeError("");
        setQrcodeLoading(true);
        setPaymentPaused(false);
        setFile(null);
        setError("");

        setPaymentMethod(method);
    }

    useEffect(() => {
        if (step !== "checkout") {
            setQrcode("");
            return;
        }

        const controller = new AbortController();

        paymentRequest.current = controller;

        const signal = controller.signal;

        let active = true;
        let checking = false;
        let currentKey = "";
        let currentQrcode = "";

        function isActive() {
            return active && !signal.aborted;
        }

        function clearQrcode() {
            currentKey = "";
            currentQrcode = "";

            setQrcode("");
            setPaymentVersion(null);
        }

        async function checkPayment() {
            if (!isActive() || checking) return;

            checking = true;

            try {
                const status = await getPaymentStatusApi(signal);

                if (!isActive()) return;

                if (!Array.isArray(status.channels)) {
                    throw new Error("支付渠道配置暂不可用");
                }

                setChannels(status.channels);

                const channel = status.channels.find(
                    (item) => item.paymentMethod === paymentMethod,
                );

                if (
                    !status.globalEnabled ||
                    !channel?.enabled
                ) {
                    clearQrcode();

                    const available = status.channels.find(
                        (item) => item.enabled,
                    );

                    // 首次进入时，如果默认微信不可用，
                    // 自动选择已开启的支付渠道。
                    if (
                        status.globalEnabled &&
                        available &&
                        !hasSelectedMethod.current
                    ) {
                        controller.abort();
                        setPaymentMethod(available.paymentMethod);
                        return;
                    }

                    setPaymentPaused(true);

                    setQrcodeError(
                        channel?.suspendReason ||
                        status.suspendReason ||
                        "当前支付渠道暂不可用，请切换其他方式",
                    );

                    return;
                }

                setPaymentPaused(false);

                const key =
                    `${paymentMethod}:${status.globalVersion}:${channel.version}`;

                if (currentKey === key && currentQrcode) {
                    setQrcodeError("");
                    return;
                }

                clearQrcode();
                setQrcodeLoading(true);
                setQrcodeError("");

                const result = await getPaymentQrcodeApi(
                    order.id,
                    paymentMethod,
                    signal,
                );

                if (!isActive()) return;

                if (
                    !result.success ||
                    !result.qrcode ||
                    result.paymentMethod !== paymentMethod ||
                    result.orderNo !== order.orderNo ||
                    Number(result.payableAmount) !==
                        Number(order.payableAmount) ||
                    result.currency !== order.currency
                ) {
                    throw new Error("支付信息校验失败，请重新获取");
                }

                if (
                    result.version !== channel.version ||
                    result.globalVersion !== status.globalVersion
                ) {
                    throw new Error("支付配置已更新，请重新获取");
                }

                const latest = await getPaymentStatusApi(signal);

                if (!isActive()) return;

                setChannels(latest.channels);

                const latestChannel = latest.channels.find(
                    (item) => item.paymentMethod === paymentMethod,
                );

                if (
                    !latest.globalEnabled ||
                    !latestChannel?.enabled ||
                    latestChannel.version !== result.version ||
                    latest.globalVersion !== result.globalVersion
                ) {
                    throw new Error("支付状态已变化，请重新获取");
                }

                currentKey = key;
                currentQrcode = result.qrcode;

                setPaymentVersion(result.version);
                setQrcode(result.qrcode);
                setQrcodeError("");
                setPaymentPaused(false);

            } catch (error) {
                if (!isActive()) return;

                clearQrcode();
                setChannels([]);
                setPaymentPaused(true);

                setQrcodeError(
                    error instanceof Error
                        ? error.message
                        : "支付服务暂不可用，请稍后再试",
                );

            } finally {
                checking = false;

                if (isActive()) {
                    setQrcodeLoading(false);
                }
            }
        }

        clearQrcode();

        setQrcodeLoading(true);
        setQrcodeError("");

        void checkPayment();

        const timer = window.setInterval(() => {
            void checkPayment();
        }, 3000);

        function handleFocus() {
            void checkPayment();
        }

        function handleVisibility() {
            if (document.visibilityState === "visible") {
                void checkPayment();
            }
        }

        window.addEventListener("focus", handleFocus);

        document.addEventListener(
            "visibilitychange",
            handleVisibility,
        );

        return () => {
            active = false;

            controller.abort();

            window.clearInterval(timer);

            window.removeEventListener(
                "focus",
                handleFocus,
            );

            document.removeEventListener(
                "visibilitychange",
                handleVisibility,
            );

            if (paymentRequest.current === controller) {
                paymentRequest.current = null;
            }
        };
    }, [
        order.id,
        order.orderNo,
        order.payableAmount,
        order.currency,
        step,
        qrcodeRetry,
        paymentMethod,
    ]);

    // ======================================
    // 图片预览及资源释放
    // ======================================

    useEffect(() => {
        if (!file) {
            setPreview("");
            return;
        }

        const url = URL.createObjectURL(file);

        setPreview(url);

        return () => URL.revokeObjectURL(url);
    }, [file]);

    // ======================================
    // 切换步骤时滚动到顶部
    // ======================================

    useEffect(() => {
        scrollRef.current?.scrollTo({
            top: 0,
            behavior: "instant",
        });
    }, [step]);

    // ======================================
    // 复制状态自动恢复
    // ======================================

    useEffect(() => {
        if (!copied) return;

        const timer = setTimeout(() => {
            setCopied(false);
        }, 2000);

        return () => clearTimeout(timer);
    }, [copied]);

    // ======================================
    // 复制订单号
    // ======================================

    async function copyOrderNo() {
        try {
            await navigator.clipboard.writeText(order.orderNo);

            setCopied(true);
        } catch {
            setError("复制失败，请手动复制订单号");
        }
    }

    // ======================================
    // 核验订单状态及金额
    // ======================================

    async function verify() {
        const latest = await getOrderDetailApi(order.id);

        if (
            latest.status !== "UNPAID" ||
            Number(latest.payableAmount) !==
            Number(order.payableAmount) ||
            latest.currency !== order.currency
        ) {
            throw new Error(
                "订单状态或金额已变化，请关闭弹窗并刷新订单。",
            );
        }
    }

    // ======================================
    // 进入第二步
    // ======================================

    async function proceed() {
        if (lock.current) return;

        lock.current = true;

        setBusy(true);
        setError("");

        try {
            await verify();

            setStep("proof");
        } catch (e) {
            setError(
                e instanceof Error
                    ? e.message
                    : "订单核对失败，请重试",
            );
        } finally {
            lock.current = false;

            setBusy(false);
        }
    }

    // ======================================
    // 上传付款截图
    // ======================================

    function handleUpload(
        e: React.ChangeEvent<HTMLInputElement>,
    ) {
        const next = e.target.files?.[0];

        e.target.value = "";

        if (!next) return;

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp",
        ];

        if (!allowedTypes.includes(next.type)) {
            setError("仅支持 JPG、PNG、WEBP 格式图片");
            return;
        }

        if (!next.size || next.size > 10 * 1024 * 1024) {
            setError("图片大小不能超过 10MB");
            return;
        }

        setFile(next);
        setError("");
    }

    // ======================================
    // 删除付款截图
    // ======================================

    function removeImage() {
        setFile(null);

        if (upload.current) {
            upload.current.value = "";
        }
    }

    // ======================================
    // 表单校验
    // ======================================

    function validateForm(): boolean {
        if (
            !receiverName.trim() ||
            receiverName.trim().length > 50
        ) {
            setError("请输入有效的收货人姓名");
            return false;
        }

        if (!/^1[3-9]\d{9}$/.test(receiverPhone.trim())) {
            setError("请输入正确的11位手机号码");
            return false;
        }

        if (!receiverRegion.trim()) {
            setError("请输入收货所在省、市、区");
            return false;
        }

        if (receiverAddress.trim().length < 5) {
            setError("请输入完整的详细收货地址");
            return false;
        }

        const fullAddress = [
            receiverRegion.trim(),
            receiverAddress.trim(),
        ].join(" ");

        if (fullAddress.length > 300) {
            setError("完整收货地址不能超过300字");
            return false;
        }

        if (remark.trim().length > 200) {
            setError("订单备注不能超过200字");
            return false;
        }



        if (!file) {
            setError("请上传付款截图");
            return false;
        }

        return true;
    }

    // ======================================
    // 提交订单
    // ======================================

    async function submit() {
        if (lock.current) return;

        if (!validateForm() || !file) return;

        lock.current = true;

        setBusy(true);
        setError("");

        try {
            await verify();

            const result = await submitPaymentProofApi(
                order.id,
                file,
                {
                    receiverName: receiverName.trim(),

                    receiverPhone: receiverPhone.trim(),

                    receiverRegion: receiverRegion.trim(),

                    receiverAddress: [
                        receiverRegion.trim(),
                        receiverAddress.trim(),
                    ].join(" "),

                    remark: remark.trim(),
                },
            );

            if (
                !result.success ||
                result.status !== "TOBEVERIFIED"
            ) {
                throw new Error(
                    "请刷新订单列表核对提交结果",
                );
            }

            // 通知底部导航刷新订单数量
            window.dispatchEvent(
                new Event("order-count-updated"),
            );

            onSuccess();
        } catch (e) {
            setError(
                e instanceof Error
                    ? e.message
                    : "提交失败，请重试",
            );
        } finally {
            lock.current = false;

            setBusy(false);
        }
    }

    // ======================================
    // 公共样式
    // ======================================

    const inputClass =
        "mt-2 w-full rounded-[14px] border border-[#E7E7E7] bg-[#FAFAFA] px-4 py-3 text-base text-[#0B101A] outline-none transition-all placeholder:text-gray-400 focus:border-[#0B101A] focus:bg-white focus:ring-2 focus:ring-black/5 disabled:opacity-60";

    const primaryButton =
        "flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full bg-[#0B101A] px-5 py-3 text-sm font-semibold text-white transition-all hover:bg-[#252A34] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50";

    const labelClass =
        "flex items-center gap-2 text-sm font-medium text-[#0B101A]";

    const canSubmit = Boolean(
        receiverName.trim() &&
        receiverPhone.trim() &&
        receiverRegion.trim() &&
        receiverAddress.trim() &&
        file,
    );

    return (
        <Dialog.Root
            open
            onOpenChange={(open) => {
                if (!open && !lock.current) {
                    onClose();
                }
            }}
        >
            <Dialog.Portal>
                {/* 遮罩层 */}
                <Dialog.Overlay className="fixed inset-0 z-[200] bg-black/50 backdrop-blur-sm" />

                <Dialog.Content
                    onInteractOutside={(e) =>
                        e.preventDefault()
                    }
                    onEscapeKeyDown={(e) => {
                        if (lock.current) {
                            e.preventDefault();
                        }
                    }}
                    className="
                        fixed left-1/2 top-1/2 z-[201]
                        flex max-h-[calc(100dvh-24px)]
                        w-[calc(100%-24px)] max-w-[420px]
                        -translate-x-1/2 -translate-y-1/2
                        flex-col overflow-hidden
                        rounded-[28px] bg-white
                        text-[#0B101A] shadow-2xl outline-none
                    "
                >
                    {/* 关闭按钮 */}
                    <Dialog.Close asChild>
                        <button
                            type="button"
                            disabled={busy}
                            aria-label="关闭弹窗"
                            className="
                                absolute right-4 top-4 z-20
                                flex h-9 w-9 items-center
                                justify-center rounded-full
                                bg-black/5 transition-colors
                                hover:bg-black/10
                                disabled:opacity-50
                            "
                        >
                            <X size={19} />
                        </button>
                    </Dialog.Close>

                    {/* 滚动内容 */}
                    <div
                        ref={scrollRef}
                        className="
                            min-h-0 flex-1 overflow-y-auto
                            overscroll-contain px-5 pb-5 pt-7
                            sm:px-7
                        "
                    >
                        {/* ==============================
                            第一步：订单结算
                        ============================== */}

                        {step === "checkout" && (
                            <>
                                {/* 品牌 Logo */}
                                <div className="relative flex flex-col items-center text-center">
                                    <div
                                        className="
                                            relative flex h-[132px]
                                            w-[180px] items-center
                                            justify-center
                                        "
                                    >
                                        {/* 左侧星星 */}
                                        <Sparkles
                                            size={19}
                                            className="
                                                absolute left-2 top-9
                                                animate-pulse
                                                text-[#D6B66C]
                                                motion-reduce:animate-none
                                            "
                                        />

                                        {/* 右侧星星 */}
                                        <Sparkles
                                            size={24}
                                            className="
                                                absolute right-0 top-3
                                                text-[#D6B66C]
                                                neopuff-sparkle
                                            "
                                        />

                                        {/* 宇航小狗 */}
                                        <div className="neopuff-float">
                                            <Image
                                                src="/images/icon3.png"
                                                alt="NEOPUFFONE"
                                                width={160}
                                                height={132}
                                                unoptimized
                                                priority
                                                className="
                                                    h-[132px] w-[160px]
                                                    scale-[1.35]
                                                    object-contain
                                                "
                                            />
                                        </div>
                                    </div>

                                    <h2
                                        className={cn(
                                            integralCF.className,
                                            "mt-2 text-[26px] font-black tracking-tight",
                                        )}
                                    >
                                        NEOPUFFONE
                                    </h2>

                                    <div className="mt-2 flex items-center gap-2">
                                        <span className="h-px w-6 bg-gray-200" />

                                        <span className="text-[10px] tracking-[0.25em] text-gray-400">
                                            SECURE CHECKOUT
                                        </span>

                                        <span className="h-px w-6 bg-gray-200" />
                                    </div>

                                    <Dialog.Title className="mt-5 text-xl font-bold">
                                        订单结算
                                    </Dialog.Title>

                                    <Dialog.Description className="mt-1 text-xs text-gray-400">
                                        请核对订单金额后完成支付
                                    </Dialog.Description>
                                </div>

                                {/* 支付金额 */}
                                <div className="mt-6 text-center">
                                    <p className="text-xs text-gray-400">
                                        应付金额
                                    </p>

                                    <div
                                        className="
                                            mt-1 text-[42px] font-black
                                            leading-tight tracking-tight
                                            tabular-nums
                                        "
                                    >
                                        {amount}
                                    </div>
                                </div>

                                {/* 订单编号 */}
                                <div
                                    className="
                                        mt-4 flex items-center
                                        justify-between gap-3
                                        rounded-2xl bg-[#F5F5F5]
                                        px-4 py-3
                                    "
                                >
                                    <div className="min-w-0 flex-1">
                                        <p className="text-[10px] text-gray-400">
                                            ORDER NUMBER
                                        </p>

                                        <p className="mt-1 break-all text-xs font-semibold">
                                            {order.orderNo}
                                        </p>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={copyOrderNo}
                                        aria-label="复制订单号"
                                        className="
                                            flex shrink-0 items-center
                                            gap-1 rounded-lg bg-white
                                            px-3 py-2 text-xs
                                            transition-colors
                                            hover:bg-gray-200
                                        "
                                    >
                                        {copied ? (
                                            <>
                                                <Check
                                                    size={14}
                                                    className="text-green-600"
                                                />
                                                已复制
                                            </>
                                        ) : (
                                            <>
                                                <Copy size={14} />
                                                复制
                                            </>
                                        )}
                                    </button>
                                </div>


                                <PaymentMethodSelector
                                    value={paymentMethod}
                                    channels={channels}
                                    disabled={busy}
                                    onChange={changePaymentMethod}
                                />

                                {/* 二维码区域 */}
                                <div className="mt-6 flex flex-col items-center">
                                    <div
                                        className="
                                            relative flex h-[180px]
                                            w-[180px] items-center
                                            justify-center rounded-2xl
                                            bg-[#F8F8F8] p-4
                                        "
                                    >
                                        {/* 四角扫描边框 */}
                                        <span className="absolute left-0 top-0 h-6 w-6 rounded-tl-xl border-l-[3px] border-t-[3px] border-[#0B101A]" />

                                        <span className="absolute right-0 top-0 h-6 w-6 rounded-tr-xl border-r-[3px] border-t-[3px] border-[#0B101A]" />

                                        <span className="absolute bottom-0 left-0 h-6 w-6 rounded-bl-xl border-b-[3px] border-l-[3px] border-[#0B101A]" />

                                        <span className="absolute bottom-0 right-0 h-6 w-6 rounded-br-xl border-b-[3px] border-r-[3px] border-[#0B101A]" />

                                        <div className="relative flex h-full w-full items-center justify-center overflow-hidden">
                                            {/* 当前二维码占位 */}

                                            <div className="flex h-full w-full items-center justify-center bg-white">
                                                {qrcodeLoading ? (
                                                    <div className="flex flex-col items-center gap-3">
                                                        <LoaderCircle
                                                            size={28}
                                                            className="animate-spin text-gray-400"
                                                        />

                                                        <span className="text-xs text-gray-400">
                                                            正在获取支付二维码
                                                        </span>
                                                    </div>
                                                ) : paymentPaused || qrcodeError ? (
                                                    <div className="flex flex-col items-center justify-center gap-2 px-3 text-center">
                                                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50">
                                                            <ShieldCheck
                                                                size={26}
                                                                className="text-red-500"
                                                            />
                                                        </div>

                                                        <p className="text-sm font-bold text-red-600">
                                                            支付暂不可用
                                                        </p>

                                                        <p className="max-h-16 overflow-y-auto break-all text-[11px] leading-relaxed text-gray-500">
                                                            {qrcodeError ||
                                                                "支付服务暂时关闭，请稍后再试"}
                                                        </p>

                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                setQrcodeRetry(
                                                                    (value) => value + 1,
                                                                )
                                                            }
                                                            className="mt-1 rounded-full bg-black px-4 py-2 text-xs text-white"
                                                        >
                                                            刷新支付状态
                                                        </button>
                                                    </div>
                                                ) : qrcode ? (
                                                    <Image
                                                        key={`${paymentMethod}-${paymentVersion ?? "qrcode"}`}
                                                        src={qrcode}
                                                        alt={`${paymentName}收款二维码`}
                                                        width={180}
                                                        height={180}
                                                        unoptimized
                                                        className="h-full w-full object-contain"
                                                    />
                                                ) : null}
                                            </div>

                                            {/* 扫描动画 */}
                                            {qrcode &&
                                                !paymentPaused &&
                                                !qrcodeLoading &&
                                                !qrcodeError && (
                                                    <div
                                                        className="
                neopuff-scan absolute
                left-0 right-0 h-[2px]
                bg-[#0B101A]/60
                shadow-[0_0_12px_rgba(0,0,0,0.25)]
            "
                                                    />
                                                )}
                                        </div>
                                    </div>

                                    <p className="mt-3 text-xs font-medium text-gray-500">
                                        支付二维码
                                    </p>

                                    <p className="mt-1 text-center text-[11px] text-gray-400">
                                        {paymentName}
                                    </p>
                                </div>

                                {paymentPaused && (
                                    <div
                                        role="alert"
                                        className="
            mt-4 rounded-2xl
            border border-red-100
            bg-red-50 p-4
        "
                                    >
                                        <div className="flex items-start gap-2">
                                            <ShieldCheck
                                                size={20}
                                                className="shrink-0 text-red-500"
                                            />

                                            <div>
                                                <p className="text-sm font-bold text-red-600">
                                                    当前无法收款
                                                </p>

                                                <p className="mt-2 text-xs leading-relaxed text-red-500">
                                                    {qrcodeError ||
                                                        "请等待支付服务恢复"}
                                                </p>

                                                <p className="mt-2 text-[11px] leading-relaxed text-gray-500">
                                                    您的订单仍然保留，无需重复下单。
                                                    请勿使用之前保存的收款二维码继续付款。
                                                </p>

                                                <p className="mt-2 text-[11px] leading-relaxed text-gray-500">
                                                    如果您已经完成付款，
                                                    可以继续提交付款凭证。
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* 支付提示 */}
                                <div className="mt-5 rounded-2xl bg-[#F5F5F5] px-4 py-3">
                                    <div className="flex items-start gap-2">
                                        <ShieldCheck
                                            size={17}
                                            className="mt-0.5 shrink-0"
                                        />

                                        <div>
                                            <p className="text-xs font-semibold">
                                                支付安全提示
                                            </p>

                                            <p className="mt-1 text-[11px] leading-relaxed text-gray-500">
                                                完成支付后，请保留付款成功详情截图，并在下一步填写收货信息及上传付款凭证。
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </>
                        )}

                        {/* ==============================
                            第二步：收货信息及付款凭证
                        ============================== */}

                        {step === "proof" && (
                            <>
                                {/* 标题 */}
                                <div className="flex flex-col items-center text-center">
                                    <div
                                        className="
                                            flex h-16 w-16 items-center
                                            justify-center rounded-full
                                            bg-[#F3F3F3]
                                        "
                                    >
                                        <ClipboardCheck size={30} />
                                    </div>

                                    <p className="mt-4 text-[10px] tracking-[0.25em] text-gray-400">
                                        STEP 02 / 02
                                    </p>

                                    <Dialog.Title className="mt-2 text-2xl font-bold">
                                        提交订单
                                    </Dialog.Title>

                                    <Dialog.Description className="mt-2 text-xs text-gray-500">
                                        请填写收货信息及付款凭证
                                    </Dialog.Description>
                                </div>

                                {/* 订单摘要 */}
                                <div className="mt-5 rounded-[20px] bg-[#F5F5F5] p-4">
                                    <p className="text-[11px] text-gray-400">
                                        商城订单号
                                    </p>

                                    <div className="mt-1 flex items-center justify-between gap-2">
                                        <p className="min-w-0 flex-1 break-all text-sm font-semibold">
                                            {order.orderNo}
                                        </p>

                                        <button
                                            type="button"
                                            onClick={copyOrderNo}
                                            aria-label="复制订单号"
                                            className="shrink-0 rounded-lg bg-white p-2"
                                        >
                                            {copied ? (
                                                <Check
                                                    size={15}
                                                    className="text-green-600"
                                                />
                                            ) : (
                                                <Copy size={15} />
                                            )}
                                        </button>
                                    </div>

                                    <div className="my-3 h-px bg-black/5" />

                                    <div className="flex items-center justify-between">
                                        <span className="text-xs text-gray-500">
                                            订单金额
                                        </span>

                                        <span className="text-2xl font-black tabular-nums">
                                            {amount}
                                        </span>
                                    </div>
                                </div>

                                {/* 收货信息 */}
                                <section className="mt-6">
                                    <div className="mb-4 flex items-center gap-2">
                                        <MapPin size={20} />

                                        <h3 className="text-base font-bold">
                                            收货信息
                                        </h3>

                                        <span className="ml-auto text-[10px] tracking-widest text-gray-400">
                                            SHIPPING
                                        </span>
                                    </div>

                                    
                                        <AddressSelector
                                            disabled={busy}
                                            value={{
                                                receiverName,
                                                receiverPhone,
                                                receiverRegion,
                                                receiverAddress,
                                            }}
                                            onSelect={address => {
                                                setReceiverName(address.receiverName);
                                                setReceiverPhone(address.receiverPhone);
                                                setReceiverRegion(address.receiverRegion);
                                                setReceiverAddress(address.receiverAddress);
                                            }}
                                        />

<div className="space-y-4">
                                        {/* 收货人 */}
                                        <label className="block">
                                            <span className={labelClass}>
                                                <UserRound size={15} />

                                                收货人姓名

                                                <span className="text-red-500">
                                                    *
                                                </span>
                                            </span>

                                            <input
                                                value={receiverName}
                                                onChange={(e) =>
                                                    setReceiverName(
                                                        e.target.value,
                                                    )
                                                }
                                                disabled={busy}
                                                maxLength={50}
                                                autoComplete="shipping name"
                                                placeholder="请输入收货人真实姓名"
                                                className={inputClass}
                                            />
                                        </label>

                                        {/* 手机号 */}
                                        <label className="block">
                                            <span className={labelClass}>
                                                <Phone size={15} />

                                                联系电话

                                                <span className="text-red-500">
                                                    *
                                                </span>
                                            </span>

                                            <input
                                                type="tel"
                                                inputMode="numeric"
                                                autoComplete="shipping tel"
                                                value={receiverPhone}
                                                onChange={(e) =>
                                                    setReceiverPhone(
                                                        e.target.value
                                                            .replace(/\D/g, "")
                                                            .slice(0, 11),
                                                    )
                                                }
                                                disabled={busy}
                                                maxLength={11}
                                                placeholder="请输入11位手机号码"
                                                className={inputClass}
                                            />
                                        </label>

                                        {/* 省市区 */}
                                        <label className="block">
                                            <span className={labelClass}>
                                                <MapPin size={15} />

                                                所在地区

                                                <span className="text-red-500">
                                                    *
                                                </span>
                                            </span>

                                            <input
                                                value={receiverRegion}
                                                onChange={(e) =>
                                                    setReceiverRegion(
                                                        e.target.value,
                                                    )
                                                }
                                                disabled={busy}
                                                maxLength={100}
                                                placeholder="省 / 市 / 区（县）"
                                                className={inputClass}
                                            />
                                        </label>

                                        {/* 详细地址 */}
                                        <label className="block">
                                            <span className={labelClass}>
                                                详细收货地址

                                                <span className="text-red-500">
                                                    *
                                                </span>
                                            </span>

                                            <textarea
                                                value={receiverAddress}
                                                onChange={(e) =>
                                                    setReceiverAddress(
                                                        e.target.value,
                                                    )
                                                }
                                                disabled={busy}
                                                rows={3}
                                                maxLength={200}
                                                autoComplete="shipping street-address"
                                                placeholder="请输入街道、小区、楼栋及门牌号"
                                                className={cn(
                                                    inputClass,
                                                    "resize-none",
                                                )}
                                            />

                                            <p className="mt-1 text-right text-[11px] text-gray-400">
                                                {receiverAddress.length}/200
                                            </p>
                                        </label>

                                        {/* 订单备注 */}
                                        <label className="block">
                                            <span className={labelClass}>
                                                <MessageSquare size={15} />

                                                订单备注

                                                <span className="text-xs font-normal text-gray-400">
                                                    （选填）
                                                </span>
                                            </span>

                                            <textarea
                                                value={remark}
                                                onChange={(e) =>
                                                    setRemark(
                                                        e.target.value,
                                                    )
                                                }
                                                disabled={busy}
                                                rows={2}
                                                maxLength={200}
                                                placeholder="如有其他要求，请在此填写"
                                                className={cn(
                                                    inputClass,
                                                    "resize-none",
                                                )}
                                            />

                                            <p className="mt-1 text-right text-[11px] text-gray-400">
                                                {remark.length}/200
                                            </p>
                                        </label>
                                    </div>
                                </section>

                                {/* 分割线 */}
                                <div className="my-6 border-t border-dashed border-gray-200" />

                                {/* 付款信息 */}
                                <section>
                                    <div className="mb-4 flex items-center gap-2">
                                        <CreditCard size={20} />

                                        <h3 className="text-base font-bold">
                                            付款信息
                                        </h3>

                                        <span className="ml-auto text-[10px] tracking-widest text-gray-400">
                                            PAYMENT
                                        </span>
                                    </div>

                                    {/* 上传付款截图 */}
                                    <div className="mt-5">
                                        <p className={labelClass}>
                                            付款截图

                                            <span className="text-red-500">
                                                *
                                            </span>
                                        </p>

                                        <input
                                            ref={upload}
                                            type="file"
                                            accept="image/jpeg,image/png,image/webp"
                                            className="hidden"
                                            disabled={busy}
                                            onChange={handleUpload}
                                        />

                                        {file && preview ? (
                                            <div
                                                className="
                                                    relative mt-3
                                                    overflow-hidden
                                                    rounded-2xl border
                                                    border-gray-200
                                                    bg-[#FAFAFA] p-3
                                                "
                                            >
                                                <Image
                                                    src={preview}
                                                    alt="付款截图预览"
                                                    width={320}
                                                    height={220}
                                                    unoptimized
                                                    className="
                                                        max-h-[240px]
                                                        w-full rounded-xl
                                                        object-contain
                                                    "
                                                />

                                                <button
                                                    type="button"
                                                    disabled={busy}
                                                    onClick={removeImage}
                                                    aria-label="移除付款截图"
                                                    className="
                                                        absolute right-2
                                                        top-2 rounded-full
                                                        bg-white p-2 shadow
                                                    "
                                                >
                                                    <X size={17} />
                                                </button>

                                                <div className="mt-3 flex items-center gap-2">
                                                    <Check
                                                        size={15}
                                                        className="shrink-0 text-green-600"
                                                    />

                                                    <span className="min-w-0 break-all text-xs text-gray-500">
                                                        {file.name}
                                                    </span>
                                                </div>

                                                <button
                                                    type="button"
                                                    disabled={busy}
                                                    onClick={() =>
                                                        upload.current?.click()
                                                    }
                                                    className="
                                                        mt-3 w-full
                                                        rounded-xl border
                                                        border-gray-200
                                                        bg-white py-2
                                                        text-xs
                                                    "
                                                >
                                                    重新上传
                                                </button>
                                            </div>
                                        ) : (
                                            <button
                                                type="button"
                                                disabled={busy}
                                                onClick={() =>
                                                    upload.current?.click()
                                                }
                                                className="
                                                    mt-3 flex w-full
                                                    flex-col items-center
                                                    justify-center gap-2
                                                    rounded-2xl border
                                                    border-dashed
                                                    border-gray-300
                                                    bg-[#FAFAFA] px-4 py-7
                                                    transition-colors
                                                    hover:border-black
                                                "
                                            >
                                                <div className="rounded-full bg-[#EEEEEE] p-3">
                                                    <ImagePlus size={25} />
                                                </div>

                                                <span className="text-sm font-medium">
                                                    点击上传付款截图
                                                </span>

                                                <span className="text-[11px] text-gray-400">
                                                    JPG / PNG / WEBP
                                                </span>

                                                <span className="text-[11px] text-gray-400">
                                                    最大支持 10MB
                                                </span>
                                            </button>
                                        )}
                                    </div>
                                    {/* 付款凭证示例 */}
                                    <PaymentProofExample method={paymentMethod} />
                                    {/* 截图要求 */}
                                    <div className="mt-4 rounded-2xl bg-[#F5F5F5] p-4">
                                        <p className="text-xs font-semibold">
                                            付款截图要求
                                        </p>

                                        <div className="mt-2 space-y-1 text-[11px] leading-relaxed text-gray-500">
                                            <p>01. 截图须包含实际支付金额。</p>
                                            <p>02. 截图须包含交易流水号。</p>
                                            <p>03. 截图须显示支付成功状态。</p>
                                            <p>04. 请确保截图完整、清晰。</p>
                                        </div>
                                    </div>
                                </section>

                                {/* 收货信息提示 */}
                                <div className="mt-5 flex items-start gap-2 rounded-2xl bg-[#F5F5F5] p-4">
                                    <ShieldCheck
                                        size={18}
                                        className="shrink-0"
                                    />

                                    <p className="text-[11px] leading-relaxed text-gray-500">
                                        请仔细核对收货人、联系电话及收货地址。提交后订单将进入人工核验阶段，如需修改收货信息，请联系客服。
                                    </p>
                                </div>
                            </>
                        )}
                    </div>

                    {/* ==============================
                        底部固定操作区域
                    ============================== */}

                    <footer
                        className="
                            shrink-0 space-y-2 border-t
                            border-black/5 bg-white px-5
                            pb-[max(16px,env(safe-area-inset-bottom))]
                            pt-4 sm:px-7
                        "
                    >
                        {/* 错误提示固定在按钮上方 */}
                        {error && (
                            <div
                                role="alert"
                                className="
                                    mb-3 rounded-xl border
                                    border-red-100 bg-red-50
                                    px-3 py-3 text-xs
                                    leading-relaxed text-red-600
                                "
                            >
                                {error}
                            </div>
                        )}

                        {/* 主操作按钮 */}
                        <button
                            type="button"
                            disabled={
                                busy ||
                                (step === "proof" && !canSubmit)
                            }
                            onClick={
                                step === "checkout"
                                    ? proceed
                                    : submit
                            }
                            className={primaryButton}
                        >
                            {busy ? (
                                <>
                                    <LoaderCircle
                                        size={18}
                                        className="animate-spin"
                                    />

                                    {step === "checkout"
                                        ? "正在核对订单…"
                                        : "正在提交订单…"}
                                </>
                            ) : step === "checkout" ? (
                                <>
                                    {paymentPaused
                                        ? "已付款？提交付款凭证"
                                        : "我已支付，下一步"}

                                    <ArrowRight size={17} />
                                </>
                            ) : (
                                <>
                                    确认提交订单

                                    <ArrowRight size={17} />
                                </>
                            )}
                        </button>

                        {/* 返回上一步 */}
                        {step === "proof" && (
                            <button
                                type="button"
                                disabled={busy}
                                onClick={() => {
                                    setError("");
                                    setStep("checkout");
                                }}
                                className="
                                    flex w-full items-center
                                    justify-center gap-1 py-2
                                    text-xs text-gray-500
                                    hover:text-black
                                    disabled:opacity-50
                                "
                            >
                                <ArrowLeft size={14} />

                                返回支付页面
                            </button>
                        )}

                        <p
                            className="
                                flex items-center justify-center
                                gap-1 pt-1 text-[10px]
                                text-gray-400
                            "
                        >
                            <ShieldCheck size={13} />

                            SECURE PAYMENT · NEOPUFFONE
                        </p>
                    </footer>

                    {/* 动画样式 */}
                    <style jsx global>{`
                        @keyframes neopuff-float {
                            0%,
                            100% {
                                transform: translateY(0);
                            }

                            50% {
                                transform: translateY(-8px);
                            }
                        }

                        @keyframes neopuff-sparkle {
                            0%,
                            100% {
                                opacity: 0.35;
                                transform: scale(0.8);
                            }

                            50% {
                                opacity: 1;
                                transform: scale(1.15);
                            }
                        }

                        @keyframes neopuff-scan {
                            0% {
                                top: 0;
                                opacity: 0;
                            }

                            10% {
                                opacity: 1;
                            }

                            90% {
                                opacity: 1;
                            }

                            100% {
                                top: calc(100% - 2px);
                                opacity: 0;
                            }
                        }

                        .neopuff-float {
                            animation: neopuff-float 3s ease-in-out
                                infinite;
                        }

                        .neopuff-sparkle {
                            animation: neopuff-sparkle 2.2s ease-in-out
                                infinite;
                        }

                        .neopuff-scan {
                            animation: neopuff-scan 3s linear infinite;
                        }

                        @media (prefers-reduced-motion: reduce) {
                            .neopuff-float,
                            .neopuff-sparkle,
                            .neopuff-scan {
                                animation: none;
                            }
                        }
                    `}</style>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
}
