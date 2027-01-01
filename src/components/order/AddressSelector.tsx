"use client";

import DeleteConfirm from "@/components/common/DeleteConfirm";

import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Circle, Trash2, Info } from "lucide-react";

import {
    getAddresses,
    deleteAddress,
    type AddressInput,
    type UserAddress,
} from "@/api/address";

interface Props {
    value: AddressInput;
    onSelect: (address: AddressInput) => void;
    disabled?: boolean;
}

const emptyAddress: AddressInput = {
    receiverName: "",
    receiverPhone: "",
    receiverRegion: "",
    receiverAddress: "",
};

function matches(
    a: AddressInput,
    b: AddressInput,
) {
    return (
        a.receiverName.trim() === b.receiverName.trim() &&
        a.receiverPhone.trim() === b.receiverPhone.trim() &&
        a.receiverRegion.trim() === b.receiverRegion.trim() &&
        a.receiverAddress.trim() === b.receiverAddress.trim()
    );
}

export default function AddressSelector({
    value,
    onSelect,
    disabled = false,
}: Props) {
    const [items, setItems] = useState<UserAddress[]>([]);
    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const [pendingDelete, setPendingDelete] =
        useState<UserAddress | null>(null);
    const [notice, setNotice] = useState("");
    const [error, setError] = useState("");

    const latest = useRef({ value, onSelect });
    latest.current = { value, onSelect };

    useEffect(() => {
        let active = true;

        getAddresses()
            .then(rows => {
                if (!active) return;

                setItems(rows);

                const address = rows.find(row => row.isDefault);
                const current = latest.current.value;

                if (
                    address &&
                    !current.receiverName &&
                    !current.receiverPhone &&
                    !current.receiverRegion &&
                    !current.receiverAddress
                ) {
                    latest.current.onSelect(address);
                }
            })
            .catch(() => {
                if (active) {
                    setError("暂时无法加载地址簿");
                }
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, []);

    useEffect(() => {
        if (!notice) return;

        const timer = window.setTimeout(
            () => setNotice(""),
            3000,
        );

        return () => window.clearTimeout(timer);
    }, [notice]);

    function select(address: UserAddress) {
        if (busy || disabled) return;

        onSelect(address);
        setError("");
        setNotice("已切换收货地址");
    }

    async function remove(address: UserAddress) {
        if (busy || disabled) return;



        setBusy(true);
        setError("");
        setNotice("");

        try {
            await deleteAddress(address.id);

            setItems(old =>
                old.filter(item => item.id !== address.id)
            );

            const current = latest.current.value;

            if (matches(address, current)) {
                latest.current.onSelect(emptyAddress);
            }

            const rows = await getAddresses();
            setItems(rows);

            const now = latest.current.value;

            if (
                !now.receiverName &&
                !now.receiverPhone &&
                !now.receiverRegion &&
                !now.receiverAddress
            ) {
                const next = rows.find(item => item.isDefault);

                if (next) {
                    latest.current.onSelect(next);
                }
            }

            setNotice("收货地址已删除");
            setPendingDelete(null);
        } catch (e) {
            setError(
                e instanceof Error
                    ? e.message
                    : "地址删除失败，请重试"
            );
        } finally {
            setBusy(false);
        }
    }

    return (
        <div className="mb-4 space-y-3 rounded-2xl border border-gray-200 bg-gray-50 p-4">
            <DeleteConfirm
                open={Boolean(pendingDelete)}
                busy={busy}
                description={`确定删除 ${pendingDelete?.receiverName || ""} 的收货地址吗？`}
                onCancel={() => setPendingDelete(null)}
                onConfirm={() => {
                    if (pendingDelete) void remove(pendingDelete);
                }}
            />

            <div className="flex items-center justify-between">
                <strong className="text-sm">
                    我的地址簿
                </strong>

                <span className="text-xs text-gray-500">
                    已保存 {items.length} 个地址
                </span>
            </div>

            {loading ? (
                <p className="py-3 text-center text-xs text-gray-400">
                    正在加载收货地址...
                </p>
            ) : items.length === 0 ? (
                <p className="py-3 text-center text-xs text-gray-500">
                    暂无地址，填写下方收货信息即可
                </p>
            ) : (
                <div className="max-h-[240px] space-y-2 overflow-y-auto">
                    {items.map(item => {
                        const selected = matches(item, value);

                        return (
                            <div
                                key={item.id}
                                className={`rounded-xl border bg-white p-3 ${
                                    selected
                                        ? "border-black"
                                        : "border-gray-200"
                                }`}
                            >
                                <button
                                    type="button"
                                    disabled={busy || disabled}
                                    onClick={() => select(item)}
                                    className="flex w-full items-start gap-2 text-left"
                                >
                                    {selected ? (
                                        <CheckCircle2
                                            size={18}
                                            className="mt-0.5 shrink-0 text-green-600"
                                        />
                                    ) : (
                                        <Circle
                                            size={18}
                                            className="mt-0.5 shrink-0 text-gray-300"
                                        />
                                    )}

                                    <div className="min-w-0 flex-1">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <strong className="text-sm">
                                                {item.receiverName}
                                            </strong>

                                            {item.isDefault && (
                                                <span className="rounded-full bg-black px-2 py-0.5 text-[10px] text-white">
                                                    默认地址
                                                </span>
                                            )}
                                        </div>

                                        <p className="mt-1 text-xs text-gray-500">
                                            {item.receiverPhone}
                                        </p>

                                        <p className="mt-1 break-words text-xs leading-relaxed text-gray-600">
                                            {item.receiverRegion}{" "}
                                            {item.receiverAddress}
                                        </p>
                                    </div>
                                </button>

                                <div className="mt-2 flex justify-end">
                                    <button
                                        type="button"
                                        disabled={busy || disabled}
                                        onClick={() => setPendingDelete(item)}
                                        className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-red-500 disabled:opacity-40"
                                    >
                                        <Trash2 size={13} />
                                        删除地址
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {notice && (
                <div
                    role="status"
                    className="flex items-center gap-2 rounded-lg bg-green-50 p-2 text-xs text-green-700"
                >
                    <CheckCircle2 size={15} />
                    {notice}
                </div>
            )}

            {error && (
                <p role="alert" className="text-xs text-red-500">
                    {error}
                </p>
            )}

            <div className="flex items-start gap-2 rounded-lg bg-gray-100 p-3 text-xs leading-relaxed text-gray-500">
                <Info size={15} className="mt-0.5 shrink-0" />

                <span>
                    提交订单后，本次填写的收货地址将自动保存并设为默认地址，无需手动添加。
                </span>
            </div>
        </div>
    );
}
