import { request } from "@/lib/request";

export interface Brand {
    id: string;
    name: string;
    nameEn?: string | null;
    logoUrl?: string | null;
    enabled: boolean;
    sort: number;
    productCount?: number;
}

export const getBrandsApi = (
    keyword = "",
    signal?: AbortSignal
) => {
    return request<Brand[]>("/brand", {
        method: "GET",
        auth: false,
        loading: false,
        showError: false,
        signal,
        params: {
            keyword,
        },
    });
};
