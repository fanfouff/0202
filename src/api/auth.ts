/**
 * api/auth.ts
 * 登录 & 身份选择相关接口
 */

import api from "./index";

// ==================== 类型定义 ====================

/** 用户信息 */
export interface User {
  id: string;
  name: string;
  avatar: string;    // 头像 URL（相对路径）
  emoji?: string;    // 用户对应的 emoji
}

/** 登录响应 */
interface LoginResponse {
  success: boolean;
  message?: string;
}

/** 用户列表响应 */
interface UsersResponse {
  users: User[];
}

/** 身份选择响应 */
interface SelectUserResponse {
  success: boolean;
  user: User;
  partner: User;
  message?: string;
}

// ==================== 接口函数 ====================

/**
 * 验证站点密码
 * @param password 密码（20260202）
 */
export async function login(password: string): Promise<LoginResponse> {
  const response = await api.post<LoginResponse>("/api/login", { password });
  return response.data;
}

/**
 * 获取用户列表
 * 登录成功后调用，显示可选择的身份
 */
export async function getUsers(): Promise<User[]> {
  const response = await api.get<UsersResponse>("/api/users");
  return response.data.users || [];
}

/**
 * 选择身份
 * @param userId 用户 ID
 */
export async function selectUser(userId: string): Promise<SelectUserResponse> {
  const response = await api.post<SelectUserResponse>("/api/select-user", {
    userId,
  });
  return response.data;
}

/**
 * 检查当前登录状态
 * 用于 App 启动时判断是否需要重新登录
 */
export async function checkAuth(): Promise<{
  authenticated: boolean;
  user?: User;
}> {
  try {
    const response = await api.get("/api/check-auth");
    return { authenticated: true, user: response.data.user };
  } catch {
    return { authenticated: false };
  }
}