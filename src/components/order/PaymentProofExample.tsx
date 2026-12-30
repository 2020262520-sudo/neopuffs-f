"use client";

import Image from "next/image";

export default function PaymentProofExample() {
    return (
        <div className="mt-4 rounded-2xl border border-gray-200 bg-[#FAFAFA] p-4">
            <p className="text-sm font-semibold text-[#0B101A]">
                付款凭证示例
            </p>

            <p className="mt-1 text-xs leading-relaxed text-gray-500">
                请参照下方示例，上传您的实际付款成功截图。
            </p>

            <div className="mt-4 flex justify-center">
                <Image
                    src="/images/proof-example.png"
                    alt="付款凭证示例"
                    width={320}
                    height={640}
                    unoptimized
                    className="h-auto max-h-[420px] w-auto max-w-full rounded-xl object-contain"
                />
            </div>

            <p className="mt-3 text-center text-[11px] text-gray-400">
                仅供参考，请勿上传示例图片
            </p>
        </div>
    );
}