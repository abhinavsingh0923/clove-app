import React, { useMemo } from "react";
import { View, Text, StyleSheet, ViewStyle } from "react-native";
import { CheckCircle, Clock, XCircle } from "lucide-react-native";
import { Spacing, Radii, ThemeColors } from "../constants/theme";
import { useTheme } from "../context/ThemeContext";

interface UploaderTagProps {
  name: string;
  status: "pending" | "approved" | "rejected";
  photoCount?: number;
  style?: ViewStyle;
}

export default function UploaderTag({ name, status, photoCount, style }: UploaderTagProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  const initials = name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();

  const statusConfig = {
    pending:  { icon: <Clock color={colors.warning} size={13} />,   color: colors.warning,  bg: colors.warningBg,  label: "Pending" },
    approved: { icon: <CheckCircle color={colors.success} size={13} />, color: colors.success, bg: colors.successBg, label: "Approved" },
    rejected: { icon: <XCircle color={colors.danger} size={13} />,  color: colors.danger,  bg: colors.dangerBg,  label: "Rejected" },
  }[status];

  return (
    <View style={[styles.row, style]}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{initials}</Text>
      </View>
      <View style={styles.info}>
        <Text style={styles.name}>{name}</Text>
        {photoCount !== undefined && (
          <Text style={styles.photoCount}>{photoCount} photos uploaded</Text>
        )}
      </View>
      <View style={[styles.statusChip, { backgroundColor: statusConfig.bg }]}>
        {statusConfig.icon}
        <Text style={[styles.statusText, { color: statusConfig.color }]}>{statusConfig.label}</Text>
      </View>
    </View>
  );
}

const makeStyles = (c: ThemeColors) => StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm },
  avatar: { width: 40, height: 40, borderRadius: Radii.full, backgroundColor: c.primaryGlow, borderWidth: 1, borderColor: c.primaryGlowStrong, alignItems: "center", justifyContent: "center" },
  avatarText: { fontSize: 14, fontWeight: "800", color: c.primary },
  info: { flex: 1 },
  name: { fontSize: 14, fontWeight: "700", color: c.textPrimary },
  photoCount: { fontSize: 12, color: c.textMuted, fontWeight: "500" },
  statusChip: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 10, paddingVertical: 4, borderRadius: Radii.full },
  statusText: { fontSize: 11, fontWeight: "800" },
});
