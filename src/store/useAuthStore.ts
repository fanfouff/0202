/**
 * store/useAuthStore.ts
 * 全局认证状态管理
 * 
 * 使用 Zustand：比 Redux 简洁 10 倍，不需要 Provider
 */

import { create } from "zustand";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { STORAGE_KEYS } from "@/constants/config";
import { User, login as apiLogin, selectUser as apiSelectUser, checkAuth } from "@/api/auth";
import { clearCookies } from "@/utils/cookieHelper";

// ==================== 类型定义 ====================

interface AuthState {
  /** 当前用户 */
  user: User | null;
  /** 伴侣信息 */
  partner: User | null;
  /** 是否已登录（密码验证通过） */
  isAuthenticated: boolean;
  /** 是否已选择身份 */
  isUserSelected: boolean;
  /** 加载状态 */
  isLoading: boolean;
  /** 错误消息 */
  error: string | null;

  // ── 操作方法 ──
  /** 密码登录 */
  login: (password: string) => Promise<boolean>;
  /** 选择身份 */
  selectUser: (userId: string) => Promise<boolean>;
  /** 检查登录态（App 启动时） */
  initialize: () => Promise<void>;
  /** 退出登录 */
  logout: () => Promise<void>;
  /** 清除错误 */
  clearError: () => void;
}

// ==================== Store 实现 ====================

export const useAuthStore = create<AuthState>((set, get) => ({
  // ── 初始状态 ──
  user: null,
  partner: null,
  isAuthenticated: false,
  isUserSelected: false,
  isLoading: true,
  error: null,

  // ── 密码登录 ──
  login: async (password: string) => {
    set({ isLoading: true, error: null });
    try {
      const result = await apiLogin(password);
      if (result.success) {
        set({ isAuthenticated: true, isLoading: false });
        return true;
      } else {
        set({ error: result.message || "密码错误", isLoading: false });
        return false;
      }
    } catch (error: any) {
      const message =
        error.response?.data?.message || "网络连接失败，请检查后端是否运行";
      set({ error: message, isLoading: false });
      return false;
    }
  },

  // ── 选择身份 ──
  selectUser: async (userId: string) => {
    set({ isLoading: true, error: null });
    try {
      const result = await apiSelectUser(userId);
      if (result.success) {
        // 保存用户信息到本地
        await AsyncStorage.setItem(
          STORAGE_KEYS.USER_PROFILE,
          JSON.stringify(result.user)
        );
        await AsyncStorage.setItem(
          STORAGE_KEYS.PARTNER_PROFILE,
          JSON.stringify(result.partner)
        );

        set({
          user: result.user,
          partner: result.partner,
          isUserSelected: true,
          isLoading: false,
        });
        return true;
      } else {
        set({ error: result.message || "选择身份失败", isLoading: false });
        return false;
      }
    } catch (error: any) {
      const message = error.response?.data?.message || "网络错误";
      set({ error: message, isLoading: false });
      return false;
    }
  },

  // ── 初始化（App 启动时检查登录态）──
  initialize: async () => {
    set({ isLoading: true });
    try {
      // 先从本地读取用户信息
      const userStr = await AsyncStorage.getItem(STORAGE_KEYS.USER_PROFILE);
      const partnerStr = await AsyncStorage.getItem(STORAGE_KEYS.PARTNER_PROFILE);

      if (userStr && partnerStr) {
        const user = JSON.parse(userStr);
        const partner = JSON.parse(partnerStr);

        // 再向后端确认 Cookie 是否仍然有效
        const authCheck = await checkAuth();

        if (authCheck.authenticated) {
          set({
            user,
            partner,
            isAuthenticated: true,
            isUserSelected: true,
            isLoading: false,
          });
          return;
        }
      }

      // Cookie 失效或没有本地数据，需要重新登录
      set({ isLoading: false });
    } catch (error) {
      console.warn("[Auth] 初始化检查失败，需要重新登录");
      set({ isLoading: false });
    }
  },

  // ── 退出登录 ──
  logout: async () => {
    await clearCookies();
    await AsyncStorage.multiRemove([
      STORAGE_KEYS.USER_PROFILE,
      STORAGE_KEYS.PARTNER_PROFILE,
    ]);
    set({
      user: null,
      partner: null,
      isAuthenticated: false,
      isUserSelected: false,
      error: null,
    });
  },

  // ── 清除错误 ──
  clearError: () => {
    set({ error: null });
  },
}));