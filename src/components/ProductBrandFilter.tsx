"use client";

import {
    useEffect,
    useMemo,
    useState,
} from "react";

import {
    SlidersHorizontal,
    Search,
    X,
    Check,
} from "lucide-react";

export type BrandItem = {
    id: string;
    name: string;
    nameEn?: string | null;
    logoUrl?: string | null;
    productCount?: number;
};

export type ProductBrandQuery = {
    brandId?: string;
    title?: string;
};

type Props = {
    brands: BrandItem[];
    value: ProductBrandQuery;
    onChange: (value: ProductBrandQuery) => void;
};

export default function ProductBrandFilter({
    brands,
    value,
    onChange,
}: Props) {
    const [open, setOpen] = useState(false);
    const [brandSearch, setBrandSearch] = useState("");
    const [keyword, setKeyword] = useState(value.title || "");

    const currentBrand = brands.find(
        item => item.id === value.brandId
    );

    const filteredBrands = useMemo(() => {
        const q = brandSearch.trim().toLowerCase();

        return brands.filter(item =>
            `${item.name} ${item.nameEn || ""}`
                .toLowerCase()
                .includes(q)
        );
    }, [brands, brandSearch]);

    useEffect(() => {
        setKeyword(value.title || "");
    }, [value.title]);

    useEffect(() => {
        if (!open) return;

        const old = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        const close = (event: KeyboardEvent) => {
            if (event.key === "Escape") setOpen(false);
        };

        window.addEventListener("keydown", close);

        return () => {
            document.body.style.overflow = old;
            window.removeEventListener("keydown", close);
        };
    }, [open]);

    useEffect(() => {
        if (keyword.trim() === (value.title || "")) {
            return;
        }

        const timer = setTimeout(() => {
            onChange({
                brandId: value.brandId,
                title: keyword.trim() || undefined,
            });
        }, 300);

        return () => clearTimeout(timer);
    }, [keyword, value.brandId, value.title, onChange]);

    function selectBrand(id?: string) {
        onChange({
            brandId: id,
            title: keyword.trim() || undefined,
        });
    }

    function reset() {
        setBrandSearch("");
        setKeyword("");
        onChange({});
    }

    function confirm() {
        onChange({
            brandId: value.brandId,
            title: keyword.trim() || undefined,
        });
        setOpen(false);
    }

    return (
        <>
            <button
                type="button"
                onClick={() => setOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl border border-black/10 bg-white px-4 py-2.5 text-sm font-medium text-black shadow-sm transition hover:bg-gray-50"
            >
                <SlidersHorizontal size={17} />
                {currentBrand?.name || "筛选搜索"}

                {(value.brandId || value.title) && (
                    <span className="h-2 w-2 rounded-full bg-black" />
                )}
            </button>

            {open && (
                <div
                    className="fixed inset-0 z-[9999] flex items-end justify-end bg-black/40 sm:items-stretch"
                    onClick={() => setOpen(false)}
                >
                    <section
                        role="dialog"
                        aria-modal="true"
                        aria-label="品牌筛选搜索"
                        onClick={e => e.stopPropagation()}
                        className="flex h-[82dvh] w-full flex-col overflow-hidden rounded-t-3xl bg-white text-black shadow-2xl sm:h-full sm:max-w-[440px] sm:rounded-none"
                    >
                        <header className="flex items-start justify-between border-b p-6">
                            <div>
                                <h2 className="text-xl font-bold">
                                    筛选搜索
                                </h2>

                                <p className="mt-1 text-sm text-gray-500">
                                    找到你喜欢的品牌和商品
                                </p>
                            </div>

                            <button
                                type="button"
                                aria-label="关闭"
                                onClick={() => setOpen(false)}
                                className="rounded-full bg-gray-100 p-2"
                            >
                                <X size={20} />
                            </button>
                        </header>

                        <div className="flex-1 overflow-y-auto p-6">
                            <h3 className="mb-4 font-semibold">
                                选择品牌
                            </h3>

                            <div className="flex items-center gap-3 rounded-xl border bg-gray-50 px-4">
                                <Search size={18} className="text-gray-400" />

                                <input
                                    value={brandSearch}
                                    onChange={e =>
                                        setBrandSearch(e.target.value)
                                    }
                                    placeholder="搜索品牌名称"
                                    className="h-12 min-w-0 flex-1 bg-transparent text-base outline-none"
                                />
                            </div>

                            <div className="mt-4 grid grid-cols-2 gap-3">
                                <button
                                    type="button"
                                    onClick={() => selectBrand()}
                                    className={`rounded-xl border p-3 text-sm ${
                                        !value.brandId
                                            ? "border-black bg-black text-white"
                                            : "bg-gray-50"
                                    }`}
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
                                        className={`flex min-h-14 items-center justify-between gap-2 rounded-xl border p-3 text-left text-sm ${
                                            value.brandId === brand.id
                                                ? "border-black bg-black text-white"
                                                : "bg-gray-50 hover:border-gray-400"
                                        }`}
                                    >
                                        <div className="min-w-0">
                                            <div className="break-words font-medium">
                                                {brand.name}
                                            </div>

                                            {brand.nameEn && (
                                                <div className="mt-1 break-words text-xs opacity-60">
                                                    {brand.nameEn}
                                                </div>
                                            )}
                                        </div>

                                        {value.brandId === brand.id && (
                                            <Check
                                                size={16}
                                                className="shrink-0"
                                            />
                                        )}
                                    </button>
                                ))}
                            </div>

                            {filteredBrands.length === 0 && (
                                <p className="py-6 text-center text-sm text-gray-400">
                                    暂无匹配品牌
                                </p>
                            )}

                            <div className="mt-8 border-t pt-6">
                                <h3 className="font-semibold">
                                    商品搜索
                                </h3>

                                <p className="my-3 text-sm text-gray-500">
                                    搜索范围：
                                    {currentBrand?.name || "全部品牌"}
                                </p>

                                <div className="flex items-center gap-3 rounded-xl border bg-gray-50 px-4">
                                    <Search
                                        size={18}
                                        className="text-gray-400"
                                    />

                                    <input
                                        value={keyword}
                                        maxLength={100}
                                        onChange={e =>
                                            setKeyword(e.target.value)
                                        }
                                        onKeyDown={e => {
                                            if (e.key === "Enter") {
                                                confirm();
                                            }
                                        }}
                                        placeholder="输入商品名称"
                                        className="h-12 min-w-0 flex-1 bg-transparent text-base outline-none"
                                    />

                                    {keyword && (
                                        <button
                                            type="button"
                                            aria-label="清除关键词"
                                            onClick={() => setKeyword("")}
                                        >
                                            <X size={16} />
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>

                        <footer className="flex gap-3 border-t p-5 pb-[max(20px,env(safe-area-inset-bottom))]">
                            <button
                                type="button"
                                onClick={reset}
                                className="flex-1 rounded-xl border py-3.5 text-sm font-medium"
                            >
                                重置
                            </button>

                            <button
                                type="button"
                                onClick={confirm}
                                className="flex-[2] rounded-xl bg-black py-3.5 text-sm font-medium text-white"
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
