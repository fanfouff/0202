/**
 * socket/SocketManager.ts
 * WebSocket 单例连接管理器
 * 
 * 核心设计思路：
 * 1. 全局单例：整个 App 只维护一个 WebSocket 连接
 * 2. 自动重连：断线后自动重连，最多尝试 10 次
 * 3. 心跳保活：每 30 秒发送心跳，防止被服务器断开
 * 4. 事件订阅：组件可以订阅/取消订阅特定事件
 * 5. Cookie 认证：连接时自动附带身份 Cookie
 */

import { WS_URL } from "@/constants/config";
import { loadCookies, serializeCookies } from "@/utils/cookieHelper";
import { WS_EVENTS } from "./events";

// ==================== 类型定义 ====================

/** WebSocket 消息格式（与后端约定） */
export interface WSMessage {
  type: string;        // 事件类型
  data?: any;          // 消息数据
  userId?: string;     // 发送者 ID
  timestamp?: number;  // 时间戳
}

/** 事件监听器函数类型 */
type EventListener = (data: any) => void;

/** 连接状态 */
export type ConnectionState = "connecting" | "connected" | "disconnected" | "reconnecting";

/** 连接状态变化监听器 */
type StateListener = (state: ConnectionState) => void;

// ==================== 管理器类 ====================

class SocketManager {
  /** WebSocket 实例 */
  private ws: WebSocket | null = null;

  /** 事件监听器集合：一个事件可以有多个监听器 */
  private listeners: Map<string, Set<EventListener>> = new Map();

  /** 连接状态监听器 */
  private stateListeners: Set<StateListener> = new Set();

  /** 当前连接状态 */
  private _state: ConnectionState = "disconnected";

  /** 心跳定时器 */
  private heartbeatTimer: ReturnType<typeof setInterval> | null = null;

  /** 重连定时器 */
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;

  /** 当前重连次数 */
  private reconnectAttempts: number = 0;

  /** 最大重连次数 */
  private readonly MAX_RECONNECT_ATTEMPTS = 10;

  /** 心跳间隔（毫秒） */
  private readonly HEARTBEAT_INTERVAL = 30000;

  /** 是否主动断开（区分主动关闭和异常断线） */
  private intentionalClose: boolean = false;

  /** 当前用户 ID（连接后设置） */
  private currentUserId: string = "";

  // ==================== 连接状态管理 ====================

  /** 获取当前连接状态 */
  get state(): ConnectionState {
    return this._state;
  }

  /** 是否已连接 */
  get isConnected(): boolean {
    return this._state === "connected";
  }

  /** 更新并广播连接状态 */
  private setState(newState: ConnectionState): void {
    this._state = newState;
    this.stateListeners.forEach((listener) => {
      try {
        listener(newState);
      } catch (error) {
        console.error("[WS] 状态监听器执行出错:", error);
      }
    });
  }

  /** 订阅连接状态变化 */
  onStateChange(listener: StateListener): () => void {
    this.stateListeners.add(listener);
    // 返回取消订阅函数
    return () => {
      this.stateListeners.delete(listener);
    };
  }

  // ==================== 连接管理 ====================

  /**
   * 建立 WebSocket 连接
   * @param userId 当前用户 ID
   */
  async connect(userId: string): Promise<void> {
    // 如果已经连接，先断开
    if (this.ws) {
      this.disconnect();
    }

    this.currentUserId = userId;
    this.intentionalClose = false;
    this.setState("connecting");

    try {
      // 读取本地 Cookie 用于认证
      const cookies = await loadCookies();
      const cookieStr = serializeCookies(cookies);

      // 构建带认证信息的 WebSocket URL
      // 方式一：通过 URL 参数传递（兼容性更好）
      const wsUrl = `${WS_URL}?userId=${userId}&cookie=${encodeURIComponent(cookieStr)}`;

      console.log("[WS] 正在连接:", WS_URL);

      // 创建 WebSocket 连接
      // React Native 原生支持 WebSocket API
      this.ws = new WebSocket(wsUrl);

      // ── 连接成功 ──
      this.ws.onopen = () => {
        console.log("[WS] ✅ 连接成功");
        this.setState("connected");
        this.reconnectAttempts = 0;
        this.startHeartbeat();

        // 通知服务器用户上线
        this.send({
          type: WS_EVENTS.USER_ONLINE,
          userId: userId,
        });
      };

      // ── 收到消息 ──
      this.ws.onmessage = (event: WebSocketMessageEvent) => {
        try {
          const message: WSMessage = JSON.parse(event.data);
          this.handleMessage(message);
        } catch (error) {
          console.warn("[WS] 消息解析失败:", event.data);
        }
      };

      // ── 连接出错 ──
      this.ws.onerror = (error: Event) => {
        console.error("[WS] ❌ 连接错误:", error);
        this.setState("disconnected");
      };

      // ── 连接关闭 ──
      this.ws.onclose = (event: WebSocketCloseEvent) => {
        console.log(`[WS] 连接关闭 (code: ${event.code}, reason: ${event.reason})`);
        this.stopHeartbeat();
        this.setState("disconnected");

        // 如果不是主动断开，尝试重连
        if (!this.intentionalClose) {
          this.scheduleReconnect();
        }
      };
    } catch (error) {
      console.error("[WS] 连接创建失败:", error);
      this.setState("disconnected");
      this.scheduleReconnect();
    }
  }

  /**
   * 主动断开连接
   */
  disconnect(): void {
    this.intentionalClose = true;
    this.stopHeartbeat();
    this.clearReconnectTimer();

    if (this.ws) {
      // 通知服务器用户下线
      this.send({
        type: WS_EVENTS.USER_OFFLINE,
        userId: this.currentUserId,
      });

      this.ws.close(1000, "用户主动断开");
      this.ws = null;
    }

    this.setState("disconnected");
    console.log("[WS] 已主动断开");
  }

  // ==================== 消息收发 ====================

  /**
   * 发送消息
   */
  send(message: WSMessage): void {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      console.warn("[WS] 无法发送：连接未就绪");
      return;
    }

    const payload = JSON.stringify({
      ...message,
      userId: message.userId || this.currentUserId,
      timestamp: message.timestamp || Date.now(),
    });

    this.ws.send(payload);
  }

  /**
   * 处理收到的消息，分发给对应的监听器
   */
  private handleMessage(message: WSMessage): void {
    const { type, data } = message;

    // 心跳回复不打日志
    if (type !== WS_EVENTS.HEARTBEAT) {
      console.log("[WS] 收到消息:", type);
    }

    // 查找并调用该事件类型的所有监听器
    const eventListeners = this.listeners.get(type);
    if (eventListeners) {
      eventListeners.forEach((listener) => {
        try {
          listener(data || message);
        } catch (error) {
          console.error(`[WS] 监听器执行出错 (${type}):`, error);
        }
      });
    }

    // 同时触发通配符监听器（监听所有消息）
    const wildcardListeners = this.listeners.get("*");
    if (wildcardListeners) {
      wildcardListeners.forEach((listener) => {
        try {
          listener(message);
        } catch (error) {
          console.error("[WS] 通配符监听器出错:", error);
        }
      });
    }
  }

  // ==================== 事件订阅 ====================

  /**
   * 订阅某个事件
   * @param event 事件名称
   * @param listener 监听器函数
   * @returns 取消订阅的函数（在组件卸载时调用）
   * 
   * 使用示例：
   * ```
   * useEffect(() => {
   *   const unsubscribe = socketManager.on('chat:message', (data) => {
   *     console.log('收到消息:', data);
   *   });
   *   return unsubscribe; // 组件卸载时自动取消订阅
   * }, []);
   * ```
   */
  on(event: string, listener: EventListener): () => void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(listener);

    // 返回取消订阅函数
    return () => {
      this.off(event, listener);
    };
  }

  /**
   * 取消订阅
   */
  off(event: string, listener: EventListener): void {
    const eventListeners = this.listeners.get(event);
    if (eventListeners) {
      eventListeners.delete(listener);
      // 如果该事件没有监听器了，清理 Map
      if (eventListeners.size === 0) {
        this.listeners.delete(event);
      }
    }
  }

  /**
   * 一次性监听（收到一次后自动取消）
   */
  once(event: string, listener: EventListener): () => void {
    const wrappedListener: EventListener = (data) => {
      this.off(event, wrappedListener);
      listener(data);
    };
    return this.on(event, wrappedListener);
  }

  // ==================== 心跳保活 ====================

  /** 开始心跳 */
  private startHeartbeat(): void {
    this.stopHeartbeat();
    this.heartbeatTimer = setInterval(() => {
      this.send({
        type: WS_EVENTS.HEARTBEAT,
        data: { ping: Date.now() },
      });
    }, this.HEARTBEAT_INTERVAL);
  }

  /** 停止心跳 */
  private stopHeartbeat(): void {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
  }

  // ==================== 自动重连 ====================

  /** 计划重连 */
  private scheduleReconnect(): void {
    if (this.reconnectAttempts >= this.MAX_RECONNECT_ATTEMPTS) {
      console.error("[WS] 已达到最大重连次数，停止重连");
      return;
    }

    this.reconnectAttempts++;
    this.setState("reconnecting");

    // 指数退避：1s, 2s, 4s, 8s, 16s... 最大 30s
    const delay = Math.min(
      1000 * Math.pow(2, this.reconnectAttempts - 1),
      30000
    );

    console.log(
      `[WS] 将在 ${delay / 1000} 秒后第 ${this.reconnectAttempts} 次重连...`
    );

    this.reconnectTimer = setTimeout(() => {
      if (this.currentUserId) {
        this.connect(this.currentUserId);
      }
    }, delay);
  }

  /** 清除重连定时器 */
  private clearReconnectTimer(): void {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
  }

  // ==================== 便捷方法 ====================

  /** 发送聊天消息 */
  sendChatMessage(content: string, msgType: "text" | "voice" | "image" = "text"): void {
    this.send({
      type: WS_EVENTS.CHAT_MESSAGE,
      data: { content, msgType },
    });
  }

  /** 发送 "想你了" */
  sendMissYou(): void {
    this.send({
      type: WS_EVENTS.MISS_YOU,
      data: { emoji: "💕" },
    });
  }

  /** 发送同屏脚印 */
  sendFootprint(x: number, y: number): void {
    this.send({
      type: WS_EVENTS.FOOTPRINT,
      data: { x, y },
    });
  }

  /** 发送观影同步事件 */
  sendCinemaAction(
    action: "play" | "pause" | "seek",
    position: number
  ): void {
    const eventMap = {
      play: WS_EVENTS.CINEMA_PLAY,
      pause: WS_EVENTS.CINEMA_PAUSE,
      seek: WS_EVENTS.CINEMA_SEEK,
    };
    this.send({
      type: eventMap[action],
      data: { position },
    });
  }

  /** 发送情绪更新 */
  sendMoodUpdate(mood: string): void {
    this.send({
      type: WS_EVENTS.MOOD_UPDATE,
      data: { mood },
    });
  }
}

// ==================== 导出全局单例 ====================

/**
 * 全局唯一的 WebSocket 管理器实例
 * 
 * 在整个 App 中 import 这个实例来使用：
 * import { socketManager } from '@/socket/SocketManager';
 */
export const socketManager = new SocketManager();