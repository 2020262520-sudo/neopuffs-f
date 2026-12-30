"use client";

import React, {
  useMemo,
  useCallback,
  useEffect,
} from "react";

import ProductAttributes from "@/components/product-page/ProductAttributes";

import {
  useAppDispatch,
  useAppSelector,
} from "@/lib/hooks/redux";

import {
  setFlavorSelection,
  clearFlavorSelection,
} from "@/lib/features/products/productsSlice";

import type { FlavorItem } from "@/lib/features/products/productsSlice";
import type { RootState } from "@/lib/store";
import type { Product } from "@/types/product.types";

interface FlavorSelectionProps {
  data: Product;
}

const FlavorSelection = ({
  data,
}: FlavorSelectionProps) => {

  const dispatch = useAppDispatch();

  // 获取 Redux 中当前选择的口味
  const { flavorSelection } = useAppSelector(
    (state: RootState) => state.products
  );

  // 切换商品时，清除上一个商品的口味选择
  useEffect(() => {
    dispatch(clearFlavorSelection());
  }, [data.id, dispatch]);

  // 校验、清洗、去重接口数据
  const flavorData = useMemo<FlavorItem[]>(() => {
    if (!Array.isArray(data.flavor)) {
      return [];
    }

    const flavorMap = new Map<string, FlavorItem>();

    data.flavor.forEach((item) => {
      if (
        !item ||
        typeof item !== "object" ||
        typeof item.name !== "string"
      ) {
        return;
      }

      const name = item.name.trim();

      if (!name) {
        return;
      }

      // 根据名称去重
      if (flavorMap.has(name)) {
        return;
      }

      flavorMap.set(name, {
        ...item,
        name,
      });
    });

    return Array.from(flavorMap.values());

  }, [data.flavor]);

  // 获取所有口味名称
  const flavorNames = useMemo(() => {
    return flavorData.map((item) => item.name);
  }, [flavorData]);

  // 获取不可用的口味
  const disabledValues = useMemo(() => {
    return flavorData
      .filter((item) => item.state === false)
      .map((item) => item.name);
  }, [flavorData]);

  // 校验当前选择是否有效
  const currentValue = useMemo(() => {

    const name = flavorSelection?.name?.trim();

    if (!name) {
      return undefined;
    }

    const selected = flavorData.find(
      (item) =>
        item.name === name &&
        item.state !== false
    );

    return selected?.name;

  }, [flavorData, flavorSelection?.name]);

  // 当前选择失效时清除 Redux 状态
  useEffect(() => {
    if (flavorSelection && !currentValue) {
      dispatch(clearFlavorSelection());
    }
  }, [flavorSelection, currentValue, dispatch]);

  // 点击选择口味
  const handleFlavorChange = useCallback(
    (name: string) => {

      const selected = flavorData.find(
        (item) => item.name === name
      );

      // 数据不存在或者不可用
      if (!selected || selected.state === false) {
        return;
      }

      // 保存完整的口味对象到 Redux
      dispatch(setFlavorSelection(selected));

    },
    [flavorData, dispatch]
  );

  // 没有口味数据时不渲染
  if (flavorData.length === 0) {
    return null;
  }

  return (
    <div className="w-full">
      <ProductAttributes
        title="口味信息"
        values={flavorNames}
        currentValue={currentValue}
        disabledValues={disabledValues}
        onChange={handleFlavorChange}
      />
    </div>
  );
};

export default FlavorSelection;