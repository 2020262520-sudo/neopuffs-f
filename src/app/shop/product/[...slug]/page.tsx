import ProductListSec from "@/components/common/ProductListSec";
import BreadcrumbProduct from "@/components/product-page/BreadcrumbProduct";
import Header from "@/components/product-page/Header";
import Tabs from "@/components/product-page/Tabs";

import type { FlavorItem, Product } from "@/types/product.types";

import { getNewProducts, getProductById } from "@/utils/product";
import { notFound } from "next/navigation";

// 模拟数据开关
const USE_MOCK = false;

// 模拟属性数据
const mockFlavorData: FlavorItem[] = [
    {
        name: "属性 A",
        code: "A",
        state: true,
    },
    {
        name: "属性 B",
        code: "B",
        state: true,
    },
    {
        name: "属性 C",
        code: "C",
        state: true,
    },
    {
        name: "属性 D",
        code: "D",
        state: true,
    },
    {
        name: "属性 E",
        code: "E",
        state: true,
    },
    {
        name: "属性 F",
        code: "F",
        state: false,
    },
];

interface ProductPageProps {
    params: {
        slug: string[];
    };
}

export default async function ProductPage({
    params,
}: ProductPageProps) {

    const productId = params.slug?.[0];

    // 校验路由参数
    if (!productId) {
        notFound();
    }

    // 获取真实商品数据
    const originalProduct = await getProductById(productId);

    // 校验商品是否存在
    if (!originalProduct) {
        notFound();
    }

    // 仅覆盖需要测试的属性字段
    const productData: Product = {
        ...originalProduct,
        flavor: USE_MOCK
            ? mockFlavorData
            : originalProduct.flavor ?? [],
    };

    const newProducts = await getNewProducts();

    return (
        <main>
            <div className="max-w-frame mx-auto px-4 xl:px-0">

                <hr className="h-[1px] border-t-black/10 mb-5 sm:mb-6" />

                <BreadcrumbProduct
                    title={productData.title}
                />

                <section className="mb-11">
                    <Header data={productData} />
                </section>

                <Tabs productData={productData} />

            </div>

            <div className="mb-[50px] sm:mb-20">
                <ProductListSec
                    title="相关信息"
                    data={newProducts}
                />
            </div>
        </main>
    );
}