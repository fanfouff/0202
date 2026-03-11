/**
 * components/home/MoodBar.tsx
 * 顶部情绪栏：显示两人的心情
 */

import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import GlassCard from "@/components/common/GlassCard";
import { Colors } from "@/constants/colors";

interface MoodBarProps {
  myMood: string;
  partnerMood: string;
  myName: string;
  partnerName: string;
  onMyMoodPress?: () => void;
}

// 情绪对应的天气背景
const moodWeather: Record<string, string> = {
  "😊": "☀️",
  "😍": "🌈",
  "😢": "🌧️",
  "😴": "🌙",
  "😤": "⛈️",
  "🥰": "🌸",
  "😋": "🍰",
  "🤔": "☁️",
};

export default function MoodBar({
  myMood,
  partnerMood,
  myName,
  partnerName,
  onMyMoodPress,
}: MoodBarProps) {
  return (
    <GlassCard style={styles.container}>
      <Text style={styles.title}>💫 今日心情</Text>

      <View style={styles.moodRow}>
        {/* 我的心情 */}
        <TouchableOpacity
          style={styles.moodItem}
          onPress={onMyMoodPress}
          activeOpacity={0.7}
        >
          <Text style={styles.moodEmoji}>{myMood || "😊"}</Text>
          <Text style={styles.moodWeather}>
            {moodWeather[myMood] || "☀️"}
          </Text>
          <Text style={styles.moodName}>{myName}</Text>
          <Text style={styles.tapHint}>点击更换</Text>
        </TouchableOpacity>

        {/* 中间心心 */}
        <View style={styles.heartContainer}>
          <Text style={styles.heartEmoji}>💕</Text>
        </View>

        {/* 对方心情 */}
        <View style={styles.moodItem}>
          <Text style={styles.moodEmoji}>{partnerMood || "😊"}</Text>
          <Text style={styles.moodWeather}>
            {moodWeather[partnerMood] || "☀️"}
          </Text>
          <Text style={styles.moodName}>{partnerName}</Text>
          <Text style={styles.tapHint}>实时同步</Text>
        </View>
      </View>
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 16,
    marginTop: 8,
  },
  title: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.textSecondary,
    textAlign: "center",
    marginBottom: 12,
  },
  moodRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
  },
  moodItem: {
    alignItems: "center",
    flex: 1,
  },
  moodEmoji: {
    fontSize: 40,
    marginBottom: 4,
  },
  moodWeather: {
    fontSize: 16,
    marginBottom: 4,
  },
  moodName: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.textPrimary,
  },
  tapHint: {
    fontSize: 10,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  heartContainer: {
    paddingHorizontal: 8,
  },
  heartEmoji: {
    fontSize: 24,
  },
});