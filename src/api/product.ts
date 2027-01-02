import { request } from "@/lib/request";

export type ProductCategory = "ALL" | "01" | "02" | "03";

export interface Product {
    brandId?: string | null;
    brand?: {
        id: string;
        name: string;
        nameEn?: string | null;
        logoUrl?: string | null;
        enabled: boolean;
    } | null;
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


export interface CatalogFilter {
    brandId?: string;
    title?: string;
}

// 分类 + 品牌 + 商品名称联合搜索
export const searchCatalogProductsApi = async (
    category: ProductCategory,
    filter: CatalogFilter = {},
    signal?: AbortSignal
): Promise<Product[]> => {
    const query: Record<string, unknown> = {};

    if (category !== "ALL") {
        query.state = categoryStateMap[category];
    }

    if (filter.brandId) {
        query.brandId = filter.brandId;
    }

    if (filter.title?.trim()) {
        query.title = filter.title.trim();
    }

    const result: Product[] = [];
    const pageSize = 100;

    for (let page = 0; ; page++) {
        const start = page * pageSize;

        const data = await request<Product[]>("/product", {
            method: "GET",
            auth: false,
            loading: false,
            showError: false,
            signal,
            params: {
                range: JSON.stringify([
                    start,
                    start + pageSize - 1
                ]),
                sort: JSON.stringify(["id", "ASC"]),
                filter: JSON.stringify(query),
            },
        });

        if (!Array.isArray(data)) {
            throw new Error("商品接口返回格式错误");
        }

        result.push(...data);

        if (data.length < pageSize) {
            break;
        }
    }

    return result;
};


export interface CatalogPage {
    items: Product[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}

export const getCatalogPageApi = (
    category: ProductCategory,
    filter: CatalogFilter = {},
    page = 1,
    limit = 12,
    signal?: AbortSignal
): Promise<CatalogPage> => {
    const params: Record<string, string | number> = {
        page,
        limit,
    };

    if (category !== "ALL") {
        params.state = categoryStateMap[category];
    }

    if (filter.brandId) {
        params.brandId = filter.brandId;
    }

    const keyword = filter.title?.trim() || "";

    if (Array.from(keyword).length >= 2) {
        params.keyword = keyword;
    }

    return request<CatalogPage>("/product/catalog", {
        method: "GET",
        auth: false,
        loading: false,
        showError: false,
        signal,
        params,
    });
};
