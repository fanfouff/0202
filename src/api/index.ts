/**
 * api/index.ts
 * Axios 实例封装
 * 
 * 核心职责：
 * 1. 每次请求自动附带 Cookie 请求头
 * 2. 每次响应自动提取并保存 Set-Cookie
 * 3. 统一错误处理
 */

import axios, {
  AxiosInstance,
  AxiosRequestConfig,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from "axios";
import { BASE_URL } from "@/constants/config";
import {
  getCookieHeader,
  parseSetCookieHeaders,
  saveCookies,
} from "@/utils/cookieHelper";

// 创建 Axios 实例
const api: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 15000, // 15 秒超时
  headers: {
    "Content-Type": "application/json",
  },
});

/**
 * 请求拦截器
 * 在每个请求发出前，自动从本地存储读取 Cookie 并附加到请求头
 */
api.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    try {
      const cookieStr = await getCookieHeader();
      if (cookieStr) {
        config.headers.set("Cookie", cookieStr);
      }
    } catch (error) {
      console.warn("[API] 读取 Cookie 失败:", error);
    }

    // 打印请求日志（开发调试用）
    console.log(`[API] ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

/**
 * 响应拦截器
 * 在每个响应返回后，自动提取 Set-Cookie 并保存到本地
 */
api.interceptors.response.use(
  async (response: AxiosResponse) => {
    try {
      // 从响应头提取 Set-Cookie
      const setCookie =
        response.headers["set-cookie"] || response.headers["Set-Cookie"];

      if (setCookie) {
        const cookies = parseSetCookieHeaders(setCookie);
        if (Object.keys(cookies).length > 0) {
          await saveCookies(cookies);
        }
      }
    } catch (error) {
      console.warn("[API] 解析 Cookie 失败:", error);
    }

    return response;
  },
  (error) => {
    // 统一错误处理
    if (error.response) {
      const status = error.response.status;
      const data = error.response.data;

      console.error(
        `[API] 错误 ${status}:`,
        data?.message || data?.error || "未知错误"
      );

      // 401 未授权 → 可能需要重新登录
      if (status === 401) {
        console.warn("[API] 身份验证失败，需要重新登录");
        // 这里后续可以触发跳转到登录页
      }
    } else if (error.request) {
      console.error("[API] 网络错误：服务器无响应，请检查网络连接");
    } else {
      console.error("[API] 请求配置错误:", error.message);
    }

    return Promise.reject(error);
  }
);

export default api;