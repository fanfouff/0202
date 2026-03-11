import { useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Linking,
  ActivityIndicator,
} from "react-native";
import { WebView } from "react-native-webview";
import { BASE_URL, QUICK_WEBAPP_URL } from "@/constants/config";
import { Colors } from "@/constants/colors";

export default function Index() {
  const [reloadKey, setReloadKey] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const webUrl = useMemo(() => QUICK_WEBAPP_URL || BASE_URL, []);

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.title}>连接失败</Text>
        <Text style={styles.desc}>请确认手机和电脑在同一 Wi-Fi，且后端已启动。</Text>
        <Text style={styles.url}>{webUrl}</Text>
        <TouchableOpacity
          style={styles.btn}
          onPress={() => {
            setError(null);
            setReloadKey((v) => v + 1);
          }}
        >
          <Text style={styles.btnText}>重试</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.linkBtn} onPress={() => Linking.openURL(webUrl)}>
          <Text style={styles.linkText}>在浏览器打开</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <WebView
      key={reloadKey}
      source={{ uri: webUrl }}
      startInLoadingState
      renderLoading={() => (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={Colors.sakuraPink} />
          <Text style={styles.desc}>正在进入你们的小世界...</Text>
        </View>
      )}
      onError={() => setError("load_error")}
      javaScriptEnabled
      domStorageEnabled
      sharedCookiesEnabled
      thirdPartyCookiesEnabled
      allowsInlineMediaPlayback
      mediaPlaybackRequiresUserAction={false}
    />
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff8fb",
    paddingHorizontal: 24,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: "#2e1f2b",
  },
  desc: {
    marginTop: 10,
    textAlign: "center",
    color: "#6f5c6a",
  },
  url: {
    marginTop: 10,
    fontSize: 12,
    color: "#9a8794",
  },
  btn: {
    marginTop: 18,
    backgroundColor: Colors.sakuraPink,
    borderRadius: 12,
    paddingHorizontal: 22,
    paddingVertical: 12,
  },
  btnText: {
    color: "white",
    fontWeight: "700",
  },
  linkBtn: {
    marginTop: 12,
    padding: 8,
  },
  linkText: {
    color: "#7b56b3",
    textDecorationLine: "underline",
  },
});
