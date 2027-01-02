
"use client";

import { useEffect, useState } from "react";
import { Search, X, ChevronLeft, ChevronRight } from "lucide-react";

import BreadcrumbShop from "@/components/shop-page/BreadcrumbShop";
import ProductCard from "@/components/common/ProductCard";
import ShopBanner from "@/components/shop-page/ShopBanner";
import ShopCategories from "@/components/shop-page/ShopCategories";
import ProductBrandFilter from "@/components/shop-page/ProductBrandFilter";


import {
    getCatalogPageApi,
    type CatalogFilter,
    type ProductCategory,
} from "@/api/product";

import type { ComponentProps } from "react";

type Product = ComponentProps<typeof ProductCard>["data"];

const PAGE_SIZE = 12;

export default function ShopPage() {
    // 当前选中的分类
    const [activeCategory, setActiveCategory] =
        useState<ProductCategory>("ALL");

    // 品牌及商品名称筛选
    const [catalogFilter, setCatalogFilter] =
        useState<CatalogFilter>({});


    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [totalPages, setTotalPages] = useState(0);

    const [searchText, setSearchText] = useState("");

    // 搜索防抖
    useEffect(() => {
        const timer = window.setTimeout(() => {
            const keyword = searchText.trim();

            if (Array.from(keyword).length === 1) return;

            const title = keyword || undefined;

            if (title === catalogFilter.title) return;

            setPage(1);
            setCatalogFilter(previous => ({
                ...previous,
                title,
            }));
        }, 350);

        return () => window.clearTimeout(timer);
    }, [searchText, catalogFilter.title]);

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
                    await getCatalogPageApi(
                        activeCategory,
                        catalogFilter,
                        page,
                        PAGE_SIZE,
                        controller.signal
                    );

                if (!cancelled) {
                    setAllProducts(result.items as Product[]);
                    setTotal(result.total);
                    setTotalPages(result.totalPages);

                    if (page > Math.max(1, result.totalPages)) {
                        setPage(Math.max(1, result.totalPages));
                    }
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
    }, [activeCategory, refreshKey, catalogFilter, page]);

    // 分类切换
    const handleCategoryChange = (
        category: ProductCategory
    ) => {
        console.log("当前商品分类：", category);

        if (category === activeCategory) {
            setRefreshKey(value => value + 1);
            return;
        }

        setPage(1);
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
                                onChange={value => {
                                    setPage(1);
                                    setSearchText(value.title || "");
                                    setCatalogFilter(value);
                                }}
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
                                    : total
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
                                onClick={() => {
                                    setPage(1);
                                    setSearchText("");
                                    setCatalogFilter({});
                                }}
                                className="
                                    ml-auto text-[#808080]
                                    underline
                                "
                            >
                                清除筛选
                            </button>
                        </div>
                    )}

                    {/* 商品名称搜索 */}
                    <div className="mb-5">
                        <form
                            className="
                                flex items-center gap-3
                                rounded-2xl border border-black/10
                                bg-white px-4 py-3
                                focus-within:border-black/40
                            "
                            onSubmit={event => {
                                event.preventDefault();

                                const keyword = searchText.trim();

                                if (Array.from(keyword).length === 1) return;

                                setPage(1);
                                setCatalogFilter(previous => ({
                                    ...previous,
                                    title: keyword || undefined,
                                }));
                            }}
                        >
                            <Search
                                size={20}
                                className="shrink-0 text-[#808080]"
                            />

                            <input
                                type="search"
                                value={searchText}
                                maxLength={100}
                                onChange={event =>
                                    setSearchText(event.target.value)
                                }
                                placeholder="搜索商品名称，至少2个字符"
                                aria-label="搜索商品名称"
                                className="
                                    min-w-0 flex-1 bg-transparent
                                    text-sm outline-none
                                "
                            />

                            {searchText && (
                                <button
                                    type="button"
                                    aria-label="清除搜索"
                                    onClick={() => {
                                        setSearchText("");
                                        setPage(1);
                                        setCatalogFilter(previous => ({
                                            ...previous,
                                            title: undefined,
                                        }));
                                    }}
                                    className="text-[#808080]"
                                >
                                    <X size={18} />
                                </button>
                            )}

                            <button
                                type="submit"
                                disabled={
                                    Array.from(searchText.trim()).length === 1
                                }
                                className="
                                    rounded-xl bg-[#0B101A]
                                    px-5 py-2 text-xs text-white
                                    disabled:opacity-40
                                "
                            >
                                搜索
                            </button>
                        </form>

                        {Array.from(searchText.trim()).length === 1 && (
                            <p className="mt-2 px-2 text-xs text-[#808080]">
                                请至少输入2个字符
                            </p>
                        )}
                    </div>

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

                    {/* 商品分页 */}
                    {!loading && !error && totalPages > 1 && (
                        <div className="mt-8">
                            <nav
                                aria-label="商品分页"
                                className="
                                    flex flex-wrap items-center
                                    justify-center gap-2
                                "
                            >
                                <button
                                    type="button"
                                    aria-label="上一页"
                                    disabled={page <= 1}
                                    onClick={() => setPage(p => p - 1)}
                                    className="
                                        flex h-10 w-10 items-center
                                        justify-center rounded-xl bg-white
                                        disabled:opacity-30
                                    "
                                >
                                    <ChevronLeft size={18} />
                                </button>

                                {Array.from(
                                    { length: Math.min(totalPages, 5) },
                                    (_, i) =>
                                        Math.max(
                                            1,
                                            Math.min(
                                                page - 2,
                                                totalPages - 4
                                            )
                                        ) + i
                                ).map(number => (
                                    <button
                                        key={number}
                                        type="button"
                                        aria-current={
                                            page === number ? "page" : undefined
                                        }
                                        onClick={() => setPage(number)}
                                        className={
                                            "h-10 min-w-10 rounded-xl px-3 text-sm " +
                                            (page === number
                                                ? "bg-[#0B101A] text-white"
                                                : "bg-white text-[#0B101A]")
                                        }
                                    >
                                        {number}
                                    </button>
                                ))}

                                <button
                                    type="button"
                                    aria-label="下一页"
                                    disabled={page >= totalPages}
                                    onClick={() => setPage(p => p + 1)}
                                    className="
                                        flex h-10 w-10 items-center
                                        justify-center rounded-xl bg-white
                                        disabled:opacity-30
                                    "
                                >
                                    <ChevronRight size={18} />
                                </button>
                            </nav>

                            <p className="
                                mt-4 text-center text-xs
                                text-[#808080]
                            ">
                                共 {total} 件商品 · 第 {page} / {totalPages} 页
                            </p>
                        </div>
                    )}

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
