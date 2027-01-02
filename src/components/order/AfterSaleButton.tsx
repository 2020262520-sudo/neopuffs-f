"use client";

import EvidenceUploader from "./EvidenceUploader";
import { useState, useRef } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Headphones, X } from "lucide-react";

import {
    getAfterSaleApi,
    createAfterSaleApi,
    type AfterSaleInfo,
} from "@/api/after-sale";

import type { Order } from "@/types/order";

const statusNames = {
    PENDING: "待处理",
    PROCESSING: "处理中",
    RESOLVED: "已解决",
    REJECTED: "已拒绝",
};

export default function AfterSaleButton({
    order,
}: {
    order: Order;
}) {
    const [open, setOpen] = useState(false);
    const [info, setInfo] = useState<AfterSaleInfo | null>(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [reason, setReason] = useState("");
    const [description, setDescription] = useState("");
    const [notice, setNotice] = useState("");
    const [files, setFiles] = useState<File[]>([]);
    const [progress, setProgress] = useState(0);
    const lock = useRef(false);

    const eligible =
        order.status === "PENDING" ||
        order.status === "SHIPPING" ||
        (
            order.status === "COMPLETED" &&
            Boolean(order.completedAt) &&
            Date.now() <
                new Date(order.completedAt || "").getTime()
                + 72 * 3600000
        );

    const reasons = order.status === "PENDING"
        ? [
            "申请退款",
            "修改收货地址",
            "修改订单商品",
            "催促发货",
            "其他问题",
        ]
        : [
            "申请退款",
            "商品质量问题",
            "商品发错",
            "商品缺失",
            "物流异常",
            "其他问题",
        ];

    async function show() {
        if (lock.current) return;

        setOpen(true);
        setError("");
        setNotice("");
        setBusy(true);
        lock.current = true;

        try {
            setInfo(await getAfterSaleApi(order.id));
        } catch (e) {
            setError(
                e instanceof Error ? e.message : "售后信息加载失败"
            );
        } finally {
            setBusy(false);
            lock.current = false;
        }
    }

    async function submit() {
        if (lock.current || !reason || !description.trim() || !files.length) return;

        lock.current = true;
        setBusy(true);
        setError("");

        try {
            const created = await createAfterSaleApi(
                order.id,
                reason,
                description.trim(),
                files,
                setProgress,
            );

            setInfo(previous => ({
                eligible: false,
                pending: true,
                expiresAt: previous?.expiresAt || null,
                items: [
                    created,
                    ...(previous?.items || []),
                ],
            }));

            setDescription("");
            setFiles([]);
            setProgress(0);
            setNotice("售后申请已提交，请等待管理员处理");

            setOpen(false);

            window.dispatchEvent(
                new Event("order-count-updated")
            );

            window.dispatchEvent(
                new Event("after-sale-created")
            );

        } catch (e) {
            setError(
                e instanceof Error ? e.message : "售后提交失败"
            );
        } finally {
            lock.current = false;
            setBusy(false);
        }
    }

    if (
        !["PENDING", "SHIPPING", "COMPLETED"].includes(order.status)
    ) return null;

    return (
        <>
            <button
                type="button"
                onClick={() => void show()}
                className="inline-flex items-center gap-1 rounded-full border border-gray-300 px-4 py-2.5 text-xs font-medium hover:border-black"
            >
                <Headphones size={14} />
                {order.afterSalePending || info?.pending
                    ? "售后进度"
                    : !eligible
                        ? "售后记录"
                        : "申请售后"}
            </button>

            <Dialog.Root
                open={open}
                onOpenChange={value => {
                    if (!busy) setOpen(value);
                }}
            >
                <Dialog.Portal>
                    <Dialog.Overlay className="fixed inset-0 z-[300] bg-black/60 backdrop-blur-sm" />

                    <Dialog.Content className="fixed left-1/2 top-1/2 z-[301] max-h-[85dvh] w-[calc(100%-32px)] max-w-md -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-[28px] bg-white p-6 shadow-2xl outline-none">
                        <button
                            type="button"
                            disabled={busy}
                            onClick={() => setOpen(false)}
                            aria-label="关闭"
                            className="absolute right-4 top-4 rounded-full bg-gray-100 p-2"
                        >
                            <X size={16} />
                        </button>

                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gray-100">
                            <Headphones size={24} />
                        </div>

                        <Dialog.Title className="mt-4 text-xl font-bold">
                            订单售后服务
                        </Dialog.Title>

                        <Dialog.Description className="mt-2 break-all text-xs text-gray-500">
                            订单编号：{order.orderNo}
                        </Dialog.Description>

                        {busy && !info && (
                            <p className="mt-5 text-sm text-gray-500">
                                正在加载售后信息...
                            </p>
                        )}

                        {notice && (
                            <p className="mt-4 rounded-xl bg-green-50 p-3 text-sm text-green-700">
                                {notice}
                            </p>
                        )}

                        {info?.eligible && (
                            <div className="mt-5 space-y-4">
                                <p className="text-sm font-semibold">
                                    请选择售后原因
                                </p>

                                <div className="grid grid-cols-2 gap-2">
                                    {reasons.map(item => (
                                        <button
                                            key={item}
                                            type="button"
                                            disabled={busy}
                                            onClick={() => setReason(item)}
                                            className={
                                                "rounded-xl border p-3 text-xs " +
                                                (reason === item
                                                    ? "border-black bg-black text-white"
                                                    : "border-gray-200")
                                            }
                                        >
                                            {item}
                                        </button>
                                    ))}
                                </div>

                                <textarea
                                    value={description}
                                    disabled={busy}
                                    onChange={e =>
                                        setDescription(e.target.value)
                                    }
                                    maxLength={500}
                                    rows={4}
                                    placeholder="请详细描述您的问题..."
                                    className="w-full rounded-xl border border-gray-200 bg-gray-50 p-3 text-sm outline-none focus:border-black"
                                />

                                <p className="text-right text-xs text-gray-400">
                                    {description.length}/500
                                </p>

                                <EvidenceUploader
                                    files={files}
                                    onChange={setFiles}
                                    disabled={busy}
                                />

                                {busy && (
                                    <div className="space-y-2">
                                        <div className="flex justify-between text-xs text-gray-500">
                                            <span>
                                                {progress === 100
                                                    ? "正在处理凭证..."
                                                    : "正在上传凭证..."}
                                            </span>
                                            <span>{progress}%</span>
                                        </div>

                                        <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                                            <div
                                                className="h-full rounded-full bg-black transition-all"
                                                style={{ width: `${progress}%` }}
                                            />
                                        </div>
                                    </div>
                                )}

                                <button
                                    type="button"
                                    disabled={
                                        busy ||
                                        !reason ||
                                        !description.trim() ||
                                        !files.length
                                    }
                                    onClick={() => void submit()}
                                    className="w-full rounded-full bg-black py-3 text-sm font-semibold text-white disabled:opacity-40"
                                >
                                    {busy ? "提交中..." : !files.length ? "请先上传售后凭证" : "提交售后申请"}
                                </button>
                            </div>
                        )}

                        {info && !info.eligible && !info.pending && (
                            <p className="mt-4 rounded-xl bg-gray-50 p-3 text-sm text-gray-500">
                                当前订单不在自助售后申请期内，请联系客服。
                            </p>
                        )}

                        {info?.items.map(item => (
                            <div
                                key={item.id}
                                className="mt-4 space-y-2 rounded-2xl border border-gray-200 p-4"
                            >
                                <div className="flex justify-between gap-2">
                                    <strong className="text-sm">
                                        {item.reason}
                                    </strong>

                                    <span className="rounded-full bg-gray-100 px-3 py-1 text-xs">
                                        {statusNames[item.status]}
                                    </span>
                                </div>

                                <p className="whitespace-pre-wrap break-words text-sm">
                                    {item.description}
                                </p>

                                {item.reply && (
                                    <div className="rounded-xl bg-gray-50 p-3 text-xs">
                                        管理员回复：{item.reply}
                                    </div>
                                )}

                                <p className="text-xs text-gray-400">
                                    {new Date(item.createdAt).toLocaleString("zh-CN")}
                                </p>
                            </div>
                        ))}

                        {error && (
                            <p role="alert" className="mt-3 text-sm text-red-600">
                                {error}
                            </p>
                        )}
                    </Dialog.Content>
                </Dialog.Portal>
            </Dialog.Root>
        </>
    );
}
