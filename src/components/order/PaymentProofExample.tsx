"use client";

import Image from "next/image";
import type { PaymentMethod } from "@/api/payment";

interface Props {
    method?: PaymentMethod;
}

export default function PaymentProofExample({
    method = "WECHAT",
}: Props) {
    const isWechat = method === "WECHAT";

    return (
        <div className="mt-4 rounded-2xl border border-gray-200 bg-[#FAFAFA] p-4">

            <div className="flex items-center gap-2">
                <Image
                    src={
                        isWechat
                            ? "/images/payment/wechat-pay.svg"
                            : "/images/payment/alipay.svg"
                    }
                    alt={isWechat ? "微信支付 长按识别" : "支付宝"}
                    width={24}
                    height={24}
                    unoptimized
                />

                <p className="text-sm font-semibold text-[#0B101A]">
                    {isWechat ? "微信" : "支付宝"}付款凭证指引
                </p>
            </div>

            <div className="mt-3 space-y-2 text-xs leading-relaxed text-gray-600">
                <p>
                    01. {isWechat
                        ? "打开微信，进入微信支付。"
                        : "打开支付宝，点击我的 → 账单。"}
                </p>

                <p>02. 找到本次付款对应的交易记录。</p>

                <p>03. 点击进入交易详情页面。</p>

                <p>04. 截取完整交易详情并上传。</p>
            </div>

            {isWechat && (
                <div className="mt-4">
                    <Image
                        src="/images/proof-example.png"
                        alt="微信支付付款凭证截图指引"
                        width={1200}
                        height={800}
                        unoptimized
                        className="h-auto w-full rounded-xl object-contain"
                    />
                </div>
            )}

            <p className="mt-3 text-center text-[11px] text-gray-400">
                请上传实际交易详情截图，勿上传示例图片。
            </p>
        </div>
    );
}
