import { getAccessToken } from "@/lib/auth";
import { request } from "@/lib/request";

export interface AfterSaleEvidence {
    id: string;
    originalName: string;
    mimeType: string;
    size: number;
}

export interface AfterSale {
    evidence?: AfterSaleEvidence[];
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
    files: File[],
    onProgress: (percent: number) => void,
): Promise<AfterSale> {
    return new Promise((resolve, reject) => {
        const token = getAccessToken();

        if (!token) {
            reject(new Error("请重新登录"));
            return;
        }

        const form = new FormData();

        form.append("reason", reason);
        form.append("description", description);

        files.forEach(file => {
            form.append("evidence", file);
        });

        const xhr = new XMLHttpRequest();

        xhr.open(
            "POST",
            `/api/orders/${encodeURIComponent(orderId)}/after-sale`
        );

        xhr.setRequestHeader(
            "Authorization",
            `Bearer ${token}`
        );

        xhr.timeout = 300000;

        xhr.upload.onprogress = event => {
            if (event.lengthComputable) {
                onProgress(
                    Math.round(event.loaded / event.total * 100)
                );
            }
        };

        xhr.onload = () => {
            let data;

            try {
                data = JSON.parse(xhr.responseText);
            } catch {
                reject(new Error(
                    `上传失败（HTTP ${xhr.status}）`
                ));
                return;
            }

            if (xhr.status >= 200 && xhr.status < 300) {
                resolve(data);
            } else {
                reject(new Error(
                    Array.isArray(data.message)
                        ? data.message.join("；")
                        : data.message || "售后提交失败"
                ));
            }
        };

        xhr.onerror = () =>
            reject(new Error("网络异常，请重试"));

        xhr.ontimeout = () =>
            reject(new Error("上传超时，请先检查售后记录再重试"));

        xhr.onabort = () =>
            reject(new Error("上传已取消"));

        xhr.send(form);
    });
}
