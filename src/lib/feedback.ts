"use client";

import { useSyncExternalStore } from "react";

export type ToastType = "success" | "error" | "info";

interface ToastItem {
    id: number;
    type: ToastType;
    message: string;
}

interface FeedbackState {
    pendingCount: number;
    toasts: ToastItem[];
}

const initialState: FeedbackState = {
    pendingCount: 0,
    toasts: [],
};

let state: FeedbackState = initialState;
let toastId = 0;

const listeners = new Set<() => void>();

function update(nextState: FeedbackState) {
    state = nextState;

    listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
    listeners.add(listener);

    return () => {
        listeners.delete(listener);
    };
}

export function useFeedback() {
    return useSyncExternalStore(
        subscribe,
        () => state,
        () => initialState,
    );
}

// 开启 Loading
export function showLoading() {
    update({
        ...state,
        pendingCount: state.pendingCount + 1,
    });
}

// 关闭 Loading
export function hideLoading() {
    update({
        ...state,
        pendingCount: Math.max(0, state.pendingCount - 1),
    });
}

// 删除提示
export function removeToast(id: number) {
    update({
        ...state,
        toasts: state.toasts.filter((item) => item.id !== id),
    });
}

// 显示提示
export function showToast(
    message: string,
    type: ToastType = "info",
    duration = 3000,
) {
    const id = ++toastId;

    update({
        ...state,
        toasts: [
            ...state.toasts,
            {
                id,
                type,
                message,
            },
        ],
    });

    setTimeout(() => {
        removeToast(id);
    }, duration);
}

export const toast = {
    success: (message: string) => showToast(message, "success"),

    error: (message: string) => showToast(message, "error"),

    info: (message: string) => showToast(message, "info"),
};
