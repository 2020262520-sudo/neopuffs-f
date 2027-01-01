"use client";

import Image from "next/image";
import { useSiteConfig } from "./SiteConfigProvider";

export default function SiteLogo({
    footer = false,
}: {
    footer?: boolean;
}) {
    const { assets, siteName } = useSiteConfig();

    const src = footer
        ? assets.footerLogo || assets.logo
        : assets.logo;

    if (!src) {
        return <span>{siteName}</span>;
    }

    return (
        <Image
            src={src}
            alt={siteName}
            width={600}
            height={160}
            unoptimized
            className="h-9 w-auto max-w-[180px] object-contain"
        />
    );
}
