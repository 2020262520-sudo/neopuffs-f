"use client";

import Image from "@/components/common/SiteImage";
import { useRef } from "react";
import type { PaymentMethod } from "@/api/payment";

export default function PaymentProofExample({
    method = "WECHAT",
}: {
    method?: PaymentMethod;
}) {
    const dialog = useRef<HTMLDialogElement>(null);
    const isWechat = method === "WECHAT";

    const name = isWechat ? "微信支付" : "支付宝";

    const image = isWechat
        ? "/images/proof-example.png"
        : "/images/alipay-proof-example.png";

    const steps = isWechat
        ? [
            "打开微信，进入微信支付。",
            "找到本次付款对应的交易记录。",
            "点击进入交易详情页面。",
            "截取完整交易详情并上传。",
        ]
        : [
            "打开支付宝，找到本次支付消息。",
            "点击对应支付订单的「查看详情」。",
            "进入账单详情，点击页面中间的「更多」。",
            "展开订单号，截取完整页面并上传。",
        ];

    return (
        <div className="mt-4 rounded-2xl border border-gray-200 bg-gray-50 p-4">
            <div className="flex items-center gap-2">
                <Image
                    src={isWechat
                        ? "/images/payment/wechat-pay.svg"
                        : "/images/payment/alipay.svg"}
                    alt={name}
                    width={24}
                    height={24}
                    unoptimized
                />

                <p className="text-sm font-semibold">
                    {name}付款凭证指引
                </p>
            </div>

            <div className="mt-3 space-y-2 text-xs leading-relaxed text-gray-600">
                {steps.map((step, i) => (
                    <p key={step}>
                        {String(i + 1).padStart(2, "0")}. {step}
                    </p>
                ))}
            </div>

            <button
                type="button"
                className="mt-4 block w-full"
                onClick={() => dialog.current?.showModal()}
            >
                <Image
                    src={image}
                    alt={`${name}截图指引`}
                    width={1200}
                    height={1300}
                    unoptimized
                    className="h-auto w-full rounded-xl object-contain"
                />

                <span className="mt-2 block text-xs text-gray-500">
                    点击图片放大查看
                </span>
            </button>

            <p className="mt-3 text-center text-xs text-gray-500">
                请上传实际交易详情截图，勿上传示例图片。
            </p>

            <dialog
                ref={dialog}
                className="fixed inset-0 m-auto max-h-[95dvh] w-[95vw] max-w-3xl overflow-auto rounded-2xl bg-white p-3 backdrop:bg-black/80"
            >
                <button
                    type="button"
                    className="mb-3 w-full rounded-xl bg-black py-3 text-sm text-white"
                    onClick={() => dialog.current?.close()}
                >
                    关闭预览
                </button>

                <Image
                    src={image}
                    alt={`${name}截图指引`}
                    width={1200}
                    height={1300}
                    unoptimized
                    className="h-auto w-full"
                />
            </dialog>
        </div>
    );
}
