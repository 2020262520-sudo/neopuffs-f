import type { PaymentMethod } from "@/api/payment";
import { request } from "@/lib/request";

import type {
    Order,
    OrderQuery,
    OrderListResponse,
    OrderCount,
    CreateOrderParams,
} from "@/types/order";

// 获取订单列表
export const getOrdersApi = (params: OrderQuery = {}) => {
    const query = new URLSearchParams();

    query.set("page", String(params.page ?? 1));
    query.set("limit", String(params.limit ?? 10));

    if (params.afterSale) {
        query.set("afterSale", params.afterSale);
    }

    if (params.status) {
        query.set("status", params.status);
    }

    return request<OrderListResponse>(`/orders?${query.toString()}`, {
        method: "GET",
        auth: true,
        loading: false,
    });
};

// 获取订单详情
export const getOrderDetailApi = (id: string) => {
    return request<Order>(`/orders/${encodeURIComponent(id)}`, {
        method: "GET",
        auth: true,
        loading: true,
    });
};

// 获取订单数量
export const getOrderCountApi = () => {
    return request<OrderCount>("/orders/count", {
        method: "GET",
        auth: true,
        loading: false,
    });
};

// 创建订单
export const createOrderApi = async (data: CreateOrderParams) => {
    const result = await request<Order>("/orders", {
        method: "POST",
        auth: true,
        loading: true,
        body: data,
    });

    notifyOrderCountUpdated();

    return result;
};
// 取消订单
export const cancelOrderApi = async (id: string) => {
    const result = await request<Order>(
        `/orders/${encodeURIComponent(id)}/cancel`,
        {
            method: "POST",
            auth: true,
            loading: true,
            successMessage: "订单已取消",
        },
    );

    notifyOrderCountUpdated();

    return result;
};

// 确认收货
export const confirmOrderApi = async (id: string) => {
    const result = await request<Order>(
        `/orders/${encodeURIComponent(id)}/confirm`,
        {
            method: "POST",
            auth: true,
            loading: true,
            successMessage: "确认收货成功",
        },
    );

    notifyOrderCountUpdated();

    return result;
};

// 付款凭证提交响应类型
export interface PaymentProofResponse {
    success: boolean;
    status: Order["status"];
    message: string;
}

// 提交付款凭证
// UNPAID -> TOBEVERIFIED
// 收货信息
export interface ReceiverInfo {
    receiverName: string;
    receiverPhone: string;
    receiverRegion?: string;
    receiverAddress: string;
    remark?: string;
}

// 付款凭证提交结果

// 提交付款凭证及收货信息
// 提交付款凭证及收货信息
export const submitPaymentProofApi = async (
    orderId: string,
    paymentProof: File,
    receiver: ReceiverInfo,
) => {
    const formData = new FormData();

    // 付款截图
    formData.append("paymentProof", paymentProof);

    // 收货信息
    formData.append("receiverName", receiver.receiverName.trim());

    formData.append("receiverPhone", receiver.receiverPhone.trim());

    formData.append("receiverAddress", receiver.receiverAddress.trim());

    formData.append(
        "receiverRegion",
        receiver.receiverRegion?.trim() ?? "",
    );

    formData.append("remark", receiver.remark?.trim() ?? "");

    const result = await request<PaymentProofResponse>(
        `/orders/${encodeURIComponent(orderId)}/payment-proof`,
        {
            method: "POST",
            body: formData,
            auth: true,
            loading: true,
            timeout: 60000,
            successMessage: "订单提交成功，等待人工核验",
        },
    );

    if (result.success) {
        notifyOrderCountUpdated();
    }

    return result;
};
// 通知底部导航刷新订单数量
const notifyOrderCountUpdated = () => {
    if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("order-count-updated"));
    }
};

// 删除订单
export const deleteOrderApi = async (id: string) => {
    const result = await request<{ success: boolean }>(
        `/orders/${encodeURIComponent(id)}`,
        {
            method: "DELETE",
            auth: true,
            loading: true,
            successMessage: "订单删除成功",
        },
    );

    if (result.success) {
        notifyOrderCountUpdated();
    }

    return result;
};

export interface PaymentQrcodeResponse {
    success: boolean;

    paymentMethod: PaymentMethod;

    orderNo: string;

    payableAmount: string;

    currency: string;

    version: number;

    globalVersion: number;

    qrcode: string;
}

export const getPaymentQrcodeApi = (
    orderId: string,
    method: PaymentMethod = "WECHAT",
    signal?: AbortSignal,
) => {
    return request<PaymentQrcodeResponse>(
        `/orders/${encodeURIComponent(orderId)}/payment-qrcode?method=${method}`,
        {
            method: "GET",
            auth: true,
            loading: false,
            showError: false,
            timeout: 3000,
            signal,
        },
    );
};

// 最新物流动态
export interface OrderLogisticsResponse {
    status: "success" | "empty" | "unavailable";

    latest: {
        time: string;
        description: string;
    } | null;

    queriedAt: string;

    stale: boolean;
}

export const getOrderLogisticsApi = (
    orderId: string,
    signal?: AbortSignal,
) => {
    return request<OrderLogisticsResponse>(
        `/orders/${encodeURIComponent(orderId)}/logistics`,
        {
            method: "GET",
            auth: true,
            loading: false,
            showError: false,
            timeout: 15000,
            signal,
        },
    );
};
