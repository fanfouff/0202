/**
 * socket/events.ts
 * WebSocket 事件名称常量
 * 
 * 与后端约定的所有事件名，集中管理避免拼写错误
 */

export const WS_EVENTS = {
  // ── 连接生命周期 ──────────────────────
  CONNECTED: "connected",
  DISCONNECTED: "disconnected",
  ERROR: "error",
  HEARTBEAT: "heartbeat",       // 心跳保活

  // ── 聊天 ─────────────────────────────
  CHAT_MESSAGE: "chat:message",      // 发送/接收聊天消息
  CHAT_TYPING: "chat:typing",        // 对方正在输入

  // ── 观影同步 ──────────────────────────
  CINEMA_PLAY: "cinema:play",        // 播放
  CINEMA_PAUSE: "cinema:pause",      // 暂停
  CINEMA_SEEK: "cinema:seek",        // 跳转进度
  CINEMA_SYNC: "cinema:sync",        // 同步当前进度
  CINEMA_SELECT: "cinema:select",    // 选择影片

  // ── 情绪 ─────────────────────────────
  MOOD_UPDATE: "mood:update",        // 情绪更新

  // ── 互动特效 ──────────────────────────
  MISS_YOU: "miss:you",              // "想你了" 全屏爱心
  FOOTPRINT: "footprint",            // 同屏脚印/爪印

  // ── 系统 ─────────────────────────────
  USER_ONLINE: "user:online",        // 用户上线
  USER_OFFLINE: "user:offline",      // 用户下线
} as const;

/** 事件名称类型 */
export type WSEventName = (typeof WS_EVENTS)[keyof typeof WS_EVENTS];