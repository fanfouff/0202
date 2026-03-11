/**
 * app/(tabs)/_layout.tsx
 * 主 Tab 导航栏配置
 */

import { Tabs } from "expo-router";
import { Text, StyleSheet, View } from "react-native";
import { BlurView } from "expo-blur";
import { Colors } from "@/constants/colors";

// Tab 图标组件
function TabIcon({
  emoji,
  focused,
}: {
  emoji: string;
  focused: boolean;
}) {
  return (
    <View style={styles.iconContainer}>
      <Text style={[styles.icon, focused && styles.iconFocused]}>
        {emoji}
      </Text>
      {focused && <View style={styles.activeIndicator} />}
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: true,
        tabBarActiveTintColor: Colors.sakuraPink,
        tabBarInactiveTintColor: Colors.textSecondary,
        tabBarLabelStyle: styles.tabLabel,
        tabBarStyle: styles.tabBar,
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: "主页",
          tabBarIcon: ({ focused }) => (
            <TabIcon emoji="🏠" focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="gallery"
        options={{
          title: "回忆",
          tabBarIcon: ({ focused }) => (
            <TabIcon emoji="🖼️" focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="cinema"
        options={{
          title: "观影",
          tabBarIcon: ({ focused }) => (
            <TabIcon emoji="🎬" focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="map"
        options={{
          title: "足迹",
          tabBarIcon: ({ focused }) => (
            <TabIcon emoji="🗺️" focused={focused} />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 85,
    paddingTop: 8,
    paddingBottom: 25,
    backgroundColor: "rgba(255,255,255,0.85)",
    borderTopWidth: 0,
    elevation: 0,
    shadowColor: Colors.sakuraPink,
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: "600",
    marginTop: 2,
  },
  iconContainer: {
    alignItems: "center",
    justifyContent: "center",
  },
  icon: {
    fontSize: 24,
  },
  iconFocused: {
    fontSize: 28,
  },
  activeIndicator: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.sakuraPink,
    marginTop: 2,
  },
});