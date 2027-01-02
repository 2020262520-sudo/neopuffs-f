import { request } from "@/lib/request";

export interface AfterSale {
    id: string;
    reason: string;
    description: string;
    status: "PENDING" | "PROCESSING" | "RESOLVED" | "REJECTED";
    reply: string | null;
    createdAt: string;
    updatedAt: string;
}

export interface AfterSaleInfo {
    eligible: boolean;
    pending: boolean;
    expiresAt: string | null;
    items: AfterSale[];
}

export function getAfterSaleApi(orderId: string) {
    return request<AfterSaleInfo>(
        `/orders/${encodeURIComponent(orderId)}/after-sale`,
        {
            method: "GET",
            auth: true,
            loading: false,
        }
    );
}

export function createAfterSaleApi(
    orderId: string,
    reason: string,
    description: string,
) {
    return request<AfterSale>(
        `/orders/${encodeURIComponent(orderId)}/after-sale`,
        {
            method: "POST",
            auth: true,
            loading: false,
            body: { reason, description },
        }
    );
}
