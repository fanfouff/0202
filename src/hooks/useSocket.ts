/**
 * hooks/useSocket.ts
 * 在 React 组件中方便地使用 WebSocket
 * 
 * 自动处理订阅/取消订阅的生命周期
 */

import { useEffect, useState, useCallback } from "react";
import { socketManager, ConnectionState } from "@/socket/SocketManager";

/**
 * 订阅 WebSocket 事件的 Hook
 * 
 * @param event 事件名称
 * @param handler 事件处理函数
 * 
 * 使用示例：
 * ```
 * function ChatScreen() {
 *   useSocketEvent('chat:message', (data) => {
 *     setMessages(prev => [...prev, data]);
 *   });
 * }
 * ```
 */
export function useSocketEvent(event: string, handler: (data: any) => void): void {
  useEffect(() => {
    // 订阅事件，返回取消函数
    const unsubscribe = socketManager.on(event, handler);
    // 组件卸载时自动取消订阅
    return unsubscribe;
  }, [event, handler]);
}

/**
 * 获取 WebSocket 连接状态的 Hook
 * 
 * 使用示例：
 * ```
 * function StatusBar() {
 *   const wsState = useSocketState();
 *   return <Text>{wsState === 'connected' ? '在线' : '离线'}</Text>;
 * }
 * ```
 */
export function useSocketState(): ConnectionState {
  const [state, setState] = useState<ConnectionState>(socketManager.state);

  useEffect(() => {
    const unsubscribe = socketManager.onStateChange(setState);
    return unsubscribe;
  }, []);

  return state;
}

/**
 * WebSocket 连接管理 Hook（在 App 根组件中使用一次即可）
 * 
 * @param userId 当前登录用户的 ID
 */
export function useSocketConnection(userId: string | null): ConnectionState {
  const state = useSocketState();

  useEffect(() => {
    if (userId) {
      socketManager.connect(userId);
    }
    return () => {
      // App 进入后台或组件卸载时不断开，保持连接
      // socketManager.disconnect();
    };
  }, [userId]);

  return state;
}