"use client";

import {
    useCallback,
    useEffect,
    useRef,
    useState,
} from "react";

import {
    Truck,
    Copy,
    Check,
    RefreshCw,
    MapPin,
} from "lucide-react";

import {
    getOrderLogisticsApi,
    type OrderLogisticsResponse,
} from "@/api/order";

interface Props {
    orderId: string;
    trackingNo: string;
    shippingCompany?: string | null;
}

export default function OrderLogistics({
    orderId,
    trackingNo,
    shippingCompany,
}: Props) {
    const [data, setData] =
        useState<OrderLogisticsResponse | null>(null);

    const [loading, setLoading] = useState(true);
    const [copied, setCopied] = useState(false);
    const [failed, setFailed] = useState(false);

    const requestRef =
        useRef<AbortController | null>(null);

    const load = useCallback(async () => {
        requestRef.current?.abort();

        const controller = new AbortController();

        requestRef.current = controller;

        setLoading(true);
        setFailed(false);

        try {
            const result =
                await getOrderLogisticsApi(
                    orderId,
                    controller.signal,
                );

            if (!controller.signal.aborted) {
                setData(result);
            }
        } catch {
            if (!controller.signal.aborted) {
                setFailed(true);
            }
        } finally {
            if (!controller.signal.aborted) {
                setLoading(false);
            }
        }
    }, [orderId, trackingNo]);

    useEffect(() => {
        setData(null);
        void load();

        return () => {
            requestRef.current?.abort();
        };
    }, [load]);

    useEffect(() => {
        if (!copied) return;

        const timer = window.setTimeout(
            () => setCopied(false),
            2000,
        );

        return () => window.clearTimeout(timer);
    }, [copied]);

    const copyTracking = async () => {
        try {
            await navigator.clipboard.writeText(
                trackingNo,
            );

            setCopied(true);
        } catch {
            setCopied(false);
        }
    };

    return (
        <section className="rounded-[24px] border border-[#E8E8E8] bg-white p-5 sm:p-7">

            <div className="flex items-center justify-between">
                <div>
                    <p className="text-[10px] tracking-[3px] text-gray-400">
                        LOGISTICS TRACKING
                    </p>

                    <h2 className="mt-2 text-xl font-black">
                        物流信息
                    </h2>
                </div>

                <button
                    type="button"
                    onClick={load}
                    disabled={loading}
                    aria-label="刷新物流信息"
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F3F2F2] disabled:opacity-50"
                >
                    <RefreshCw
                        size={17}
                        className={
                            loading
                                ? "animate-spin"
                                : ""
                        }
                    />
                </button>
            </div>

            <div className="mt-6 flex items-center gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#F3F2F2]">
                    <Truck size={24} strokeWidth={1.6} />
                </div>

                <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold">
                        {shippingCompany || "快递运输"}
                    </p>

                    <p className="mt-1 break-all text-xs text-gray-500">
                        {trackingNo}
                    </p>
                </div>

                <button
                    type="button"
                    onClick={copyTracking}
                    className="flex shrink-0 items-center gap-1 rounded-full border border-gray-200 px-3 py-2 text-xs"
                >
                    {copied
                        ? <Check size={13} />
                        : <Copy size={13} />}

                    {copied ? "已复制" : "复制"}
                </button>
            </div>

            <div className="my-5 border-t border-gray-100" />

            {data?.latest ? (
                <div className="rounded-2xl bg-[#F5F8F5] p-4">
                    <div className="flex items-center gap-2 text-emerald-700">
                        <MapPin size={15} />

                        <span className="text-xs font-semibold">
                            最新物流动态
                        </span>
                    </div>

                    <p className="mt-3 break-words text-sm font-medium leading-7 text-[#0B101A]">
                        {data.latest.description}
                    </p>

                    <p className="mt-3 text-[11px] text-gray-400">
                        {data.latest.time}
                    </p>

                    {(data.stale || failed) && (
                        <p className="mt-2 text-xs text-amber-600">
                            暂时无法获取新动态，已保留上次查询结果。
                        </p>
                    )}
                </div>
            ) : (
                <div className="rounded-2xl bg-[#F3F2F2] p-5 text-center">
                    <p className="text-sm text-gray-500">
                        {loading
                            ? "正在查询最新物流动态..."
                            : failed ||
                              data?.status === "unavailable"
                                ? "物流查询暂时不可用，请稍后刷新"
                                : "暂无可展示的物流轨迹，请稍后查询"}
                    </p>
                </div>
            )}

            <p className="mt-4 text-center text-[10px] tracking-wide text-gray-400">
                NEOPUFFONE · 物流信息由第三方服务提供
            </p>
        </section>
    );
}
