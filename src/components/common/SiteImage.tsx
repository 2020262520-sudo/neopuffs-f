"use client";

import Image, { type ImageProps } from "next/image";
import { useSiteConfig } from "./SiteConfigProvider";

const keys: Record<string, string> = {
    "/images/icon.png": "hero",
    "/images/header-homepage.png": "heroDesktop",
    "/images/header-res-homepage.png": "heroMobile",
    "/images/NeopuffoneLoading.gif": "loading",
    "/images/proof-example.png": "wechatProof",
    "/images/alipay-proof-example.png": "alipayProof",
    "/images/payment/wechat-pay.svg": "wechatLogo",
    "/images/payment/alipay.svg": "alipayLogo",
    "/icons/relx.svg": "brand_relx",
    "/icons/yooz.svg": "brand_yooz",
    "/icons/icemax.svg": "brand_icemax",
    "/icons/gowif.svg": "brand_gowif",
    "https://vpa.s3.cn-north-1.jdcloud-oss.com/banner/me.png":
        "customerService",
};

export default function SiteImage({
    src,
    ...props
}: ImageProps) {
    const { assets } = useSiteConfig();

    let key: string | undefined;

    if (typeof src === "string") {
        key = keys[src];

        if (!key) {
            const match = src.match(
                /^\/images\/(pic\d+|icon2|icon3|1231|shandi1|dress-style-\d+)\.png$/
            );

            if (match) key = `image_${match[1]}`;
        }
    }

    const custom = key ? assets[key] : undefined;

    return (
        <Image
            {...props}
            src={custom || src}
            unoptimized={custom ? true : props.unoptimized}
        />
    );
}
