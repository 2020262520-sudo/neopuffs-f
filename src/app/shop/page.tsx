
"use client";

import { useEffect, useState } from "react";

import BreadcrumbShop from "@/components/shop-page/BreadcrumbShop";
import ProductCard from "@/components/common/ProductCard";
import ShopBanner from "@/components/shop-page/ShopBanner";
import ShopCategories from "@/components/shop-page/ShopCategories";
import ProductBrandFilter from "@/components/shop-page/ProductBrandFilter";


import {
    searchCatalogProductsApi,
    type CatalogFilter,
    type ProductCategory,
} from "@/api/product";

import type { ComponentProps } from "react";

type Product = ComponentProps<typeof ProductCard>["data"];

export default function ShopPage() {
    // 当前选中的分类
    const [activeCategory, setActiveCategory] =
        useState<ProductCategory>("ALL");

    // 品牌及商品名称筛选
    const [catalogFilter, setCatalogFilter] =
        useState<CatalogFilter>({});


    // 商品列表
    const [allProducts, setAllProducts] =
        useState<Product[]>([]);

    // 加载状态
    const [loading, setLoading] = useState(true);

    // 错误信息
    const [error, setError] = useState("");

    // 重新加载
    const [refreshKey, setRefreshKey] = useState(0);

    // 分类切换时重新请求接口
    useEffect(() => {
        let cancelled = false;
        const controller = new AbortController();

        const loadProducts = async () => {
            setLoading(true);
            setError("");
            setAllProducts([]);

            try {
                const result =
                    await searchCatalogProductsApi(
                        activeCategory,
                        catalogFilter,
                        controller.signal
                    );

                if (!cancelled) {
                    setAllProducts(result as Product[]);
                }
            } catch (err) {
                if (!cancelled) {
                    setError(
                        err instanceof Error
                            ? err.message
                            : "商品加载失败"
                    );
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        void loadProducts();

        return () => {
            cancelled = true;
            controller.abort();
        };
    }, [activeCategory, refreshKey, catalogFilter]);

    // 分类切换
    const handleCategoryChange = (
        category: ProductCategory
    ) => {
        console.log("当前商品分类：", category);

        if (category === activeCategory) {
            setRefreshKey(value => value + 1);
            return;
        }

        setActiveCategory(category);
    };

    return (
        <main className="min-h-screen bg-[#F3F2F2] pb-20 text-[#0B101A]">

            <div className="max-w-frame mx-auto px-4 xl:px-0">

                {/* 面包屑 */}
                <div className="pt-4 pb-2">
                    <BreadcrumbShop />
                </div>

                {/* 品牌 Banner */}
                <ShopBanner />

                {/* 分类导航 */}
                <ShopCategories
                    activeCategory={activeCategory}
                    onCategoryChange={handleCategoryChange}
                />

                {/* 内容区域 */}
                <section className="mt-6 sm:mt-8">

                    {/* 标题区域 */}
                    <div className="
                        flex items-end justify-between
                        gap-4 mb-5
                    ">
                        <div>
                            <div className="
                                flex items-center gap-2
                                text-[10px]
                                tracking-[2px]
                                text-[#808080]
                            ">
                                <span className="
                                    w-1.5 h-1.5
                                    rounded-full
                                    bg-[#0B101A]
                                " />

                                COLLECTION / {
                                    activeCategory === "ALL"
                                        ? "00"
                                        : activeCategory
                                }
                            </div>

                            <h2 className="
                                mt-2
                                text-[26px]
                                sm:text-[36px]
                                font-black
                                tracking-tight
                            ">
                                产品目录

                                <span className="text-[#AAAAAA]">
                                    .
                                </span>
                            </h2>

                            <p className="
                                mt-1
                                text-xs sm:text-sm
                                text-[#808080]
                            ">
                                NEOPUFFONE COLLECTION
                            </p>
                        </div>

                        <div className="
                            flex shrink-0 flex-col
                            items-end gap-2
                            sm:flex-row sm:items-center
                        ">
                            <ProductBrandFilter
                                value={catalogFilter}
                                onChange={setCatalogFilter}
                            />

                            <div className="
                            shrink-0
                            rounded-full
                            border border-black/10
                            bg-white
                            px-4 py-2
                            text-xs
                            font-medium
                            tabular-nums
                        ">
                            {
                                loading
                                    ? "—"
                                    : allProducts.length
                            } ITEMS
                        </div>
                        </div>
                    </div>

                    {(catalogFilter.brandId || catalogFilter.title) && (
                        <div className="
                            mb-4 flex flex-wrap items-center
                            gap-2 rounded-2xl bg-white
                            px-4 py-3 text-xs
                        ">
                            <span className="font-semibold">
                                当前筛选
                            </span>

                            {catalogFilter.brandId && (
                                <span className="
                                    rounded-full bg-[#F3F2F2]
                                    px-3 py-1.5
                                ">
                                    已选择品牌
                                </span>
                            )}

                            {catalogFilter.title && (
                                <span className="
                                    rounded-full bg-[#F3F2F2]
                                    px-3 py-1.5
                                ">
                                    {catalogFilter.title}
                                </span>
                            )}

                            <button
                                type="button"
                                onClick={() => setCatalogFilter({})}
                                className="
                                    ml-auto text-[#808080]
                                    underline
                                "
                            >
                                清除筛选
                            </button>
                        </div>
                    )}

                    {/* 分隔线 */}
                    <div className="
                        h-px
                        bg-black/10
                        mb-5
                    " />

                    {/* 加载骨架屏 */}
                    {loading && (
                        <div className="
                            grid
                            grid-cols-1
                            xs:grid-cols-2
                            sm:grid-cols-3
                            md:grid-cols-2
                            lg:grid-cols-3
                            gap-4 lg:gap-5
                        ">
                            {Array.from(
                                { length: 6 },
                                (_, index) => (
                                    <div
                                        key={index}
                                        className="
                                            rounded-[24px]
                                            bg-white
                                            p-4
                                            animate-pulse
                                        "
                                    >
                                        <div className="
                                            aspect-square
                                            rounded-2xl
                                            bg-[#EEEEEE]
                                        " />

                                        <div className="
                                            mt-4 h-4 w-3/4
                                            rounded-full
                                            bg-[#EEEEEE]
                                        " />

                                        <div className="
                                            mt-3 h-3 w-1/2
                                            rounded-full
                                            bg-[#EEEEEE]
                                        " />
                                    </div>
                                )
                            )}
                        </div>
                    )}

                    {/* 请求失败 */}
                    {!loading && error && (
                        <div className="
                            min-h-[240px]
                            rounded-[24px]
                            bg-white
                            flex flex-col
                            items-center
                            justify-center
                            px-6
                        ">
                            <span className="
                                text-[10px]
                                tracking-[3px]
                                text-[#AAAAAA]
                            ">
                                REQUEST FAILED
                            </span>

                            <p className="mt-3 font-bold">
                                商品加载失败
                            </p>

                            <p className="
                                mt-2 text-xs
                                text-[#808080]
                            ">
                                {error}
                            </p>

                            <button
                                type="button"
                                onClick={() =>
                                    setRefreshKey(
                                        value => value + 1
                                    )
                                }
                                className="
                                    mt-5
                                    rounded-full
                                    bg-[#0B101A]
                                    text-white
                                    px-6 py-3
                                    text-xs
                                "
                            >
                                重新加载
                            </button>
                        </div>
                    )}

                    {/* 商品展示区域 */}
                    {!loading && !error &&
                        allProducts.length > 0 && (
                            <div className="
                                w-full
                                grid
                                grid-cols-1
                                xs:grid-cols-2
                                sm:grid-cols-3
                                md:grid-cols-2
                                lg:grid-cols-3
                                gap-4 lg:gap-5
                            ">
                                {allProducts.map(product => (
                                    <ProductCard
                                        key={product.id}
                                        data={product}
                                    />
                                ))}
                            </div>
                        )
                    }

                    {/* 空数据 */}
                    {!loading && !error &&
                        allProducts.length === 0 && (
                            <div className="
                                min-h-[240px]
                                rounded-[24px]
                                bg-white
                                flex flex-col
                                items-center
                                justify-center
                            ">
                                <span className="
                                    text-[10px]
                                    tracking-[3px]
                                    text-[#AAAAAA]
                                ">
                                    EMPTY COLLECTION
                                </span>

                                <p className="
                                    mt-3
                                    text-lg
                                    font-bold
                                ">
                                    {catalogFilter.brandId || catalogFilter.title
                                        ? "暂无匹配商品"
                                        : "暂无产品"}
                                </p>
                            </div>
                        )
                    }

                    {/* 底部品牌装饰 */}
                    <div className="
                        mt-10
                        flex items-center
                        justify-between
                        gap-4
                        text-[10px]
                        tracking-[1px]
                        text-[#999999]
                    ">
                        <span>NEOPUFFONE.</span>

                        <span className="
                            flex-1 h-px
                            bg-black/10
                        " />

                        <span>END OF LIST</span>
                    </div>

                </section>
            </div>
        </main>
    );
}
