/**
 * api/gallery.ts
 * 回忆墙相关接口
 */

import api from "./index";

/** 媒体项（图片或视频） */
export interface MediaItem {
  id: string;
  type: "image" | "video";
  url: string;            // 文件 URL（相对路径）
  thumbnail?: string;     // 缩略图 URL
  width?: number;
  height?: number;
  description?: string;   // 描述文字
  createdAt: string;      // 上传时间
}

/** 获取图库列表 */
export async function getGallery(
  page: number = 1,
  limit: number = 20
): Promise<MediaItem[]> {
  const response = await api.get("/api/gallery", {
    params: { page, limit },
  });
  return response.data.items || response.data || [];
}