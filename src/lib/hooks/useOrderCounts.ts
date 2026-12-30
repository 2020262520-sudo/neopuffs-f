"use client";

import { useEffect, useSyncExternalStore } from "react";
import { getOrderCountApi } from "@/api/order";
import { getAccessToken } from "@/lib/auth";
import type { OrderCount } from "@/types/order";

const REFRESH_INTERVAL = 30 * 1000;

let orderCounts: OrderCount | null = null;

let ownerToken: ReturnType<typeof getAccessToken> | undefined;

let requesting = false;
let queued = false;

const listeners = new Set<() => void>();

let stopListening: (() => void) | null = null;

const updateCounts = (value: OrderCount | null) => {
    orderCounts = value;

    listeners.forEach((listener) => listener());
};

export const refreshOrderCounts = async () => {
    if (typeof window === "undefined") return;

    const token = getAccessToken();

    // 登录用户发生变化，清除旧用户数据
    if (ownerToken !== token) {
        ownerToken = token;
        updateCounts(null);
    }

    if (!token) return;

    if (document.visibilityState === "hidden") return;

    // 避免重复请求，同时保留刷新通知
    if (requesting) {
        queued = true;
        return;
    }

    requesting = true;

    try {
        const result = await getOrderCountApi();

        if (ownerToken === token && getAccessToken() === token) {
            updateCounts(result);
        }
    } catch (error) {
        if (getAccessToken() !== token) {
            ownerToken = getAccessToken();
            updateCounts(null);
        }

        console.warn("获取订单数量失败", error);
    } finally {
        requesting = false;

        if (queued) {
            queued = false;
            void refreshOrderCounts();
        }
    }
};

const startListening = () => {
    const refresh = () => {
        void refreshOrderCounts();
    };

    const timer = window.setInterval(refresh, REFRESH_INTERVAL);

    window.addEventListener("focus", refresh);
    window.addEventListener("storage", refresh);
    window.addEventListener("order-count-updated", refresh);

    document.addEventListener("visibilitychange", refresh);

    return () => {
        window.clearInterval(timer);

        window.removeEventListener("focus", refresh);
        window.removeEventListener("storage", refresh);

        window.removeEventListener("order-count-updated", refresh);

        document.removeEventListener("visibilitychange", refresh);
    };
};

const subscribe = (listener: () => void) => {
    listeners.add(listener);

    if (!stopListening) {
        stopListening = startListening();
    }

    return () => {
        listeners.delete(listener);

        if (listeners.size === 0) {
            stopListening?.();
            stopListening = null;
            ownerToken = undefined;
            orderCounts = null;
        }
    };
};

const getSnapshot = () => {
    if (typeof window === "undefined") return null;

    return ownerToken === getAccessToken() ? orderCounts : null;
};

const getServerSnapshot = () => null;

export const useOrderCounts = (enabled = true) => {
    const counts = useSyncExternalStore(
        subscribe,
        getSnapshot,
        getServerSnapshot,
    );

    useEffect(() => {
        if (enabled) {
            void refreshOrderCounts();
        }
    }, [enabled]);

    return enabled ? counts : null;
};
