/**
 * api/moods.ts
 * 情绪气象站接口
 */

import api from "./index";

/** 情绪数据 */
export interface MoodData {
  userId: string;
  userName: string;
  mood: string;       // emoji 或文字
  weather: string;    // 天气图标
  updatedAt: string;
}

/** 获取两人的情绪 */
export async function getMoods(): Promise<MoodData[]> {
  const response = await api.get("/api/moods");
  return response.data.moods || response.data || [];
}

/** 更新自己的情绪 */
export async function updateMood(mood: string): Promise<void> {
  await api.post("/api/moods", { mood });
}