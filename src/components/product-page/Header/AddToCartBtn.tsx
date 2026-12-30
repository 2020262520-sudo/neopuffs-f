"use client";

import React, { useEffect, useRef, useState } from "react";
import { ShoppingBag, Check } from "lucide-react";

import { addToCart } from "@/lib/features/carts/cartsSlice";
import { useAppDispatch, useAppSelector } from "@/lib/hooks/redux";
import { cn } from "@/lib/utils";

import type { RootState } from "@/lib/store";
import type { Product } from "@/types/product.types";

interface AddToCartBtnProps {
  data: Product & {
    quantity: number;
  };
}

const AddToCartBtn = ({ data }: AddToCartBtnProps) => {
  const dispatch = useAppDispatch();

  const { sizeSelection, flavorSelection } = useAppSelector(
    (state: RootState) => state.products
  );

  const [added, setAdded] = useState(false);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(
    null
  );

  // 当前商品是否存在口味选项
  const hasFlavor =
    Array.isArray(data.flavor) &&
    data.flavor.some(
      (item) =>
        typeof item?.name === "string" &&
        item.name.trim().length > 0
    );

  // 校验当前选择的口味是否属于当前商品
  const selectedFlavor = Array.isArray(data.flavor)
    ? data.flavor.find(
      (item) =>
        item?.name?.trim() === flavorSelection?.name?.trim() &&
        Boolean(item?.name?.trim()) &&
        item.state !== false
    )
    : undefined;

  // 是否需要选择口味
  const needFlavorSelection = hasFlavor && !selectedFlavor;

  // 校验商品数量
  const invalidQuantity =
    !Number.isInteger(data.quantity) || data.quantity < 1;

  // 按钮禁用状态
  const disabled =
    needFlavorSelection ||
    invalidQuantity ||
    added;

  // 清除定时器
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  // 添加到购物车
  const handleAddToCart = () => {
    if (disabled) {
      return;
    }

    dispatch(
      addToCart({
        id: data.id,
        name: data.title,
        srcUrl: data.srcUrl,
        price: data.price,

        attributes: [
          sizeSelection,
          selectedFlavor?.name?.trim() ?? "",
        ],

        discount: data.discount,
        quantity: data.quantity,
      })
    );

    setAdded(true);

    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    timerRef.current = setTimeout(() => {
      setAdded(false);
    }, 1500);
  };

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={handleAddToCart}
      className={cn(
        "relative flex items-center justify-center gap-2",
        "w-full ml-3 sm:ml-5",
        "rounded-full h-11 md:h-[52px]",
        "text-sm sm:text-base font-medium",
        "transition-all duration-300",

        disabled && !added
          ? "bg-[#EEEEEE] text-[#999999] cursor-not-allowed"
          : "bg-[#0B101A] text-white",

        !disabled &&
        "hover:bg-black/80 active:scale-[0.98]",

        added && "bg-[#0B101A] text-white"
      )}
    >
      {added ? (
        <>
          <Check size={18} />
          已加入购物车
        </>
      ) : needFlavorSelection ? (
        <span>请先选择口味</span>
      ) : invalidQuantity ? (
        <span>请选择有效数量</span>
      ) : (
        <>
          <ShoppingBag size={18} />
          加入购物车
        </>
      )}

      <span className="sr-only" aria-live="polite">
        {added ? "已成功加入购物车" : ""}
      </span>
    </button>
  );
};

export default AddToCartBtn;