import type { LoginResponse } from "@/api/user";

const AUTH_KEY = "neopuff_auth";

// 保存登录信息
export function saveAuth(data: LoginResponse, remember: boolean) {
    clearAuth();

    const storage = remember ? localStorage : sessionStorage;

    storage.setItem(
        AUTH_KEY,
        JSON.stringify({
            ...data,
            expiresAt: Date.now() + data.expires_in * 1000,
        }),
    );
}

// 获取登录信息
export function getAuth() {
    if (typeof window === "undefined") {
        return null;
    }

    const value =
        localStorage.getItem(AUTH_KEY) || sessionStorage.getItem(AUTH_KEY);

    if (!value) return null;

    try {
        const auth = JSON.parse(value) as LoginResponse & {
            expiresAt: number;
        };

        if (Date.now() >= auth.expiresAt) {
            clearAuth();
            return null;
        }

        return auth;
    } catch {
        clearAuth();
        return null;
    }
}

// 获取 Access Token
export function getAccessToken() {
    return getAuth()?.access_token || null;
}

// 获取用户信息
export function getUserInfo() {
    return getAuth()?.user || null;
}

// 判断是否登录
export function isLoggedIn() {
    return Boolean(getAccessToken());
}

// 退出登录
export function clearAuth() {
    if (typeof window === "undefined") return;

    localStorage.removeItem(AUTH_KEY);
    sessionStorage.removeItem(AUTH_KEY);
}
