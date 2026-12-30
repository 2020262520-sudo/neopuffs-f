import { request } from "@/lib/request";

export interface RegisterParams {
    username: string;
    phone: string;
    password: string;
}

export interface LoginParams {
    phone: string;
    password: string;
}

export interface UserInfo {
    id: string;
    username: string;
    phone: string;
    role: "STANDARD" | "ADMIN";
}

export interface RegisterResponse {
    message: string;

    user: UserInfo & {
        createdAt: string;
        updatedAt: string;
    };
}

export interface LoginResponse {
    access_token: string;
    refresh_token: string;
    token_type: "Bearer";
    expires_in: number;
    user: UserInfo;
}

// 注册
export function registerApi(data: RegisterParams) {
    return request<RegisterResponse>("/api/users/register", {
        method: "POST",
        body: data,
        auth: false,
        loading: true,
        successMessage: "注册成功，欢迎加入 NeoPuffOne！",
    });
}

// 登录
export function loginApi(data: LoginParams) {
    return request<LoginResponse>("/api/users/login", {
        method: "POST",
        body: data,
        auth: false,
        loading: true,
    });
}
