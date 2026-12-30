"use client";

import React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface ProductAttributesProps {
    title?: string;
    values: string[];
    currentValue?: string;
    disabledValues?: string[];
    onChange?: (value: string) => void;
}

const ProductAttributes = ({
    title = "产品属性",
    values,
    currentValue,
    disabledValues = [],
    onChange,
}: ProductAttributesProps) => {
    if (values.length === 0) {
        return null;
    }

    return (
        <section className="w-full py-5 border-y border-black/10">

            {/* 标题 */}
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-bold text-[#0B101A]">
                    {title}
                </h3>

                <span className="text-[10px] tracking-[2px] text-[#999999]">
                    ATTRIBUTES
                </span>
            </div>

            {/* 当前选择 */}
            <div className="flex items-center gap-2 mb-4">
                <span
                    className={cn(
                        "w-1.5 h-1.5 rounded-full transition-colors",
                        currentValue
                            ? "bg-[#0B101A]"
                            : "bg-gray-300"
                    )}
                />

                <span className="text-sm text-[#808080]">
                    当前选择：
                </span>

                <span className="text-sm font-medium text-[#0B101A]">
                    {currentValue || "请选择"}
                </span>
            </div>

            {/* 属性列表 */}
            <div
                className="flex flex-wrap gap-2.5"
                role="group"
                aria-label={title}
            >
                {values.map((value) => {
                    const active = currentValue === value;

                    const disabled = disabledValues.includes(value);

                    return (
                        <button
                            key={value}
                            type="button"
                            disabled={disabled}
                            aria-pressed={active}
                            onClick={() => onChange?.(value)}
                            className={cn(
                                "relative",
                                "inline-flex items-center justify-center",
                                "gap-2 min-h-[42px] px-4 py-2",
                                "rounded-xl border",
                                "text-sm font-medium",
                                "transition-all duration-200",
                                "select-none",
                                "focus-visible:outline-none",
                                "focus-visible:ring-2",
                                "focus-visible:ring-black/30",
                                "focus-visible:ring-offset-2",

                                active
                                    ? "bg-[#0B101A] text-white border-[#0B101A] shadow-sm"
                                    : "bg-[#F3F2F2] text-[#0B101A] border-transparent",

                                !disabled &&
                                "cursor-pointer hover:border-[#0B101A]/40 active:scale-95",

                                disabled &&
                                "opacity-40 cursor-not-allowed line-through"
                            )}
                        >
                            {active && !disabled && (
                                <Check
                                    size={14}
                                    strokeWidth={2.5}
                                />
                            )}

                            <span>{value}</span>
                        </button>
                    );
                })}
            </div>
        </section>
    );
};

export default ProductAttributes;