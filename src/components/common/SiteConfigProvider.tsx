"use client";

import {
    createContext,
    useContext,
    useEffect,
    useState,
    type ReactNode,
} from "react";

interface SiteConfig {
    siteName: string;
    noticeEnabled: boolean;
    noticeText: string;
    assets: Record<string, string>;
}

const defaults: SiteConfig = {
    siteName: "NeoPuffOne",
    noticeEnabled: true,
    noticeText: "当前国家限制 无法使用完整服务 请直接购买.",
    assets: {},
};

const Context = createContext<SiteConfig>(defaults);

export function useSiteConfig() {
    return useContext(Context);
}

export default function SiteConfigProvider({
    children,
}: {
    children: ReactNode;
}) {
    const [config, setConfig] = useState(defaults);

    useEffect(() => {
        let active = true;
        let running = false;

        async function load() {
            if (running) return;
            running = true;

            try {
                const response = await fetch("/api/site-config", {
                    cache: "no-store",
                    signal: AbortSignal.timeout(10000),
                });

                if (!response.ok) return;

                const data = await response.json();

                if (active && data && typeof data === "object") {
                    setConfig({
                        ...defaults,
                        ...data,
                        assets: data.assets || {},
                    });
                }
            } catch {
                // 保留上一次成功读取的配置
            } finally {
                running = false;
            }
        }

        void load();

        const timer = window.setInterval(load, 60000);

        window.addEventListener("focus", load);

        return () => {
            active = false;
            window.clearInterval(timer);
            window.removeEventListener("focus", load);
        };
    }, []);

    useEffect(() => {
        document.title = config.siteName;

        const favicon = config.assets.favicon;

        if (!favicon) return;

        const link = document.createElement("link");
        link.rel = "icon";
        link.href = favicon;
        document.head.appendChild(link);

        return () => link.remove();
    }, [config.siteName, config.assets.favicon]);

    return (
        <Context.Provider value={config}>
            {children}
        </Context.Provider>
    );
}
