/**
 * api/markers.ts
 * 足迹地图标记接口
 */

import api from "./index";

/** 地图标记 */
export interface MapMarker {
  id: string;
  latitude: number;
  longitude: number;
  title: string;
  description?: string;
  type: "visited" | "wishlist";  // 去过 📍 / 想去 🚩
  userId: string;
  createdAt: string;
}

/** 获取所有标记 */
export async function getMarkers(): Promise<MapMarker[]> {
  const response = await api.get("/api/markers");
  return response.data.markers || response.data || [];
}

/** 添加标记 */
export async function addMarker(marker: {
  latitude: number;
  longitude: number;
  title: string;
  description?: string;
  type: "visited" | "wishlist";
}): Promise<MapMarker> {
  const response = await api.post("/api/markers", marker);
  return response.data;
}

/** 删除标记 */
export async function deleteMarker(markerId: string): Promise<void> {
  await api.delete(`/api/markers/${markerId}`);
}