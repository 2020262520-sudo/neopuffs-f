"use client";

import Image from "@/components/common/SiteImage";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

import type {
    PaymentMethod,
    PaymentChannelStatus,
} from "@/api/payment";

export const PAYMENT_METHODS = [
    {
        method: "WECHAT" as const,
        name: "微信支付",
        logo: "/images/payment/wechat-pay.svg",
        selectedClass: "border-[#07C160] bg-[#F0FBF4]",
        checkClass: "bg-[#07C160]",
    },
    {
        method: "ALIPAY" as const,
        name: "支付宝",
        logo: "/images/payment/alipay.svg",
        selectedClass: "border-[#1677FF] bg-[#F0F7FF]",
        checkClass: "bg-[#1677FF]",
    },
];

interface Props {
    value: PaymentMethod;
    channels: PaymentChannelStatus[];
    disabled?: boolean;
    onChange: (method: PaymentMethod) => void;
}

export default function PaymentMethodSelector({
    value,
    channels,
    disabled,
    onChange,
}: Props) {
    return (
        <section className="mt-5">
            <p className="mb-3 text-sm font-semibold text-[#0B101A]">
                选择支付方式
            </p>

            <div className="grid grid-cols-2 gap-3">
                {PAYMENT_METHODS.map((item) => {
                    const selected = value === item.method;

                    const available = channels.some(
                        (channel) =>
                            channel.paymentMethod === item.method &&
                            channel.enabled,
                    );

                    return (
                        <button
                            key={item.method}
                            type="button"
                            aria-pressed={selected}
                            disabled={disabled || !available}
                            onClick={() => onChange(item.method)}
                            className={cn(
                                "relative flex min-w-0 items-center gap-2",
                                "rounded-2xl border-2 p-3 text-left",
                                "transition-all disabled:opacity-50",
                                "disabled:cursor-not-allowed",
                                selected && available
                                    ? item.selectedClass
                                    : "border-gray-100 bg-white",
                            )}
                        >
                            <Image
                                src={item.logo}
                                alt={item.name}
                                width={30}
                                height={30}
                                unoptimized
                                className="shrink-0"
                            />

                            <div className="min-w-0 flex-1">
                                <p className="text-xs font-semibold">
                                    {item.name}
                                </p>

                                <p className="mt-1 text-[10px] text-gray-400">
                                    {!available
                                        ? "暂不可用"
                                        : selected
                                            ? "已选择"
                                            : "扫码支付"}
                                </p>
                            </div>

                            {selected && available && (
                                <span
                                    className={cn(
                                        "absolute -right-1 -top-1",
                                        "rounded-full p-1 text-white",
                                        item.checkClass,
                                    )}
                                >
                                    <Check size={11} />
                                </span>
                            )}
                        </button>
                    );
                })}
            </div>
        </section>
    );
}
