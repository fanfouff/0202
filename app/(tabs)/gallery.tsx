import { View, Text, StyleSheet } from "react-native";
import { Colors } from "@/constants/colors";

export default function GalleryScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.emoji}>🖼️</Text>
      <Text style={styles.title}>回忆墙</Text>
      <Text style={styles.subtitle}>即将开放...</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1, justifyContent: "center", alignItems: "center",
    backgroundColor: Colors.bgPrimary,
  },
  emoji: { fontSize: 64, marginBottom: 16 },
  title: { fontSize: 24, fontWeight: "bold", color: Colors.textPrimary },
  subtitle: { fontSize: 14, color: Colors.textSecondary, marginTop: 8 },
});