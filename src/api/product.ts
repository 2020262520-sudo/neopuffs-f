import { request } from "@/lib/request";

export type ProductCategory = "ALL" | "01" | "02" | "03";

export interface Product {
    id: string;
    title: string;
    description: string;
    type: string;
    srcUrl: string;
    videoUrl: string;
    gallery: string[];
    price: number;
    rating: number;
    state: number;
    specs?: unknown;
    flavor?: unknown;
    discount?: unknown;
    createdAt: string;
    updatedAt: string;
}

// 分类对应数据库 state
const categoryStateMap = {
    "01": 1,
    "02": 2,
    "03": 3,
} as const;

// 获取全部商品
export const getProductsApi = (page = 1, limit = 100) => {
    const start = (page - 1) * limit;
    const end = start + limit - 1;

    return request<Product[]>("/product", {
        method: "GET",
        auth: false,
        loading: false,
        params: {
            range: JSON.stringify([start, end]),
            sort: JSON.stringify(["createdAt", "DESC"]),
            filter: JSON.stringify({}),
        },
    });
};

// 根据 state 获取商品
export const getProductsByStateApi = (state: number) => {
    return request<Product[]>("/product/state", {
        method: "POST",
        auth: false,
        loading: false,
        body: {
            state,
        },
    });
};

// 统一分类查询接口
export const getProductsByCategoryApi = (category: ProductCategory) => {
    if (category === "ALL") {
        return getProductsApi();
    }

    return getProductsByStateApi(categoryStateMap[category]);
};

// 获取商品详情
export const getProductDetailApi = (id: string) => {
    return request<Product>(`/product/${encodeURIComponent(id)}`, {
        method: "GET",
        auth: false,
        loading: false,
    });
};
