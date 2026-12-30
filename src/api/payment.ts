import { request } from "@/lib/request";

export interface PaymentStatusResponse {
    enabled: boolean;

    paymentMethod: string;

    suspendReason: string | null;

    version: number;

    updatedAt: string;
}

export const getPaymentStatusApi = () =>
    request<PaymentStatusResponse>("/payment/status", {
        method: "GET",
        auth: true,
        loading: false,
        showError: false,
        timeout: 3000,
    });
