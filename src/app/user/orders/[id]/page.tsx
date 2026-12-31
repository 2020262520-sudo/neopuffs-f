"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
    ArrowLeft,
    Package,
    MapPin,
} from "lucide-react";

import { getOrderDetailApi } from "@/api/order";
import type { Order } from "@/types/order";

import OrderLogistics from "@/components/order/OrderLogistics";

const statusNames: Record<Order["status"], string> = {
    UNPAID: "待付款",
    TOBEVERIFIED: "待核验",
    PENDING: "待发货",
    SHIPPING: "已发货",
    COMPLETED: "已完成",
    CANCELLED: "已取消",
};

function money(value: string | number) {
    return Number(value).toFixed(2);
}

export default function OrderDetailPage({
    params,
}: {
    params: { id: string };
}) {
    const [order, setOrder] =
        useState<Order | null>(null);

    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;

        setOrder(null);
        setError("");

        getOrderDetailApi(params.id)
            .then(result => {
                if (active) setOrder(result);
            })
            .catch(e => {
                if (active) {
                    setError(
                        e instanceof Error
                            ? e.message
                            : "订单加载失败",
                    );
                }
            });

        return () => {
            active = false;
        };
    }, [params.id]);

    return (
        <main className="min-h-screen bg-[#F3F2F2] text-[#0B101A]">
            <div className="mx-auto max-w-3xl px-4 pb-28 pt-8 sm:px-8 sm:pt-14">

                <Link
                    href="/user/orders"
                    className="inline-flex items-center gap-2 text-sm text-gray-500"
                >
                    <ArrowLeft size={17} />
                    返回我的订单
                </Link>

                <header className="mb-8 mt-8">
                    <p className="text-xs tracking-[4px] text-gray-400">
                        ORDER DETAILS
                    </p>

                    <h1 className="mt-2 text-4xl font-black tracking-tight">
                        订单详情<span className="text-gray-400">.</span>
                    </h1>
                </header>

                {!order ? (
                    <div className="rounded-3xl bg-white p-10 text-center text-sm text-gray-500">
                        {error || "正在加载订单..."}
                    </div>
                ) : (
                    <div className="space-y-5">

                        {/* 订单状态 */}
                        <section className="rounded-[28px] bg-[#0B101A] p-6 text-white sm:p-8">
                            <p className="text-[10px] tracking-[3px] text-white/40">
                                ORDER STATUS
                            </p>

                            <h2 className="mt-3 text-3xl font-black">
                                {statusNames[order.status]}
                            </h2>

                            <p className="mt-4 break-all text-xs text-white/60">
                                订单编号：{order.orderNo}
                            </p>

                            <p className="mt-2 text-xs text-white/40">
                                {new Date(
                                    order.createdAt,
                                ).toLocaleString("zh-CN", {
                                    timeZone: "Asia/Shanghai",
                                })}
                            </p>
                        </section>

                        {/* 最新物流 */}
                        {order.trackingNo && (
                            <OrderLogistics
                                key={`${order.id}-${order.trackingNo}`}
                                orderId={order.id}
                                trackingNo={order.trackingNo}
                                shippingCompany={order.shippingCompany}
                            />
                        )}

                        {/* 收货信息 */}
                        {order.receiverAddress && (
                            <section className="rounded-[24px] border border-[#E8E8E8] bg-white p-5 sm:p-7">
                                <div className="flex items-center gap-2">
                                    <MapPin size={20} />
                                    <h2 className="text-lg font-bold">
                                        收货信息
                                    </h2>
                                </div>

                                <p className="mt-4 text-sm font-semibold">
                                    {order.receiverName}
                                    <span className="ml-3 font-normal text-gray-500">
                                        {order.receiverPhone?.replace(
                                            /(\d{3})\d{4}(\d{4})$/,
                                            "$1****$2",
                                        )}
                                    </span>
                                </p>

                                <p className="mt-2 text-sm leading-6 text-gray-500">
                                    {order.receiverAddress}
                                </p>
                            </section>
                        )}

                        {/* 商品清单 */}
                        <section className="rounded-[24px] border border-[#E8E8E8] bg-white p-5 sm:p-7">
                            <div className="flex items-center gap-2">
                                <Package size={20} />

                                <h2 className="text-lg font-bold">
                                    商品清单
                                </h2>
                            </div>

                            <div className="mt-3 divide-y divide-gray-100">
                                {order.items.map(item => (
                                    <div
                                        key={item.id}
                                        className="flex items-start gap-4 py-5"
                                    >
                                        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-[#F3F2F2]">
                                            <Package
                                                size={24}
                                                className="text-gray-400"
                                            />
                                        </div>

                                        <div className="min-w-0 flex-1">
                                            <p className="break-words text-sm font-semibold">
                                                {item.productName}
                                            </p>

                                            <span className="mt-2 inline-block rounded-md bg-gray-100 px-2 py-1 text-xs text-gray-600">
                                                口味：{item.flavor || "未记录"}
                                            </span>

                                            <p className="mt-2 text-xs text-gray-400">
                                                数量 × {item.quantity}
                                            </p>
                                        </div>

                                        <p className="shrink-0 text-sm font-bold">
                                            ¥{money(item.subtotal)}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </section>

                        {/* 订单金额 */}
                        <section className="rounded-[24px] border border-[#E8E8E8] bg-white p-5 sm:p-7">
                            <h2 className="text-lg font-bold">
                                费用明细
                            </h2>

                            <div className="mt-5 space-y-4 text-sm">
                                <div className="flex justify-between text-gray-500">
                                    <span>商品金额</span>
                                    <span>¥{money(order.totalAmount)}</span>
                                </div>

                                <div className="flex justify-between text-gray-500">
                                    <span>优惠金额</span>
                                    <span>-¥{money(order.discountAmount)}</span>
                                </div>

                                <div className="flex justify-between text-gray-500">
                                    <span>运费</span>
                                    <span>¥{money(order.shippingFee)}</span>
                                </div>

                                <div className="flex items-center justify-between border-t border-gray-100 pt-5">
                                    <span className="font-semibold">
                                        应付金额
                                    </span>

                                    <span className="text-2xl font-black">
                                        ¥{money(order.payableAmount)}
                                    </span>
                                </div>
                            </div>
                        </section>

                        {order.remark && (
                            <section className="rounded-[24px] bg-white p-5">
                                <h2 className="text-sm font-bold">
                                    订单备注
                                </h2>

                                <p className="mt-3 break-words text-sm text-gray-500">
                                    {order.remark}
                                </p>
                            </section>
                        )}

                        <p className="py-5 text-center text-[10px] tracking-[3px] text-gray-400">
                            NEOPUFFONE / ORDER SERVICE
                        </p>
                    </div>
                )}
            </div>
        </main>
    );
}
