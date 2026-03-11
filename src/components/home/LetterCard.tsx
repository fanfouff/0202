/**
 * components/home/LetterCard.tsx
 * Hero 寄语区：展示文字信件
 */

import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Colors } from "@/constants/colors";

interface LetterCardProps {
  content: string;
  author: string;
}

// 每日寄语列表（可以后续从后端获取）
const DEFAULT_LETTERS = [
  { content: "世界上最美好的事，就是你在身边的每一刻。", author: "💕" },
  { content: "你是我最想留住的幸运。", author: "🌙" },
  { content: "余生请多指教。", author: "🌸" },
  { content: "想和你一起浪费时间，虚度光阴。", author: "☁️" },
  { content: "你笑起来真好看，像春天的花一样。", author: "🌺" },
];

export default function LetterCard({ content, author }: LetterCardProps) {
  // 如果没有传入内容，使用随机默认寄语
  const displayLetter =
    content ||
    DEFAULT_LETTERS[Math.floor(Math.random() * DEFAULT_LETTERS.length)];

  const letterContent =
    typeof displayLetter === "string" ? displayLetter : displayLetter.content;
  const letterAuthor =
    typeof displayLetter === "string"
      ? author
      : displayLetter.author || author;

  return (
    <LinearGradient
      colors={["#fdf2f8", "#ede9fe", "#ecfdf5"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.container}
    >
      <View style={styles.quoteContainer}>
        <Text style={styles.quoteMark}>"</Text>
        <Text style={styles.content}>{letterContent}</Text>
        <Text style={styles.quoteMarkEnd}>"</Text>
      </View>
      <Text style={styles.author}>—— {letterAuthor}</Text>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 20,
    padding: 24,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
  },
  quoteContainer: {
    position: "relative",
    paddingHorizontal: 8,
  },
  quoteMark: {
    fontSize: 40,
    color: Colors.sakuraPink,
    opacity: 0.4,
    lineHeight: 40,
    position: "absolute",
    top: -10,
    left: -8,
  },
  content: {
    fontSize: 18,
    lineHeight: 28,
    color: Colors.textPrimary,
    fontWeight: "500",
    textAlign: "center",
    paddingTop: 16,
    paddingHorizontal: 16,
  },
  quoteMarkEnd: {
    fontSize: 40,
    color: Colors.sakuraPink,
    opacity: 0.4,
    lineHeight: 40,
    textAlign: "right",
  },
  author: {
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: "right",
    marginTop: 8,
  },
});