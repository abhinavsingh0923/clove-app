import React, { useMemo } from "react";
import { View, Text, StyleSheet, ViewStyle } from "react-native";
import { Spacing, Radii, ThemeColors } from "../constants/theme";
import { useTheme } from "../context/ThemeContext";

interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  style?: ViewStyle;
}

export default function EmptyState({ icon, title, subtitle, style }: EmptyStateProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  return (
    <View style={[styles.container, style]}>
      <View style={styles.iconWrap}>{icon}</View>
      <Text style={styles.title}>{title}</Text>
      {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
    </View>
  );
}

const makeStyles = (c: ThemeColors) => StyleSheet.create({
  container: { alignItems: "center", paddingVertical: Spacing.xxl, gap: Spacing.sm },
  iconWrap: { width: 64, height: 64, borderRadius: Radii.lg, backgroundColor: c.primaryGlow, alignItems: "center", justifyContent: "center", marginBottom: 4 },
  title: { fontSize: 17, fontWeight: "800", color: c.textPrimary, textAlign: "center" },
  subtitle: { fontSize: 13, color: c.textMuted, textAlign: "center", lineHeight: 20, maxWidth: 260, fontWeight: "500" },
});
