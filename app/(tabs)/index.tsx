import React, { useState, useCallback, useMemo, useEffect } from "react";
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { Plus, CalendarDays, Images, Ticket, Zap, Camera } from "lucide-react-native";
import { Spacing, Radii, ThemeColors } from "../../constants/theme";
import { useTheme } from "../../context/ThemeContext";
import { useAuthStore } from "../../store/authStore";
import { eventApi } from "../../services/apiService";
import EventCard from "../../components/EventCard";
import EmptyState from "../../components/EmptyState";
import { CloveEvent } from "../../constants/Api";

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

export default function Dashboard() {
  const router = useRouter();
  const { colors } = useTheme();
  const { user } = useAuthStore();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  const [refreshing, setRefreshing] = useState(false);
  const [hostedEvents, setHostedEvents] = useState<CloveEvent[]>([]);
  const [attendedEvents, setAttendedEvents] = useState<CloveEvent[]>([]);
  const [uploaderEvents, setUploaderEvents] = useState<CloveEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      const [hostedRes, guestRes, uploaderRes] = await Promise.all([
        eventApi.listMyEvents(),
        eventApi.listJoinedEvents(),
        eventApi.listUploaderEvents(),
      ]);
      setHostedEvents(hostedRes.data);
      setAttendedEvents(guestRes.data);
      setUploaderEvents(uploaderRes.data);
    } catch (error) {
      console.error("Dashboard fetch error:", error);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchData();
  }, [fetchData]);

  const totalPhotos = [...hostedEvents, ...attendedEvents, ...uploaderEvents].reduce((sum, e) => sum + e.photo_count, 0);
  const pendingCount = hostedEvents.reduce((sum, e) => sum + (e.pending_uploader_count ?? 0), 0);

  return (
    <View style={styles.root}>
      <LinearGradient colors={colors.gradientBackground} style={StyleSheet.absoluteFill} />

      <SafeAreaView style={styles.safe} edges={["top"]}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
          }
        >
          {/* ─── Header ────────────────────────────────────── */}
          <View style={styles.header}>
            <View style={styles.headerTop}>
              <LinearGradient colors={colors.gradientPrimary} style={styles.logoMark} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
                <Zap color="white" size={18} />
              </LinearGradient>
            </View>

            <Text style={styles.greeting}>{getGreeting()},</Text>
            <Text style={styles.userName}>{(user?.first_name || user?.username || "Guest").split(" ")[0]} 👋</Text>

            <View style={styles.statsRow}>
              <View style={styles.statChip}>
                <CalendarDays color={colors.primary} size={14} />
                <Text style={styles.statChipText}>{hostedEvents.length + attendedEvents.length} events</Text>
              </View>
              <View style={styles.statChip}>
                <Images color={colors.accent} size={14} />
                <Text style={styles.statChipText}>{totalPhotos.toLocaleString()} photos</Text>
              </View>
            </View>
          </View>

          {/* ─── My Hosted Events ──────────────────────────── */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleRow}>
                <LinearGradient colors={colors.gradientPrimary} style={styles.sectionDot} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} />
                <Text style={styles.sectionTitle}>My Events</Text>
                <View style={styles.countBadge}>
                  <Text style={styles.countText}>{hostedEvents.length}</Text>
                </View>
              </View>
              <TouchableOpacity style={styles.newBtn} onPress={() => router.push("/events/create")} activeOpacity={0.8}>
                <Plus color={colors.primary} size={16} />
                <Text style={styles.newBtnText}>New</Text>
              </TouchableOpacity>
            </View>

            {hostedEvents.length === 0 ? (
              <EmptyState icon={<CalendarDays color={colors.primary} size={28} />} title="No events yet" subtitle="Host your first wedding or party to get started." />
            ) : (
              hostedEvents.map(event => (
                <EventCard key={event.id} event={event} isHost onPress={() => router.push(`/events/${event.id}/` as any)} style={styles.card} />
              ))
            )}
          </View>

          {/* ─── Uploader Events ──────────────────────────── */}
          <View style={[styles.section, { marginTop: Spacing.lg }]}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleRow}>
                <LinearGradient colors={[colors.warning, '#fbbf24']} style={styles.sectionDot} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} />
                <Text style={styles.sectionTitle}>Uploading To</Text>
                <View style={[styles.countBadge, { backgroundColor: colors.warningBg }]}>
                  <Text style={[styles.countText, { color: colors.warning }]}>{uploaderEvents.length}</Text>
                </View>
              </View>
            </View>

            {uploaderEvents.length === 0 ? (
              <EmptyState icon={<Camera color={colors.warning} size={28} />} title="No active uploads" subtitle="You haven't been assigned as an uploader yet." />
            ) : (
              uploaderEvents.map(event => (
                <EventCard key={event.id} event={event} onPress={() => router.push(`/events/${event.id}/` as any)} style={styles.card} />
              ))
            )}
          </View>

          {/* ─── Events Attended ───────────────────────────── */}
          <View style={[styles.section, { marginTop: Spacing.lg }]}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleRow}>
                <LinearGradient colors={[colors.accent, colors.accentLight]} style={styles.sectionDot} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} />
                <Text style={styles.sectionTitle}>Events Attended</Text>
                <View style={[styles.countBadge, { backgroundColor: colors.accentGlow }]}>
                  <Text style={[styles.countText, { color: colors.accent }]}>{attendedEvents.length}</Text>
                </View>
              </View>
            </View>

            {attendedEvents.length === 0 ? (
              <EmptyState icon={<Ticket color={colors.accent} size={28} />} title="No events attended" subtitle="Scan a venue QR code to join an event as a guest." />
            ) : (
              attendedEvents.map(event => (
                <EventCard key={event.id} event={event} onPress={() => router.push(`/guest/${event.id}/my-photos` as any)} style={styles.card} />
              ))
            )}
          </View>

          <View style={{ height: 100 }} />
        </ScrollView>

        {/* ─── FAB ───────────────────────────────────────── */}
        <View style={styles.fabContainer}>
          <TouchableOpacity style={styles.fab} onPress={() => router.push("/events/create")} activeOpacity={0.85}>
            <LinearGradient colors={colors.gradientPrimary} style={styles.fabGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
              <Plus color="white" size={22} strokeWidth={2.5} />
              <Text style={styles.fabText}>Host a New Function</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </View>
  );
}

const makeStyles = (c: ThemeColors) => StyleSheet.create({
  root: { flex: 1, backgroundColor: c.background },
  safe: { flex: 1 },
  scroll: { flex: 1 },
  content: { paddingHorizontal: Spacing.lg, paddingTop: Spacing.lg, paddingBottom: Spacing.xl },
  header: { marginBottom: Spacing.xl },
  headerTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: Spacing.lg },
  logoMark: { width: 40, height: 40, borderRadius: Radii.sm, alignItems: "center", justifyContent: "center" },
  greeting: { fontSize: 15, color: c.textMuted, fontWeight: "600", marginBottom: 2 },
  userName: { fontSize: 32, fontWeight: "900", color: c.textPrimary, letterSpacing: -0.5, marginBottom: Spacing.md },
  statsRow: { flexDirection: "row", gap: Spacing.sm },
  statChip: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: c.surface, borderWidth: 1, borderColor: c.border, paddingHorizontal: 12, paddingVertical: 7, borderRadius: Radii.full },
  statChipText: { fontSize: 12, fontWeight: "700", color: c.textSecondary },
  section: { gap: 0 },
  sectionHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: Spacing.md },
  sectionTitleRow: { flexDirection: "row", alignItems: "center", gap: Spacing.sm },
  sectionDot: { width: 10, height: 10, borderRadius: Radii.full },
  sectionTitle: { fontSize: 13, fontWeight: "800", color: c.textSecondary, textTransform: "uppercase", letterSpacing: 1.5 },
  countBadge: { backgroundColor: c.primaryGlow, borderRadius: Radii.full, paddingHorizontal: 8, paddingVertical: 2 },
  countText: { fontSize: 11, fontWeight: "800", color: c.primary },
  newBtn: { flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: c.primaryGlow, borderWidth: 1, borderColor: c.primaryGlowStrong, paddingHorizontal: 12, paddingVertical: 6, borderRadius: Radii.full },
  newBtnText: { fontSize: 12, fontWeight: "800", color: c.primary },
  card: { marginBottom: Spacing.sm },
  fabContainer: { position: "absolute", bottom: 0, left: 0, right: 0, paddingHorizontal: Spacing.lg, paddingBottom: Spacing.xl, paddingTop: Spacing.md },
  fab: { height: 58, borderRadius: Radii.full, overflow: "hidden", shadowColor: c.primary, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.3, shadowRadius: 16, elevation: 10 },
  fabGradient: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10 },
  fabText: { color: "white", fontSize: 16, fontWeight: "900", letterSpacing: 0.3 },
});
