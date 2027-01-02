"use client";

import {
    useEffect,
    useMemo,
    useState,
} from "react";

import {
    Search,
    SlidersHorizontal,
    X,
    Check,
} from "lucide-react";

import {
    getBrandsApi,
    type Brand,
} from "@/api/brand";

import type {
    CatalogFilter,
} from "@/api/product";

interface Props {
    value: CatalogFilter;
    onChange: (value: CatalogFilter) => void;
}

export default function ProductBrandFilter({
    value,
    onChange,
}: Props) {
    const [open, setOpen] = useState(false);
    const [brands, setBrands] = useState<Brand[]>([]);
    const [brandSearch, setBrandSearch] = useState("");
    const [keyword, setKeyword] = useState(value.title || "");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [retry, setRetry] = useState(0);

    const selectedBrand = brands.find(
        brand => brand.id === value.brandId
    );

    const filteredBrands = useMemo(() => {
        const q = brandSearch.trim().toLowerCase();

        return brands.filter(brand =>
            `${brand.name} ${brand.nameEn || ""}`
                .toLowerCase()
                .includes(q)
        );
    }, [brands, brandSearch]);

    useEffect(() => {
        if (!open) return;

        const controller = new AbortController();

        setLoading(true);
        setError("");

        getBrandsApi("", controller.signal)
            .then(data => {
                if (!controller.signal.aborted) {
                    setBrands(data);
                }
            })
            .catch(err => {
                if (!controller.signal.aborted) {
                    setError(
                        err instanceof Error
                            ? err.message
                            : "品牌加载失败"
                    );
                }
            })
            .finally(() => {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            });

        return () => controller.abort();
    }, [open, retry]);

    useEffect(() => {
        setKeyword(value.title || "");
    }, [value.title]);

    useEffect(() => {
        if (!open) return;

        const oldOverflow = document.body.style.overflow;

        document.body.style.overflow = "hidden";

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                setOpen(false);
            }
        };

        window.addEventListener("keydown", handleKeyDown);

        return () => {
            document.body.style.overflow = oldOverflow;
            window.removeEventListener(
                "keydown",
                handleKeyDown
            );
        };
    }, [open]);

    function selectBrand(id?: string) {
        onChange({
            brandId: id,
            title: keyword.trim() || undefined,
        });
    }

    function confirm() {
        onChange({
            brandId: value.brandId,
            title: keyword.trim() || undefined,
        });

        setOpen(false);
    }

    function reset() {
        setBrandSearch("");
        setKeyword("");
        onChange({});
    }

    return (
        <>
            <button
                type="button"
                onClick={() => setOpen(true)}
                className="
                    inline-flex items-center justify-center
                    gap-2 rounded-full border border-black/10
                    bg-white px-3 py-2 sm:px-4
                    text-xs font-semibold whitespace-nowrap
                    transition hover:bg-[#EAEAEA]
                "
            >
                <SlidersHorizontal size={15} />

                {selectedBrand?.name || "筛选搜索"}

                {(value.brandId || value.title) && (
                    <span className="
                        h-1.5 w-1.5 rounded-full
                        bg-[#0B101A]
                    " />
                )}
            </button>

            {open && (
                <div
                    className="
                        fixed inset-0 z-[9999]
                        flex items-end justify-end
                        bg-black/40 backdrop-blur-[2px]
                        sm:items-stretch
                    "
                    onClick={() => setOpen(false)}
                >
                    <section
                        role="dialog"
                        aria-modal="true"
                        aria-label="筛选搜索"
                        onClick={event => event.stopPropagation()}
                        className="
                            flex h-[85dvh] w-full flex-col
                            overflow-hidden rounded-t-[28px]
                            bg-[#F3F2F2] text-[#0B101A]
                            shadow-2xl
                            sm:h-full sm:max-w-[440px]
                            sm:rounded-none
                        "
                    >
                        <header className="
                            flex items-start justify-between
                            border-b border-black/10 p-6
                        ">
                            <div>
                                <p className="
                                    text-[10px] tracking-[3px]
                                    text-[#888888]
                                ">
                                    COLLECTION FILTER
                                </p>

                                <h2 className="
                                    mt-2 text-2xl font-black
                                ">
                                    筛选搜索.
                                </h2>

                                <p className="
                                    mt-2 text-xs text-[#808080]
                                ">
                                    找到你喜欢的品牌和商品
                                </p>
                            </div>

                            <button
                                type="button"
                                aria-label="关闭"
                                onClick={() => setOpen(false)}
                                className="
                                    rounded-full bg-white p-3
                                "
                            >
                                <X size={18} />
                            </button>
                        </header>

                        <div className="
                            flex-1 overflow-y-auto p-5 sm:p-6
                        ">
                            <section className="
                                rounded-[24px] bg-white p-5
                            ">
                                <p className="
                                    text-[10px] tracking-[2px]
                                    text-[#999999]
                                ">
                                    01 / BRAND
                                </p>

                                <h3 className="mt-2 font-bold">
                                    选择品牌
                                </h3>

                                <div className="
                                    mt-4 flex items-center gap-3
                                    rounded-xl bg-[#F3F2F2] px-4
                                ">
                                    <Search
                                        size={17}
                                        className="text-[#999999]"
                                    />

                                    <input
                                        value={brandSearch}
                                        onChange={event =>
                                            setBrandSearch(
                                                event.target.value
                                            )
                                        }
                                        placeholder="搜索品牌名称"
                                        className="
                                            h-12 min-w-0 flex-1
                                            bg-transparent text-base
                                            outline-none
                                        "
                                    />
                                </div>

                                {loading && (
                                    <p className="
                                        py-5 text-center
                                        text-xs text-gray-400
                                    ">
                                        品牌加载中...
                                    </p>
                                )}

                                {error && (
                                    <div className="
                                        py-4 text-center text-sm
                                    ">
                                        <p>{error}</p>

                                        <button
                                            type="button"
                                            className="mt-2 underline"
                                            onClick={() =>
                                                setRetry(v => v + 1)
                                            }
                                        >
                                            重新加载
                                        </button>
                                    </div>
                                )}

                                <div className="
                                    mt-4 grid grid-cols-2 gap-3
                                ">
                                    <button
                                        type="button"
                                        onClick={() => selectBrand()}
                                        className={`
                                            rounded-xl border p-3
                                            text-sm font-medium
                                            ${!value.brandId
                                                ? "border-[#0B101A] bg-[#0B101A] text-white"
                                                : "border-black/5 bg-[#F3F2F2]"
                                            }
                                        `}
                                    >
                                        全部品牌
                                    </button>

                                    {filteredBrands.map(brand => (
                                        <button
                                            type="button"
                                            key={brand.id}
                                            onClick={() =>
                                                selectBrand(brand.id)
                                            }
                                            className={`
                                                flex min-h-16
                                                items-center gap-2
                                                rounded-xl border p-3
                                                text-left text-sm
                                                ${value.brandId === brand.id
                                                    ? "border-[#0B101A] bg-[#0B101A] text-white"
                                                    : "border-black/5 bg-[#F3F2F2]"
                                                }
                                            `}
                                        >
                                            <div className="
                                                min-w-0 flex-1
                                            ">
                                                <p className="
                                                    break-words
                                                    font-semibold
                                                ">
                                                    {brand.name}
                                                </p>

                                                {brand.nameEn && (
                                                    <p className="
                                                        mt-1 text-[10px]
                                                        opacity-60
                                                        break-words
                                                    ">
                                                        {brand.nameEn}
                                                    </p>
                                                )}
                                            </div>

                                            {value.brandId === brand.id && (
                                                <Check
                                                    size={15}
                                                    className="shrink-0"
                                                />
                                            )}
                                        </button>
                                    ))}
                                </div>

                                {!loading && !error &&
                                    filteredBrands.length === 0 && (
                                        <p className="
                                            py-5 text-center
                                            text-xs text-gray-400
                                        ">
                                            暂无匹配品牌
                                        </p>
                                    )
                                }
                            </section>

                            <section className="
                                mt-4 rounded-[24px]
                                bg-white p-5
                            ">
                                <p className="
                                    text-[10px] tracking-[2px]
                                    text-[#999999]
                                ">
                                    02 / PRODUCT
                                </p>

                                <h3 className="mt-2 font-bold">
                                    商品搜索
                                </h3>

                                <p className="
                                    mt-2 text-xs text-[#808080]
                                ">
                                    搜索范围：
                                    {selectedBrand?.name || "全部品牌"}
                                </p>

                                <div className="
                                    mt-4 flex items-center gap-3
                                    rounded-xl bg-[#F3F2F2] px-4
                                ">
                                    <Search
                                        size={17}
                                        className="text-[#999999]"
                                    />

                                    <input
                                        value={keyword}
                                        maxLength={100}
                                        onChange={event =>
                                            setKeyword(event.target.value)
                                        }
                                        onKeyDown={event => {
                                            if (
                                                event.key === "Enter" &&
                                                !event.nativeEvent.isComposing
                                            ) {
                                                confirm();
                                            }
                                        }}
                                        placeholder="请输入商品名称"
                                        className="
                                            h-12 min-w-0 flex-1
                                            bg-transparent text-base
                                            outline-none
                                        "
                                    />

                                    {keyword && (
                                        <button
                                            type="button"
                                            aria-label="清除商品名称"
                                            onClick={() => setKeyword("")}
                                        >
                                            <X size={15} />
                                        </button>
                                    )}
                                </div>
                            </section>
                        </div>

                        <footer className="
                            flex gap-3 border-t border-black/10
                            bg-white p-5
                            pb-[max(20px,env(safe-area-inset-bottom))]
                        ">
                            <button
                                type="button"
                                onClick={reset}
                                className="
                                    flex-1 rounded-full border
                                    border-black/10 py-3.5
                                    text-sm font-semibold
                                "
                            >
                                重置
                            </button>

                            <button
                                type="button"
                                onClick={confirm}
                                className="
                                    flex-[2] rounded-full
                                    bg-[#0B101A] py-3.5
                                    text-sm font-semibold text-white
                                "
                            >
                                查看商品
                            </button>
                        </footer>
                    </section>
                </div>
            )}
        </>
    );
}
