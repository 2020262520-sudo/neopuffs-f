import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";

// 口味类型
export type FlavorItem = {
    name: string;
    code?: string;
    state?: boolean;
    flavor?: string;
    value?: string;
};

// 商品选择状态
interface ProductsState {
    flavorSelection: FlavorItem | null;
    sizeSelection: string;
}

// 初始化状态
const initialState: ProductsState = {
    flavorSelection: null,
    sizeSelection: "常规版",
};

export const productsSlice = createSlice({
    name: "products",

    initialState,

    reducers: {
        // 设置当前口味
        setFlavorSelection: (
            state,
            action: PayloadAction<FlavorItem | null>,
        ) => {
            state.flavorSelection = action.payload;
        },

        // 清空口味选择
        clearFlavorSelection: (state) => {
            state.flavorSelection = null;
        },

        // 设置商品版本
        setSizeSelection: (state, action: PayloadAction<string>) => {
            state.sizeSelection = action.payload;
        },

        // 重置商品选择状态
        resetProductSelection: () => initialState,
    },
});

export const {
    setFlavorSelection,
    clearFlavorSelection,
    setSizeSelection,
    resetProductSelection,
} = productsSlice.actions;

export default productsSlice.reducer;
