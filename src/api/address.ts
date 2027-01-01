import { request } from "@/lib/request";

export interface AddressInput {
    receiverName: string;
    receiverPhone: string;
    receiverRegion: string;
    receiverAddress: string;
    isDefault?: boolean;
}

export interface UserAddress extends AddressInput {
    id: string;
    isDefault: boolean;
    createdAt: string;
    updatedAt: string;
}

const base = "/users/addresses";

export const getAddresses = () =>
    request<UserAddress[]>(base, {
        method: "GET",
        loading: false,
    });

export const createAddress = (data: AddressInput) =>
    request<UserAddress>(base, {
        method: "POST",
        body: data,
        successMessage: "收货地址已保存",
    });

export const updateAddress = (
    id: string,
    data: AddressInput,
) =>
    request<UserAddress>(`${base}/${id}`, {
        method: "PATCH",
        body: data,
        successMessage: "地址修改成功",
    });

export const setDefaultAddress = (id: string) =>
    request<UserAddress>(`${base}/${id}/default`, {
        method: "PATCH",
        successMessage: "默认地址设置成功",
    });

export const deleteAddress = (id: string) =>
    request<{ success: boolean }>(`${base}/${id}`, {
        method: "DELETE",
        successMessage: "地址已删除",
    });
