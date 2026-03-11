/**
 * cookieHelper.ts
 * 处理 Cookie 的解析、序列化和存储
 * 
 * 为什么需要手动管理 Cookie？
 * 浏览器会自动处理 Cookie，但 React Native 不会。
 * 我们的后端用 forever_auth 和 forever_user 两个 Cookie 做身份验证，
 * 所以需要手动从响应头提取 Cookie，存到本地，
 * 每次请求时手动放到请求头里。
 */

import AsyncStorage from "@react-native-async-storage/async-storage";
import { STORAGE_KEYS } from "@/constants/config";

// Cookie 键值对类型
export type CookieMap = Record<string, string>;

/**
 * 从 Set-Cookie 响应头中提取所有 Cookie
 * 
 * 示例输入: "forever_auth=abc123; Path=/; HttpOnly, forever_user=xiaoming; Path=/"
 * 示例输出: { forever_auth: "abc123", forever_user: "xiaoming" }
 */
export function parseSetCookieHeaders(
  setCookieHeader: string | string[] | undefined
): CookieMap {
  const cookies: CookieMap = {};

  if (!setCookieHeader) return cookies;

  // 可能是字符串或数组
  const headers = Array.isArray(setCookieHeader)
    ? setCookieHeader
    : [setCookieHeader];

  for (const header of headers) {
    // 每个 Set-Cookie 可能包含多个 cookie，用逗号分隔
    // 但要小心日期中的逗号（如 "Expires=Thu, 01 Jan 2026"）
    // 简单处理：按分号拆分，只取第一段（即 key=value）
    const parts = header.split(",");

    for (const part of parts) {
      const cookiePart = part.trim().split(";")[0]; // 只取 key=value 部分
      const equalIndex = cookiePart.indexOf("=");

      if (equalIndex > 0) {
        const key = cookiePart.substring(0, equalIndex).trim();
        const value = cookiePart.substring(equalIndex + 1).trim();

        // 只保留我们关心的 Cookie，忽略 Path、Domain 等属性
        if (!["path", "domain", "expires", "max-age", "httponly", "secure", "samesite"]
          .includes(key.toLowerCase())) {
          cookies[key] = value;
        }
      }
    }
  }

  return cookies;
}

/**
 * 将 Cookie 对象序列化为请求头格式
 * 
 * 示例输入: { forever_auth: "abc123", forever_user: "xiaoming" }
 * 示例输出: "forever_auth=abc123; forever_user=xiaoming"
 */
export function serializeCookies(cookies: CookieMap): string {
  return Object.entries(cookies)
    .map(([key, value]) => `${key}=${value}`)
    .join("; ");
}

/**
 * 将 Cookie 持久化到本地存储
 */
export async function saveCookies(cookies: CookieMap): Promise<void> {
  try {
    // 先读取已有的 Cookie，合并新的（这样不会丢失之前的 Cookie）
    const existing = await loadCookies();
    const merged = { ...existing, ...cookies };
    const jsonStr = JSON.stringify(merged);
    await AsyncStorage.setItem(STORAGE_KEYS.COOKIE_STRING, jsonStr);
    console.log("[Cookie] 已保存:", Object.keys(merged).join(", "));
  } catch (error) {
    console.error("[Cookie] 保存失败:", error);
  }
}

/**
 * 从本地存储读取 Cookie
 */
export async function loadCookies(): Promise<CookieMap> {
  try {
    const jsonStr = await AsyncStorage.getItem(STORAGE_KEYS.COOKIE_STRING);
    if (jsonStr) {
      return JSON.parse(jsonStr);
    }
  } catch (error) {
    console.error("[Cookie] 读取失败:", error);
  }
  return {};
}

/**
 * 清除所有 Cookie（退出登录时使用）
 */
export async function clearCookies(): Promise<void> {
  try {
    await AsyncStorage.removeItem(STORAGE_KEYS.COOKIE_STRING);
    console.log("[Cookie] 已清除");
  } catch (error) {
    console.error("[Cookie] 清除失败:", error);
  }
}

/**
 * 获取可以直接放入请求头的 Cookie 字符串
 */
export async function getCookieHeader(): Promise<string> {
  const cookies = await loadCookies();
  return serializeCookies(cookies);
}