"use client";

import * as motion from "framer-motion/client";
import { useSiteConfig } from "./SiteConfigProvider";
import type { ReactNode } from "react";

export default function SiteHeroBackground({
    children,
    className,
}: {
    children: ReactNode;
    className?: string;
}) {
    const { assets } = useSiteConfig();

    const desktop =
        assets.heroDesktop ||
        assets.hero ||
        "/images/icon.png";

    const mobile =
        assets.heroMobile ||
        assets.hero ||
        "/images/icon.png";

    return (
        <motion.section
            initial={{ y: "100px", opacity: 0, rotate: 10 }}
            whileInView={{ y: "0", opacity: 1, rotate: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 2.3, duration: 0.8 }}
            className={className}
            style={{
                backgroundImage: `url("${mobile}")`,
            }}
        >
            <style jsx>{`
                @media (min-width: 768px) {
                    :global(.site-hero-background) {
                        background-image: url("${desktop}") !important;
                    }
                }
            `}</style>

            {children}
        </motion.section>
    );
}
