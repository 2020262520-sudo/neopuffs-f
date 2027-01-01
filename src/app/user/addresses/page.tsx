"use client";

import DeleteConfirm from "@/components/common/DeleteConfirm";

import { useEffect, useState } from "react";
import Link from "next/link";

import {
    ArrowLeft,
    MapPin,
    Plus,
    Pencil,
    Trash2,
} from "lucide-react";

import {
    getAddresses,
    createAddress,
    updateAddress,
    deleteAddress,
    setDefaultAddress,
    type UserAddress,
    type AddressInput,
} from "@/api/address";

const emptyForm: AddressInput = {
    receiverName: "",
    receiverPhone: "",
    receiverRegion: "",
    receiverAddress: "",
    isDefault: false,
};

export default function AddressesPage() {
    const [items, setItems] = useState<UserAddress[]>([]);
    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const [pendingDelete, setPendingDelete] =
        useState<UserAddress | null>(null);
    const [error, setError] = useState("");
    const [editing, setEditing] = useState<string | null>(null);
    const [open, setOpen] = useState(false);
    const [form, setForm] = useState<AddressInput>(emptyForm);

    async function load() {
        setLoading(true);
        setError("");

        try {
            setItems(await getAddresses());
        } catch (e) {
            setError(e instanceof Error ? e.message : "加载失败");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        void load();
    }, []);

    function add() {
        setEditing(null);
        setForm({
            ...emptyForm,
            isDefault: items.length === 0,
        });
        setOpen(true);
    }

    function edit(item: UserAddress) {
        setEditing(item.id);
        setForm({
            receiverName: item.receiverName,
            receiverPhone: item.receiverPhone,
            receiverRegion: item.receiverRegion,
            receiverAddress: item.receiverAddress,
            isDefault: item.isDefault,
        });
        setOpen(true);
    }

    async function run(action: () => Promise<unknown>) {
        if (busy) return;

        setBusy(true);
        setError("");

        try {
            await action();
            setOpen(false);
            await load();
        } catch (e) {
            setError(e instanceof Error ? e.message : "操作失败");
        } finally {
            setBusy(false);
        }
    }

    const inputClass =
        "w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-black";

    return (
        <main className="mx-auto min-h-screen max-w-2xl px-4 py-8">
            <DeleteConfirm
                open={Boolean(pendingDelete)}
                busy={busy}
                onCancel={() => setPendingDelete(null)}
                onConfirm={() => {
                    if (!pendingDelete) return;
                    void run(async () => {
                        await deleteAddress(pendingDelete.id);
                        setPendingDelete(null);
                    });
                }}
            />

            <Link
                href="/user/profile"
                className="mb-6 inline-flex items-center gap-2 text-sm text-gray-500"
            >
                <ArrowLeft size={18} />
                返回个人中心
            </Link>

            <h1 className="text-3xl font-black">
                收货地址
            </h1>

            <p className="mt-2 text-sm text-gray-500">
                管理常用收货信息，下单时快速选择。
            </p>

            {error && (
                <div className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-600">
                    {error}
                </div>
            )}

            <div className="mt-6 space-y-4">
                {loading ? (
                    <p className="py-10 text-center text-gray-400">
                        正在加载地址...
                    </p>
                ) : items.length === 0 ? (
                    <div className="rounded-2xl border border-dashed p-10 text-center">
                        <MapPin className="mx-auto mb-3 text-gray-400" />
                        <p className="text-sm text-gray-500">
                            暂无收货地址
                        </p>
                    </div>
                ) : items.map(item => (
                    <article
                        key={item.id}
                        className="rounded-2xl border border-gray-200 bg-white p-5"
                    >
                        <div className="flex flex-wrap items-center gap-2">
                            <strong>{item.receiverName}</strong>
                            <span className="text-sm text-gray-500">
                                {item.receiverPhone}
                            </span>

                            {item.isDefault && (
                                <span className="rounded-full bg-black px-2 py-1 text-[10px] text-white">
                                    默认地址
                                </span>
                            )}
                        </div>

                        <p className="mt-3 text-sm leading-relaxed text-gray-600">
                            {item.receiverRegion} {item.receiverAddress}
                        </p>

                        <div className="mt-4 flex items-center gap-4 border-t pt-4 text-xs">
                            {!item.isDefault && (
                                <button
                                    disabled={busy}
                                    onClick={() => run(
                                        () => setDefaultAddress(item.id)
                                    )}
                                >
                                    设为默认
                                </button>
                            )}

                            <div className="flex-1" />

                            <button
                                disabled={busy}
                                className="flex items-center gap-1"
                                onClick={() => edit(item)}
                            >
                                <Pencil size={14} /> 编辑
                            </button>

                            <button
                                disabled={busy}
                                className="flex items-center gap-1 text-red-500"
                                onClick={() => setPendingDelete(item)}
                            >
                                <Trash2 size={14} /> 删除
                            </button>
                        </div>
                    </article>
                ))}

                <button
                    disabled={busy}
                    onClick={add}
                    className="flex w-full items-center justify-center gap-2 rounded-2xl bg-black py-4 text-sm font-semibold text-white"
                >
                    <Plus size={18} />
                    新增收货地址
                </button>
            </div>

            {open && (
                <form
                    className="mt-6 space-y-4 rounded-2xl border p-5"
                    onSubmit={e => {
                        e.preventDefault();

                        void run(() =>
                            editing
                                ? updateAddress(editing, form)
                                : createAddress(form)
                        );
                    }}
                >
                    <h2 className="text-lg font-bold">
                        {editing ? "编辑地址" : "新增地址"}
                    </h2>

                    <input
                        required
                        maxLength={50}
                        placeholder="收货人姓名"
                        className={inputClass}
                        value={form.receiverName}
                        onChange={e => setForm({
                            ...form,
                            receiverName: e.target.value,
                        })}
                    />

                    <input
                        required
                        type="tel"
                        pattern="1[3-9][0-9]{9}"
                        maxLength={11}
                        placeholder="联系电话"
                        className={inputClass}
                        value={form.receiverPhone}
                        onChange={e => setForm({
                            ...form,
                            receiverPhone: e.target.value,
                        })}
                    />

                    <input
                        required
                        maxLength={100}
                        placeholder="省 / 市 / 区"
                        className={inputClass}
                        value={form.receiverRegion}
                        onChange={e => setForm({
                            ...form,
                            receiverRegion: e.target.value,
                        })}
                    />

                    <textarea
                        required
                        minLength={5}
                        maxLength={200}
                        rows={3}
                        placeholder="街道、门牌号、详细地址"
                        className={inputClass}
                        value={form.receiverAddress}
                        onChange={e => setForm({
                            ...form,
                            receiverAddress: e.target.value,
                        })}
                    />

                    <label className="flex items-center gap-2 text-sm">
                        <input
                            type="checkbox"
                            checked={Boolean(form.isDefault)}
                            onChange={e => setForm({
                                ...form,
                                isDefault: e.target.checked,
                            })}
                        />
                        设为默认收货地址
                    </label>

                    <div className="flex gap-3">
                        <button
                            type="button"
                            disabled={busy}
                            onClick={() => setOpen(false)}
                            className="flex-1 rounded-xl border py-3 text-sm"
                        >
                            取消
                        </button>

                        <button
                            disabled={busy}
                            className="flex-1 rounded-xl bg-black py-3 text-sm text-white"
                        >
                            {busy ? "保存中..." : "保存地址"}
                        </button>
                    </div>
                </form>
            )}
        </main>
    );
}
