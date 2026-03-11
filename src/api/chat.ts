/**
 * api/chat.ts
 * 聊天相关接口
 */

import api from "./index";

/** 聊天消息 */
export interface ChatMessage {
  id: string;
  userId: string;
  userName: string;
  content: string;
  type: "text" | "voice" | "image";
  timestamp: string;
  voiceUrl?: string;    // 语音消息的 URL
  imageUrl?: string;    // 图片消息的 URL
  duration?: number;    // 语音时长（秒）
}

/** 获取聊天历史 */
export async function getChatHistory(
  page: number = 1,
  limit: number = 50
): Promise<ChatMessage[]> {
  const response = await api.get("/api/chat/history", {
    params: { page, limit },
  });
  return response.data.messages || [];
}

/** 上传语音消息 */
export async function uploadVoice(uri: string, duration: number): Promise<{ url: string }> {
  // 创建 FormData（React Native 支持）
  const formData = new FormData();

  // React Native 中的文件上传格式
  formData.append("voice", {
    uri: uri,
    type: "audio/m4a",     // iOS 录音默认格式
    name: "voice.m4a",
  } as any);

  formData.append("duration", String(duration));

  const response = await api.post("/api/voice/upload", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return response.data;
}