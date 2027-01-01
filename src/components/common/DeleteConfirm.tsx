"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { Trash2, X } from "lucide-react";

interface Props {
    open: boolean;
    title?: string;
    description?: string;
    busy?: boolean;
    onCancel: () => void;
    onConfirm: () => void;
}

export default function DeleteConfirm({
    open,
    title = "删除收货地址",
    description = "确定删除此收货地址吗？此操作不会影响已经提交的订单。",
    busy = false,
    onCancel,
    onConfirm,
}: Props) {
    return (
        <Dialog.Root
            open={open}
            onOpenChange={value => {
                if (!value && !busy) onCancel();
            }}
        >
            <Dialog.Portal>
                <Dialog.Overlay
                    className="fixed inset-0 z-[400] bg-black/60 backdrop-blur-sm"
                />

                <Dialog.Content
                    onInteractOutside={e => e.preventDefault()}
                    onEscapeKeyDown={e => {
                        if (busy) e.preventDefault();
                    }}
                    className="fixed left-1/2 top-1/2 z-[401] w-[calc(100%-40px)] max-w-sm -translate-x-1/2 -translate-y-1/2 rounded-[28px] bg-white p-6 shadow-2xl outline-none"
                >
                    <button
                        type="button"
                        disabled={busy}
                        onClick={onCancel}
                        aria-label="关闭"
                        className="absolute right-4 top-4 rounded-full bg-gray-100 p-2"
                    >
                        <X size={16} />
                    </button>

                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-red-600">
                        <Trash2 size={28} />
                    </div>

                    <Dialog.Title className="mt-5 text-center text-xl font-bold text-black">
                        {title}
                    </Dialog.Title>

                    <Dialog.Description className="mt-3 text-center text-sm leading-relaxed text-gray-500">
                        {description}
                    </Dialog.Description>

                    <div className="mt-6 grid grid-cols-2 gap-3">
                        <button
                            type="button"
                            disabled={busy}
                            onClick={onCancel}
                            className="rounded-full border border-gray-200 py-3 text-sm font-semibold"
                        >
                            取消
                        </button>

                        <button
                            type="button"
                            disabled={busy}
                            onClick={onConfirm}
                            className="rounded-full bg-red-600 py-3 text-sm font-semibold text-white disabled:opacity-50"
                        >
                            {busy ? "删除中..." : "确认删除"}
                        </button>
                    </div>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
}
