/**
 * app/(tabs)/home.tsx
 * 主页：情绪栏 + 计时器 + 寄语 + 想你了按钮
 */

import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Dimensions,
  RefreshControl,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useAuthStore } from "@/store/useAuthStore";
import { socketManager } from "@/socket/SocketManager";
import { useSocketEvent, useSocketConnection } from "@/hooks/useSocket";
import MoodBar from "@/components/home/MoodBar";
import LoveTimer from "@/components/home/LoveTimer";
import LetterCard from "@/components/home/LetterCard";
import { Colors } from "@/constants/colors";

const { width } = Dimensions.get("window");

// 情绪选择列表
const MOOD_OPTIONS = ["😊", "😍", "🥰", "😋", "😴", "🤔", "😢", "😤"];

export default function HomeScreen() {
  // ── 全局状态 ──
  const { user, partner } = useAuthStore();

  // ── 本地状态 ──
  const [myMood, setMyMood] = useState("😊");
  const [partnerMood, setPartnerMood] = useState("😊");
  const [showMoodPicker, setShowMoodPicker] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // ── WebSocket 连接 ──
  useSocketConnection(user?.id || null);

  // ── 监听对方情绪更新 ──
  useSocketEvent(
    "mood:update",
    useCallback((data: any) => {
      if (data.userId !== user?.id) {
        setPartnerMood(data.mood);
      }
    }, [user?.id])
  );

  // ── 监听 "想你了" ──
  useSocketEvent(
    "miss:you",
    useCallback((data: any) => {
      if (data.userId !== user?.id) {
        Alert.alert(
          "💕",
          `${partner?.name || "TA"} 说想你了！`,
          [{ text: "我也想你 ❤️" }]
        );
      }
    }, [user?.id, partner?.name])
  );

  // ── 更新心情 ──
  const handleMoodSelect = (mood: string) => {
    setMyMood(mood);
    setShowMoodPicker(false);
    socketManager.sendMoodUpdate(mood);
  };

  // ── 发送"想你了" ──
  const handleMissYou = () => {
    socketManager.sendMissYou();
    Alert.alert("💌", "已经告诉 TA 你想 TA 了~");
  };

  // ── 下拉刷新 ──
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  }, []);

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={["#fce7f3", "#e0e7ff", "#f0fdf4"]}
        style={styles.gradient}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={Colors.sakuraPink}
            />
          }
        >
          {/* ── 顶部问候 ── */}
          <View style={styles.header}>
            <Text style={styles.greeting}>
              Hi, {user?.name || "宝贝"} 👋
            </Text>
            <Text style={styles.greetingSub}>
              {partner?.name || "TA"} 也在想你哦 💭
            </Text>
          </View>

          {/* ── 情绪栏 ── */}
          <MoodBar
            myMood={myMood}
            partnerMood={partnerMood}
            myName={user?.name || "我"}
            partnerName={partner?.name || "TA"}
            onMyMoodPress={() => setShowMoodPicker(!showMoodPicker)}
          />

          {/* ── 情绪选择器 ── */}
          {showMoodPicker && (
            <View style={styles.moodPicker}>
              {MOOD_OPTIONS.map((mood) => (
                <TouchableOpacity
                  key={mood}
                  style={[
                    styles.moodOption,
                    myMood === mood && styles.moodOptionActive,
                  ]}
                  onPress={() => handleMoodSelect(mood)}
                >
                  <Text style={styles.moodOptionEmoji}>{mood}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* ── 浪漫计时器 ── */}
          <LoveTimer
            loveStartDate="2024-02-02"
            nextMeetDate="2025-04-01"
          />

          {/* ── 寄语卡片 ── */}
          <LetterCard
            content="你是我最想留住的幸运。"
            author="💕"
          />

          {/* 底部留白（给 Tab Bar 腾出空间） */}
          <View style={{ height: 120 }} />
        </ScrollView>

        {/* ── "想你了" 悬浮按钮 ── */}
        <TouchableOpacity
          style={styles.missButton}
          onPress={handleMissYou}
          activeOpacity={0.8}
        >
          <LinearGradient
            colors={["#f9a8d4", "#f472b6"]}
            style={styles.missButtonGradient}
          >
            <Text style={styles.missButtonEmoji}>💕</Text>
            <Text style={styles.missButtonText}>想你了</Text>
          </LinearGradient>
        </TouchableOpacity>
      </LinearGradient>
    </View>
  );
}

// ==================== 样式 ====================

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 60,
  },

  // ── 顶部问候 ──
  header: {
    paddingHorizontal: 24,
    paddingBottom: 8,
  },
  greeting: {
    fontSize: 28,
    fontWeight: "800",
    color: Colors.textPrimary,
  },
  greetingSub: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 4,
  },

  // ── 情绪选择器 ──
  moodPicker: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 8,
    marginHorizontal: 16,
    marginTop: 8,
    padding: 12,
    backgroundColor: "rgba(255,255,255,0.6)",
    borderRadius: 16,
  },
  moodOption: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.5)",
  },
  moodOptionActive: {
    backgroundColor: "rgba(249,168,212,0.3)",
    borderWidth: 2,
    borderColor: Colors.sakuraPink,
  },
  moodOptionEmoji: {
    fontSize: 24,
  },

  // ── 想你了按钮 ──
  missButton: {
    position: "absolute",
    bottom: 100,
    right: 20,
    borderRadius: 28,
    shadowColor: Colors.sakuraPink,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  missButtonGradient: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 28,
    gap: 6,
  },
  missButtonEmoji: {
    fontSize: 18,
  },
  missButtonText: {
    color: "#ffffff",
    fontSize: 15,
    fontWeight: "700",
  },
});