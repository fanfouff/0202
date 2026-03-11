/**
 * app/(auth)/login.tsx
 * 登录页 — 带调试信息版本
 */

import { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  Image,
  ScrollView,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { BlurView } from "expo-blur";
import { Colors } from "@/constants/colors";
import { BASE_URL } from "@/constants/config";
import { useAuthStore } from "@/store/useAuthStore";

const { width, height } = Dimensions.get("window");

// ── 用户类型 ──
interface User {
  id: string;
  name: string;
  avatar: string;
  emoji?: string;
}

export default function LoginScreen() {
  // ── 状态 ──
  const [step, setStep] = useState<"password" | "selectUser">("password");
  const [password, setPassword] = useState("");
  const [users, setUsers] = useState<User[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [debugLog, setDebugLog] = useState<string[]>([]);

  // ── Zustand ──
  const { selectUser: storeSelectUser } = useAuthStore();

  // ── 动画 ──
  const heartScale = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const cardSlide = useRef(new Animated.Value(width)).current;

  // ── 调试日志 ──
  const addLog = (msg: string) => {
    console.log("[Login]", msg);
    setDebugLog((prev) => [...prev.slice(-10), `${new Date().toLocaleTimeString()} ${msg}`]);
  };

  // ── 入场动画 ──
  useEffect(() => {
    Animated.spring(heartScale, {
      toValue: 1,
      tension: 50,
      friction: 3,
      useNativeDriver: true,
    }).start();

    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        delay: 300,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        delay: 300,
        useNativeDriver: true,
      }),
    ]).start();

    addLog(`后端地址: ${BASE_URL}`);
  }, []);

  // ── 切换步骤动画 ──
  useEffect(() => {
    if (step === "selectUser") {
      Animated.spring(cardSlide, {
        toValue: 0,
        tension: 40,
        friction: 7,
        useNativeDriver: true,
      }).start();
    }
  }, [step]);

  // ══════════════════════════════════════
  //  密码提交 — 直接用 fetch，不依赖 axios
  // ══════════════════════════════════════
  const handlePasswordSubmit = async () => {
    if (!password.trim()) {
      setErrorMsg("请输入密码 💭");
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    addLog(`正在验证密码...`);

    try {
      // ── 第一步：验证密码 ──
      addLog(`POST ${BASE_URL}/api/login`);

      const loginRes = await fetch(`${BASE_URL}/api/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: password.trim() }),
      });

      const loginText = await loginRes.text();
      addLog(`登录响应 [${loginRes.status}]: ${loginText.substring(0, 200)}`);

      if (!loginRes.ok) {
        setErrorMsg(`登录失败 (${loginRes.status}): ${loginText}`);
        setLoading(false);
        return;
      }

      let loginData: any;
      try {
        loginData = JSON.parse(loginText);
      } catch {
        // 如果不是 JSON，可能登录成功但没返回 JSON
        addLog("响应不是 JSON，尝试继续...");
        loginData = { success: true };
      }

      // 检查登录结果
      if (loginData.success === false || loginData.error) {
        setErrorMsg(loginData.message || loginData.error || "密码错误");
        setLoading(false);
        return;
      }

      addLog("✅ 密码验证通过！");

      // 提取 Cookie
      const setCookieHeader = loginRes.headers.get("set-cookie");
      addLog(`Set-Cookie: ${setCookieHeader || "无"}`);

      // ── 第二步：获取用户列表 ──
      addLog(`GET ${BASE_URL}/api/users`);

      // 把 Cookie 带上
      const cookieHeader = setCookieHeader
        ? setCookieHeader.split(";")[0]
        : "";

      const usersRes = await fetch(`${BASE_URL}/api/users`, {
        headers: cookieHeader
          ? { Cookie: cookieHeader }
          : {},
      });

      const usersText = await usersRes.text();
      addLog(`用户列表响应 [${usersRes.status}]: ${usersText.substring(0, 300)}`);

      let usersData: any;
      try {
        usersData = JSON.parse(usersText);
      } catch {
        setErrorMsg("用户列表解析失败: " + usersText.substring(0, 100));
        setLoading(false);
        return;
      }

      // 尝试各种可能的数据格式
      let userList: User[] = [];
      if (Array.isArray(usersData)) {
        userList = usersData;
      } else if (Array.isArray(usersData.users)) {
        userList = usersData.users;
      } else if (Array.isArray(usersData.data)) {
        userList = usersData.data;
      }

      addLog(`找到 ${userList.length} 个用户`);

      if (userList.length === 0) {
        // 如果没有获取到用户列表，尝试另一个接口
        addLog("用户列表为空，尝试 /api/select-user ...");

        // 有些后端没有单独的 users 接口
        // 尝试直接显示一个提示
        setErrorMsg(
          "登录成功，但获取用户列表为空。\n\n" +
          "后端响应: " + usersText.substring(0, 200) + "\n\n" +
          "请检查后端是否有 /api/users 接口"
        );
        setLoading(false);
        return;
      }

      setUsers(userList);
      setStep("selectUser");
      setLoading(false);
    } catch (error: any) {
      addLog(`❌ 错误: ${error.message}`);
      setErrorMsg(
        `网络错误: ${error.message}\n\n` +
        `请确认:\n` +
        `1. 后端已启动 (${BASE_URL})\n` +
        `2. 手机和电脑在同一 WiFi\n` +
        `3. 电脑防火墙允许 3000 端口`
      );
      setLoading(false);
    }
  };

  // ══════════════════════════════════════
  //  选择身份
  // ══════════════════════════════════════
  const handleSelectUser = async (userId: string) => {
    setSelectedUserId(userId);
    setLoading(true);
    setErrorMsg(null);
    addLog(`选择用户: ${userId}`);

    try {
      addLog(`POST ${BASE_URL}/api/select-user`);

      const res = await fetch(`${BASE_URL}/api/select-user`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
      });

      const text = await res.text();
      addLog(`选择响应 [${res.status}]: ${text.substring(0, 200)}`);

      let data: any;
      try {
        data = JSON.parse(text);
      } catch {
        data = { success: true };
      }

      if (data.success !== false) {
        addLog("✅ 身份选择成功！");

        // 更新 Zustand store
        // 找到选中的用户和伴侣
        const selectedUser = users.find((u) => u.id === userId);
        const partnerUser = users.find((u) => u.id !== userId);

        // 直接更新 store 状态来触发路由跳转
        useAuthStore.setState({
          user: selectedUser || { id: userId, name: "我", avatar: "" },
          partner: partnerUser || { id: "partner", name: "TA", avatar: "" },
          isAuthenticated: true,
          isUserSelected: true,
          isLoading: false,
        });
      } else {
        setErrorMsg(data.message || "选择身份失败");
        setLoading(false);
      }
    } catch (error: any) {
      addLog(`❌ 错误: ${error.message}`);
      setErrorMsg(`网络错误: ${error.message}`);
      setLoading(false);
    }
  };

  // ══════════════════════════════════════
  //  渲染
  // ══════════════════════════════════════
  return (
    <LinearGradient
      colors={["#fce7f3", "#e0e7ff", "#f0fdf4"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.container}
    >
      {/* 装饰圆 */}
      <View style={[styles.decorCircle, styles.circle1]} />
      <View style={[styles.decorCircle, styles.circle2]} />
      <View style={[styles.decorCircle, styles.circle3]} />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.content}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Logo */}
          <Animated.View
            style={[
              styles.logoContainer,
              { transform: [{ scale: heartScale }] },
            ]}
          >
            <Text style={styles.logoEmoji}>💕</Text>
            <Text style={styles.logoTitle}>Forever</Text>
            <Text style={styles.logoSubtitle}>我们的专属空间</Text>
          </Animated.View>

          {step === "password" ? (
            /* ══════ 密码输入 ══════ */
            <Animated.View
              style={[
                styles.formContainer,
                {
                  opacity: fadeAnim,
                  transform: [{ translateY: slideAnim }],
                },
              ]}
            >
              <BlurView intensity={40} tint="light" style={styles.glassCard}>
                <Text style={styles.formTitle}>🔐 输入通关密语</Text>
                <Text style={styles.formHint}>请输入我们之间的暗号</Text>

                <TextInput
                  style={styles.input}
                  placeholder="在这里输入密码..."
                  placeholderTextColor={Colors.textSecondary}
                  value={password}
                  onChangeText={(text) => {
                    setPassword(text);
                    setErrorMsg(null);
                  }}
                  secureTextEntry
                  keyboardType="number-pad"
                  maxLength={20}
                  returnKeyType="go"
                  onSubmitEditing={handlePasswordSubmit}
                />

                {/* 错误提示 */}
                {errorMsg && (
                  <View style={styles.errorBox}>
                    <Text style={styles.errorText}>{errorMsg}</Text>
                  </View>
                )}

                <TouchableOpacity
                  style={[
                    styles.submitButton,
                    loading && styles.submitButtonDisabled,
                  ]}
                  onPress={handlePasswordSubmit}
                  disabled={loading}
                  activeOpacity={0.8}
                >
                  <LinearGradient
                    colors={["#f9a8d4", "#93c5fd"]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.buttonGradient}
                  >
                    <Text style={styles.submitButtonText}>
                      {loading ? "验证中..." : "进入我们的世界 →"}
                    </Text>
                  </LinearGradient>
                </TouchableOpacity>

                {/* 调试信息 */}
                <TouchableOpacity
                  style={styles.debugToggle}
                  onPress={() =>
                    setDebugLog((prev) =>
                      prev.length > 0 ? [] : [`后端: ${BASE_URL}`]
                    )
                  }
                >
                  <Text style={styles.debugToggleText}>
                    🔧 {debugLog.length > 0 ? "隐藏" : "显示"}调试信息
                  </Text>
                </TouchableOpacity>

                {debugLog.length > 0 && (
                  <View style={styles.debugBox}>
                    {debugLog.map((log, i) => (
                      <Text key={i} style={styles.debugText}>
                        {log}
                      </Text>
                    ))}
                  </View>
                )}
              </BlurView>
            </Animated.View>
          ) : (
            /* ══════ 身份选择 ══════ */
            <Animated.View
              style={[
                styles.formContainer,
                { transform: [{ translateX: cardSlide }] },
              ]}
            >
              <BlurView intensity={40} tint="light" style={styles.glassCard}>
                <Text style={styles.formTitle}>你是谁？</Text>
                <Text style={styles.formHint}>点击头像选择你的身份 💫</Text>

                {/* 错误提示 */}
                {errorMsg && (
                  <View style={styles.errorBox}>
                    <Text style={styles.errorText}>{errorMsg}</Text>
                  </View>
                )}

                <View style={styles.userGrid}>
                  {users.map((user) => (
                    <TouchableOpacity
                      key={user.id}
                      style={[
                        styles.userCard,
                        selectedUserId === user.id && styles.userCardSelected,
                      ]}
                      onPress={() => handleSelectUser(user.id)}
                      disabled={loading}
                      activeOpacity={0.7}
                    >
                      <View style={styles.avatarContainer}>
                        {user.avatar ? (
                          <Image
                            source={{
                              uri: user.avatar.startsWith("http")
                                ? user.avatar
                                : `${BASE_URL}${user.avatar}`,
                            }}
                            style={styles.avatar}
                          />
                        ) : (
                          <View style={styles.avatarPlaceholder}>
                            <Text style={styles.avatarEmoji}>
                              {user.emoji || "😊"}
                            </Text>
                          </View>
                        )}

                        {selectedUserId === user.id && (
                          <View style={styles.selectedBadge}>
                            <Text style={styles.selectedBadgeText}>✓</Text>
                          </View>
                        )}
                      </View>

                      <Text
                        style={[
                          styles.userName,
                          selectedUserId === user.id && styles.userNameSelected,
                        ]}
                      >
                        {user.name}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                {loading && (
                  <Text style={styles.loadingText}>正在绑定身份...</Text>
                )}

                {/* 调试信息 */}
                {debugLog.length > 0 && (
                  <View style={styles.debugBox}>
                    {debugLog.map((log, i) => (
                      <Text key={i} style={styles.debugText}>
                        {log}
                      </Text>
                    ))}
                  </View>
                )}
              </BlurView>
            </Animated.View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>

      <Text style={styles.footer}>Made with 💕 for us</Text>
    </LinearGradient>
  );
}

// ══════════════════════════════════════
//  样式
// ══════════════════════════════════════
const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingVertical: 40,
  },

  // 装饰
  decorCircle: {
    position: "absolute",
    borderRadius: 999,
    opacity: 0.15,
  },
  circle1: {
    width: 200,
    height: 200,
    backgroundColor: Colors.sakuraPink,
    top: -50,
    right: -50,
  },
  circle2: {
    width: 150,
    height: 150,
    backgroundColor: Colors.skyBlue,
    bottom: 100,
    left: -40,
  },
  circle3: {
    width: 100,
    height: 100,
    backgroundColor: Colors.lavender,
    top: height * 0.3,
    right: 20,
  },

  // Logo
  logoContainer: {
    alignItems: "center",
    marginBottom: 40,
  },
  logoEmoji: {
    fontSize: 72,
    marginBottom: 8,
  },
  logoTitle: {
    fontSize: 36,
    fontWeight: "800",
    color: Colors.textPrimary,
    letterSpacing: 2,
  },
  logoSubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 4,
  },

  // 毛玻璃卡片
  formContainer: {
    width: "100%",
    maxWidth: 400,
  },
  glassCard: {
    borderRadius: 24,
    padding: 28,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: Colors.glassBorder,
  },
  formTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: Colors.textPrimary,
    textAlign: "center",
    marginBottom: 6,
  },
  formHint: {
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: "center",
    marginBottom: 24,
  },

  // 输入框
  input: {
    backgroundColor: "rgba(255,255,255,0.7)",
    borderRadius: 16,
    paddingHorizontal: 20,
    paddingVertical: 16,
    fontSize: 16,
    color: Colors.textPrimary,
    borderWidth: 1,
    borderColor: "rgba(249,168,212,0.3)",
    marginBottom: 16,
  },

  // 错误提示框
  errorBox: {
    backgroundColor: "rgba(248,113,113,0.1)",
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "rgba(248,113,113,0.3)",
  },
  errorText: {
    color: Colors.danger,
    fontSize: 13,
    lineHeight: 18,
  },

  // 按钮
  submitButton: {
    borderRadius: 16,
    overflow: "hidden",
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  buttonGradient: {
    paddingVertical: 16,
    alignItems: "center",
    borderRadius: 16,
  },
  submitButtonText: {
    color: "#ffffff",
    fontSize: 17,
    fontWeight: "700",
    letterSpacing: 1,
  },

  // 调试
  debugToggle: {
    marginTop: 16,
    alignItems: "center",
  },
  debugToggleText: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  debugBox: {
    marginTop: 8,
    backgroundColor: "rgba(0,0,0,0.05)",
    borderRadius: 8,
    padding: 8,
    maxHeight: 200,
  },
  debugText: {
    fontSize: 10,
    color: Colors.textSecondary,
    fontFamily: Platform.OS === "ios" ? "Menlo" : "monospace",
    lineHeight: 16,
  },

  // 用户选择
  userGrid: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 24,
    flexWrap: "wrap",
  },
  userCard: {
    alignItems: "center",
    padding: 12,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: "transparent",
  },
  userCardSelected: {
    borderColor: Colors.sakuraPink,
    backgroundColor: "rgba(249,168,212,0.1)",
  },
  avatarContainer: {
    position: "relative",
    marginBottom: 8,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 3,
    borderColor: "#ffffff",
  },
  avatarPlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "rgba(249,168,212,0.2)",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
    borderColor: "#ffffff",
  },
  avatarEmoji: {
    fontSize: 36,
  },
  selectedBadge: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: Colors.success,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#ffffff",
  },
  selectedBadgeText: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "bold",
  },
  userName: {
    fontSize: 15,
    fontWeight: "600",
    color: Colors.textPrimary,
  },
  userNameSelected: {
    color: Colors.sakuraPink,
  },
  loadingText: {
    textAlign: "center",
    color: Colors.textSecondary,
    fontSize: 14,
    marginTop: 12,
  },

  footer: {
    textAlign: "center",
    color: Colors.textSecondary,
    fontSize: 12,
    paddingBottom: 30,
    opacity: 0.6,
  },
});