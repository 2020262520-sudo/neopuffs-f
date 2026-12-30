"use client";

import React, { useState } from "react";
import CartCounter from "@/components/ui/CartCounter";
import AddToCartBtn from "./AddToCartBtn";
import { Product } from "@/types/product.types";

const AddToCardSection = ({ data }: { data: Product }) => {
  const [quantity, setQuantity] = useState<number>(1);

  return (
    <>
      {/* 移动端底部背景层 */}
      <div
        aria-hidden="true"
        className="
                    fixed
                    bottom-0
                    left-0
                    right-0
                    h-[calc(96px+env(safe-area-inset-bottom,0px))]
                    bg-white
                    z-[89]
                    pointer-events-none
                    md:hidden
                "
      />

      {/* 原有操作区域 */}
      <div
        className="
                    fixed
                    md:relative
                    left-0
                    right-0
                    bottom-[calc(96px+env(safe-area-inset-bottom,0px))]
                    md:bottom-auto
                    z-[90]
                    w-full
                    bg-white
                    border-t
                    border-black/[0.06]
                    md:border-none
                    px-4
                    py-3
                    md:p-0
                "
      >
        <div
          className="
                        max-w-frame
                        mx-auto
                        w-full
                        flex
                        items-center
                        justify-between
                        gap-4
                    "
        >
          <div className="shrink-0">
            <CartCounter
              onAdd={setQuantity}
              onRemove={setQuantity}
            />
          </div>

          <div className="flex-1 min-w-0">
            <AddToCartBtn
              data={{ ...data, quantity }}
            />
          </div>
        </div>
      </div>
    </>
  );
};

export default AddToCardSection;