import React, { useMemo } from "react";
import {
  View, Text, TouchableOpacity, StyleSheet, ViewStyle,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Calendar, Heart, Music, Clock, CheckCircle, Image as ImageIcon } from "lucide-react-native";
import { Spacing, Radii, ThemeColors } from "../constants/theme";
import { useTheme } from "../context/ThemeContext";
import { CloveEvent, EventStatus } from "../constants/Api";

interface EventCardProps {
  event: CloveEvent;
  onPress: () => void;
  isHost?: boolean;
  style?: ViewStyle;
}

export default function EventCard({ event, onPress, isHost = false, style }: EventCardProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  const isWedding = event.event_type === "wedding";
  const accentColor = isWedding ? colors.weddingColor : colors.partyColor;
  const accentBg = isWedding ? colors.weddingBg : colors.partyBg;

  const statusConfig = useMemo(() => {
    const config: Record<EventStatus, { color: string; bg: string; label: string }> = {
      active:    { color: colors.success,  bg: colors.successBg,  label: "Live" },
      upcoming:  { color: colors.info,     bg: colors.infoBg,     label: "Upcoming" },
      completed: { color: colors.textMuted, bg: colors.surfaceAlt, label: "Ended" },
    };
    return config[event.status] ?? { color: colors.textMuted, bg: colors.surfaceAlt, label: event.status };
  }, [colors, event.status]);

  return (
    <TouchableOpacity style={[styles.card, style]} onPress={onPress} activeOpacity={0.85}>
      {/* Accent bar */}
      <LinearGradient
        colors={[accentColor + "80", "transparent"]}
        style={styles.accentBar}
        start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
      />

      <View style={styles.body}>
        {/* Type + status */}
        <View style={styles.topRow}>
          <View style={[styles.typeChip, { backgroundColor: accentBg }]}>
            {isWedding ? <Heart color={accentColor} size={10} /> : <Music color={accentColor} size={10} />}
            <Text style={[styles.typeText, { color: accentColor }]}>{isWedding ? "Wedding" : "Party"}</Text>
          </View>
          <View style={[styles.statusChip, { backgroundColor: statusConfig.bg }]}>
            {event.status === "active" && <View style={[styles.liveDot, { backgroundColor: statusConfig.color }]} />}
            {event.status === "upcoming" && <Clock color={statusConfig.color} size={10} />}
            {event.status === "completed" && <CheckCircle color={statusConfig.color} size={10} />}
            <Text style={[styles.statusText, { color: statusConfig.color }]}>{statusConfig.label}</Text>
          </View>
        </View>

        {/* Name */}
        <Text style={styles.eventName} numberOfLines={1}>{event.name}</Text>

        {/* Date */}
        <View style={styles.dateRow}>
          <Calendar color={colors.textMuted} size={12} />
          <Text style={styles.dateText}>
            {new Date(event.date).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
          </Text>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <ImageIcon color={colors.textMuted} size={12} />
            <Text style={styles.statText}>{event.photo_count.toLocaleString()} photos</Text>
          </View>
          {isHost && event.pending_uploader_count !== undefined && event.pending_uploader_count > 0 && (
            <View style={[styles.pendingBadge, { backgroundColor: colors.warningBg }]}>
              <Clock color={colors.warning} size={11} />
              <Text style={[styles.pendingText, { color: colors.warning }]}>
                {event.pending_uploader_count} pending
              </Text>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

const makeStyles = (c: ThemeColors) => StyleSheet.create({
  card: {
    backgroundColor: c.surface, borderRadius: Radii.lg,
    borderWidth: 1, borderColor: c.border, overflow: "hidden",
    shadowColor: "#000", shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08, shadowRadius: 8, elevation: 3,
  },
  accentBar: { height: 3 },
  body: { padding: Spacing.md, gap: 8 },
  topRow: { flexDirection: "row", alignItems: "center", gap: Spacing.sm, flexWrap: "wrap" },
  typeChip: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 8, paddingVertical: 3, borderRadius: Radii.full },
  typeText: { fontSize: 10, fontWeight: "800", letterSpacing: 0.3 },
  statusChip: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 8, paddingVertical: 3, borderRadius: Radii.full },
  statusText: { fontSize: 10, fontWeight: "700" },
  liveDot: { width: 6, height: 6, borderRadius: 3 },
  eventName: { fontSize: 17, fontWeight: "900", color: c.textPrimary, letterSpacing: -0.3 },
  dateRow: { flexDirection: "row", alignItems: "center", gap: 5 },
  dateText: { fontSize: 12, color: c.textMuted, fontWeight: "600" },
  statsRow: { flexDirection: "row", alignItems: "center", gap: Spacing.sm, marginTop: 2 },
  stat: { flexDirection: "row", alignItems: "center", gap: 4 },
  statText: { fontSize: 12, color: c.textMuted, fontWeight: "600" },
  pendingBadge: { flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 8, paddingVertical: 3, borderRadius: Radii.full },
  pendingText: { fontSize: 11, fontWeight: "700" },
});
