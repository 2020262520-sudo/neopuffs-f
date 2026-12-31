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

// 获取个人信息
export function getProfileApi() {
    return request<UserInfo>("/users/me", {
        method: "GET",
        loading: false,
    });
}

// 修改用户名
export function updateUsernameApi(username: string) {
    return request<UserInfo>("/users/me/username", {
        method: "PATCH",
        body: { username },
        successMessage: "用户名修改成功",
    });
}

// 修改密码
export function changePasswordApi(
    oldPassword: string,
    newPassword: string,
) {
    return request<{ message: string }>("/users/me/password", {
        method: "PATCH",
        body: { oldPassword, newPassword },
        successMessage: "密码修改成功，请重新登录",
    });
}
