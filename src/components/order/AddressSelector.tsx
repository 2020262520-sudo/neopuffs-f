"use client";

import { useEffect, useState } from "react";

import {
    getAddresses,
    createAddress,
    type AddressInput,
    type UserAddress,
} from "@/api/address";

interface Props {
    value: AddressInput;
    onSelect: (address: AddressInput) => void;
}

export default function AddressSelector({
    value,
    onSelect,
}: Props) {
    const [items, setItems] = useState<UserAddress[]>([]);
    const [busy, setBusy] = useState(false);
    const [makeDefault, setMakeDefault] = useState(false);
    const [notice, setNotice] = useState("");

    useEffect(() => {
        let active = true;

        getAddresses()
            .then(rows => {
                if (!active) return;

                setItems(rows);

                const address = rows.find(row => row.isDefault);

                if (
                    address &&
                    !value.receiverName &&
                    !value.receiverPhone &&
                    !value.receiverAddress
                ) {
                    onSelect(address);
                }
            })
            .catch(() => {
                if (active) setNotice("暂时无法加载地址簿");
            });

        return () => {
            active = false;
        };
    }, []);

    const valid =
        value.receiverName.trim().length > 0 &&
        /^1[3-9]\d{9}$/.test(value.receiverPhone.trim()) &&
        value.receiverRegion.trim().length > 0 &&
        value.receiverAddress.trim().length >= 5;

    async function save() {
        if (!valid || busy) return;

        setBusy(true);
        setNotice("");

        try {
            await createAddress({
                ...value,
                isDefault: makeDefault,
            });

            setItems(await getAddresses());
            setNotice("已保存到收货地址簿");
        } catch (e) {
            setNotice(e instanceof Error ? e.message : "保存失败");
        } finally {
            setBusy(false);
        }
    }

    return (
        <div className="mb-4 space-y-3 rounded-2xl border border-gray-200 bg-gray-50 p-4">
            <div className="flex items-center justify-between">
                <strong className="text-sm">我的地址簿</strong>

                <span className="text-xs text-gray-500">
                    已保存 {items.length} 个地址
                </span>
            </div>

            {items.length > 0 && (
                <select
                    className="w-full rounded-xl border bg-white p-3 text-sm"
                    value=""
                    onChange={e => {
                        const address = items.find(
                            item => item.id === e.target.value
                        );

                        if (address) onSelect(address);
                    }}
                >
                    <option value="">选择常用收货地址</option>

                    {items.map(item => (
                        <option key={item.id} value={item.id}>
                            {item.isDefault ? "[默认] " : ""}
                            {item.receiverName} · {item.receiverRegion}
                            {" "}{item.receiverAddress}
                        </option>
                    ))}
                </select>
            )}

            <label className="flex items-center gap-2 text-xs">
                <input
                    type="checkbox"
                    checked={makeDefault}
                    onChange={e => setMakeDefault(e.target.checked)}
                />
                保存时设为默认地址
            </label>

            <button
                type="button"
                disabled={!valid || busy}
                onClick={save}
                className="w-full rounded-xl border border-black bg-white py-3 text-xs font-semibold disabled:opacity-40"
            >
                {busy ? "保存中..." : "+ 一键保存当前收货地址"}
            </button>

            {notice && (
                <p className="text-xs text-gray-500">{notice}</p>
            )}
        </div>
    );
}
