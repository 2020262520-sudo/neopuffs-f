let redirectingToLogin = false;

interface RequestOptions extends Omit<RequestInit, "body"> {
    body?: unknown;
    loading?: boolean;
    showError?: boolean;
    successMessage?: string;
    auth?: boolean;
    timeout?: number;
    params?: Record<string, unknown>;
}

type ApiOptions = Omit<RequestOptions, "method" | "body">;

// 判断是否在浏览器环境
const isClient = typeof window !== "undefined";

// 统一处理请求地址
function resolveUrl(url: string, params?: Record<string, unknown>): string {
    const path = url.startsWith("/") ? url : `/${url}`;

    const backendPath = path.replace(/^\/api(?=\/|$)/, "");

    const baseUrl = isClient
        ? `/api${backendPath}`
        : `${(process.env.API_BASE_URL || "http://127.0.0.1:3001").replace(
              /\/+$/,
              "",
          )}${backendPath}`;

    if (!params) return baseUrl;

    const searchParams = new URLSearchParams();

    Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
            searchParams.append(key, String(value));
        }
    });

    const query = searchParams.toString();

    if (!query) return baseUrl;

    return `${baseUrl}${baseUrl.includes("?") ? "&" : "?"}${query}`;
}

// 全局请求
export async function request<T = any>(
    url: string,
    options: RequestOptions = {},
): Promise<T> {
    const {
        body,
        params,
        loading = true,
        showError = true,
        successMessage,
        auth = true,
        timeout = 15000,
        headers: customHeaders,
        signal: externalSignal,
        ...fetchOptions
    } = options;
    // 只有浏览器环境才加载客户端模块
    const feedback = isClient ? await import("@/lib/feedback") : null;

    const authModule = isClient && auth ? await import("@/lib/auth") : null;

    const controller = new AbortController();

    let timedOut = false;

    const abortRequest = () => controller.abort();

    const timer = setTimeout(() => {
        timedOut = true;
        controller.abort();
    }, timeout);

    if (externalSignal?.aborted) {
        controller.abort();
    } else {
        externalSignal?.addEventListener("abort", abortRequest, { once: true });
    }

    if (loading) {
        feedback?.showLoading();
    }

    try {
        const headers = new Headers(customHeaders);

        headers.set("Accept", "application/json");

        const isFormData =
            typeof FormData !== "undefined" && body instanceof FormData;

        if (body !== undefined && !isFormData) {
            headers.set("Content-Type", "application/json");
        }

        // 客户端自动携带 Token
        const token = authModule?.getAccessToken();

        if (token) {
            headers.set("Authorization", `Bearer ${token}`);
        }
        const requestUrl = resolveUrl(url, params);

        const response = await fetch(resolveUrl(url, params), {
            cache: "no-store",
            ...fetchOptions,
            headers,
            signal: controller.signal,
            body:
                body === undefined
                    ? undefined
                    : isFormData
                      ? body
                      : JSON.stringify(body),
        });

        const text = await response.text();

        let result: any = null;

        if (text) {
            try {
                result = JSON.parse(text);
            } catch {
                result = text;
            }
        }

        // 登录状态失效
        if (response.status === 401 && authModule) {
            const currentToken = authModule.getAccessToken();

            // 避免旧请求清除刚刚更新的登录状态
            if (currentToken && currentToken !== token) {
                throw new Error("登录状态已更新，请重试");
            }

            authModule.clearAuth();

            if (
                !redirectingToLogin &&
                !["/user/login", "/user/register"].includes(
                    window.location.pathname
                )
            ) {
                redirectingToLogin = true;

                const next =
                    window.location.pathname +
                    window.location.search;

                window.location.replace(
                    "/user/login?next=" + encodeURIComponent(next)
                );
            }

            throw new Error("登录状态已失效，请重新登录");
        }

        // 请求失败
        if (!response.ok) {
            const message = Array.isArray(result?.message)
                ? result.message.join("，")
                : result?.message;

            throw new Error(
                typeof message === "string"
                    ? message
                    : `请求失败 (${response.status})`,
            );
        }

        // 客户端成功提示
        if (successMessage) {
            feedback?.toast.success(successMessage);
        }

        return result as T;
    } catch (error) {
        if (externalSignal?.aborted && !timedOut) {
            throw error;
        }

        let message = "请求失败，请稍后重试";

        if (timedOut) {
            message = "请求超时，请稍后重试";
        } else if (error instanceof TypeError) {
            message = "网络连接异常，请检查网络";
        } else if (error instanceof Error) {
            message = error.message;
        }

        if (showError) {
            feedback?.toast.error(message);
        }

        throw new Error(message);
    } finally {
        clearTimeout(timer);

        externalSignal?.removeEventListener("abort", abortRequest);

        if (loading) {
            feedback?.hideLoading();
        }
    }
}

// 兼容原有 API 调用方式
export const api = {
    get<T = any>(url: string, options: ApiOptions = {}): Promise<T> {
        return request<T>(url, {
            ...options,
            method: "GET",
        });
    },

    post<T = any>(
        url: string,
        data?: unknown,
        options: ApiOptions = {},
    ): Promise<T> {
        return request<T>(url, {
            ...options,
            method: "POST",
            body: data,
        });
    },

    put<T = any>(
        url: string,
        data?: unknown,
        options: ApiOptions = {},
    ): Promise<T> {
        return request<T>(url, {
            ...options,
            method: "PUT",
            body: data,
        });
    },

    patch<T = any>(
        url: string,
        data?: unknown,
        options: ApiOptions = {},
    ): Promise<T> {
        return request<T>(url, {
            ...options,
            method: "PATCH",
            body: data,
        });
    },

    delete<T = any>(url: string, options: ApiOptions = {}): Promise<T> {
        return request<T>(url, {
            ...options,
            method: "DELETE",
        });
    },
};

export default api;
