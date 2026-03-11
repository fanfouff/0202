/**
 * components/home/LoveTimer.tsx
 * 浪漫计时器：显示相恋天数 + 下次见面倒计时
 */

import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import GlassCard from "@/components/common/GlassCard";
import { Colors } from "@/constants/colors";
import dayjs from "dayjs";

interface LoveTimerProps {
  loveStartDate: string;   // 恋爱开始日期 "2024-02-02"
  nextMeetDate?: string;    // 下次见面日期 "2025-03-15"
}

export default function LoveTimer({
  loveStartDate,
  nextMeetDate,
}: LoveTimerProps) {
  const [now, setNow] = useState(dayjs());

  // 每秒更新一次
  useEffect(() => {
    const timer = setInterval(() => {
      setNow(dayjs());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // 计算相恋天数
  const startDate = dayjs(loveStartDate);
  const loveDays = now.diff(startDate, "day");
  const loveHours = now.diff(startDate, "hour") % 24;
  const loveMinutes = now.diff(startDate, "minute") % 60;
  const loveSeconds = now.diff(startDate, "second") % 60;

  // 计算见面倒计时
  const meetDate = nextMeetDate ? dayjs(nextMeetDate) : null;
  const meetDaysLeft = meetDate ? meetDate.diff(now, "day") : null;
  const meetHoursLeft = meetDate ? meetDate.diff(now, "hour") % 24 : null;

  return (
    <GlassCard style={styles.container}>
      {/* 相恋天数 */}
      <LinearGradient
        colors={["rgba(249,168,212,0.15)", "rgba(147,197,253,0.15)"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.mainTimer}
      >
        <Text style={styles.label}>💕 我们已经在一起</Text>
        <View style={styles.numberRow}>
          <View style={styles.numberBlock}>
            <Text style={styles.bigNumber}>{loveDays}</Text>
            <Text style={styles.unit}>天</Text>
          </View>
          <View style={styles.numberBlock}>
            <Text style={styles.mediumNumber}>{loveHours}</Text>
            <Text style={styles.unit}>时</Text>
          </View>
          <View style={styles.numberBlock}>
            <Text style={styles.mediumNumber}>{loveMinutes}</Text>
            <Text style={styles.unit}>分</Text>
          </View>
          <View style={styles.numberBlock}>
            <Text style={styles.mediumNumber}>{loveSeconds}</Text>
            <Text style={styles.unit}>秒</Text>
          </View>
        </View>
      </LinearGradient>

      {/* 见面倒计时 */}
      {meetDate && meetDaysLeft !== null && meetDaysLeft >= 0 && (
        <View style={styles.meetCountdown}>
          <Text style={styles.meetLabel}>🎯 距离下次见面</Text>
          <Text style={styles.meetNumber}>
            {meetDaysLeft}
            <Text style={styles.meetUnit}> 天 </Text>
            {meetHoursLeft}
            <Text style={styles.meetUnit}> 小时</Text>
          </Text>
        </View>
      )}
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 16,
    marginTop: 12,
  },
  mainTimer: {
    borderRadius: 16,
    padding: 20,
    alignItems: "center",
  },
  label: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 12,
    fontWeight: "500",
  },
  numberRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 8,
  },
  numberBlock: {
    alignItems: "center",
  },
  bigNumber: {
    fontSize: 48,
    fontWeight: "800",
    color: Colors.sakuraPink,
    lineHeight: 52,
  },
  mediumNumber: {
    fontSize: 28,
    fontWeight: "700",
    color: Colors.skyBlue,
    lineHeight: 32,
  },
  unit: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  meetCountdown: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "rgba(0,0,0,0.05)",
    alignItems: "center",
  },
  meetLabel: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginBottom: 6,
  },
  meetNumber: {
    fontSize: 22,
    fontWeight: "700",
    color: Colors.lavender,
  },
  meetUnit: {
    fontSize: 14,
    fontWeight: "500",
    color: Colors.textSecondary,
  },
});