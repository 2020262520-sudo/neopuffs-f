import { request } from "@/lib/request";

export type PaymentMethod = "WECHAT" | "ALIPAY";

export interface PaymentChannelStatus {
    paymentMethod: PaymentMethod;
    enabled: boolean;
    version: number;
    suspendReason: string | null;
    updatedAt: string;
}

export interface PaymentStatusResponse {
    enabled: boolean;
    globalEnabled: boolean;
    globalVersion: number;
    paymentMethod: PaymentMethod;
    suspendReason: string | null;
    version: number;
    updatedAt: string;
    channels: PaymentChannelStatus[];
}

export const getPaymentStatusApi = (signal?: AbortSignal) =>
    request<PaymentStatusResponse>("/payment/status", {
        method: "GET",
        auth: true,
        loading: false,
        showError: false,
        timeout: 3000,
        signal,
    });
