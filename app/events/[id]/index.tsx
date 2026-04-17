import React, { useMemo, useState, useEffect, useCallback } from "react";
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  Share, Alert, ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  ArrowLeft, Images, QrCode, Users,
  Link2, Heart, Music, Calendar, Camera,
  ChevronRight, Copy, RefreshCw,
} from "lucide-react-native";
import { Spacing, Radii, ThemeColors } from "../../../constants/theme";
import { useTheme } from "../../../context/ThemeContext";
import { eventApi } from "../../../services/apiService";
import { CloveEvent, Uploader } from "../../../constants/Api";
import ModernAlert from "../../../components/ModernAlert";

function StatBox({ label, value, sub, colors }: { label: string; value: string | number; sub?: string; colors: ThemeColors }) {
  return (
    <View style={statStyles(colors).box}>
      <Text style={statStyles(colors).value}>{value}</Text>
      <Text style={statStyles(colors).label}>{label}</Text>
      {sub && <Text style={statStyles(colors).sub}>{sub}</Text>}
    </View>
  );
}

const statStyles = (c: ThemeColors) => StyleSheet.create({
  box: { flex: 1, alignItems: "center", gap: 2, paddingVertical: Spacing.md },
  value: { fontSize: 24, fontWeight: "900", color: c.textPrimary },
  label: { fontSize: 10, fontWeight: "800", color: c.textMuted, textTransform: "uppercase", letterSpacing: 1 },
  sub: { fontSize: 10, color: c.warning, fontWeight: "700" },
});

interface ActionCardProps {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  onPress: () => void;
  badge?: number;
  gradient?: boolean;
  colors: ThemeColors;
}

function ActionCard({ icon, title, subtitle, onPress, badge, gradient, colors }: ActionCardProps) {
  const s = useMemo(() => makeActionCardStyles(colors), [colors]);
  return (
    <TouchableOpacity style={s.card} onPress={onPress} activeOpacity={0.8}>
      {gradient && (
        <LinearGradient colors={colors.gradientSubtle} style={StyleSheet.absoluteFill} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} />
      )}
      <View style={s.icon}>{icon}</View>
      <View style={s.info}>
        <Text style={s.title}>{title}</Text>
        <Text style={s.sub}>{subtitle}</Text>
      </View>
      {badge !== undefined && badge > 0 && (
        <View style={s.badge}>
          <Text style={s.badgeText}>{badge}</Text>
        </View>
      )}
      <ChevronRight color={colors.textFaint} size={18} />
    </TouchableOpacity>
  );
}

const makeActionCardStyles = (c: ThemeColors) => StyleSheet.create({
  card: {
    flexDirection: "row", alignItems: "center", gap: Spacing.md,
    backgroundColor: c.surface, borderRadius: Radii.md,
    borderWidth: 1, borderColor: c.border,
    paddingHorizontal: 16, paddingVertical: 16, overflow: "hidden",
  },
  icon: { width: 44, height: 44, borderRadius: Radii.sm, backgroundColor: c.primaryGlow, alignItems: "center", justifyContent: "center" },
  info: { flex: 1 },
  title: { fontSize: 15, fontWeight: "700", color: c.textPrimary, marginBottom: 2 },
  sub: { fontSize: 12, fontWeight: "500", color: c.textMuted },
  badge: { backgroundColor: c.warning, borderRadius: Radii.full, minWidth: 22, height: 22, alignItems: "center", justifyContent: "center", paddingHorizontal: 6 },
  badgeText: { fontSize: 11, fontWeight: "900", color: "#fff" },
});

export default function EventDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  const [event, setEvent] = useState<CloveEvent | null>(null);
  const [uploaders, setUploaders] = useState<Uploader[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCopyAlert, setShowCopyAlert] = useState(false);

  const fetchEventData = useCallback(async () => {
    if (!id) return;
    try {
      const res = await eventApi.getEvent(id);
      setEvent(res.data);
      
      if (res.data.event_type === 'wedding') {
        const uploaderRes = await eventApi.listParticipants(id);
        setUploaders(uploaderRes.data);
      }
    } catch (error) {
      console.error("Fetch event error:", error);
      Alert.alert("Error", "Could not fetch event details.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchEventData();
  }, [fetchEventData]);

  const pendingCount = useMemo(() => uploaders.filter(u => u.status === "pending").length, [uploaders]);
  const isWedding = event?.event_type === "wedding";
  const accentColor = isWedding ? colors.weddingColor : colors.partyColor;

  const handleCopyLink = async () => {
    if (event?.invite_link) setShowCopyAlert(true);
  };

  const handleShareLink = async () => {
    try {
      await Share.share({ message: `You're invited as a photographer for "${event?.name}" on Clove!\n\nAccept here: ${event?.invite_link ?? "https://clove.app/invite/"}` });
    } catch {}
  };

  if (loading) {
    return (
      <View style={[styles.root, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!event) {
    return (
      <View style={[styles.root, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={{ color: colors.textSecondary }}>Event not found.</Text>
        <TouchableOpacity onPress={() => router.back()} style={{ marginTop: 20 }}>
          <Text style={{ color: colors.primary }}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <LinearGradient colors={colors.gradientBackground} style={StyleSheet.absoluteFill} />
      <SafeAreaView style={styles.safe} edges={["top"]}>
        <View style={styles.topBar}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <ArrowLeft color={colors.textSecondary} size={22} />
          </TouchableOpacity>
          <Text style={styles.topTitle} numberOfLines={1}>Manage Event</Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          {/* Hero */}
          <View style={styles.hero}>
            <View style={styles.heroMeta}>
              <View style={[styles.typeChip, { backgroundColor: isWedding ? colors.weddingBg : colors.partyBg }]}>
                {isWedding ? <Heart color={accentColor} size={11} /> : <Music color={accentColor} size={11} />}
                <Text style={[styles.typeText, { color: accentColor }]}>{isWedding ? "Wedding" : "Party"}</Text>
              </View>
              <View style={styles.datePill}>
                <Calendar color={colors.textMuted} size={12} />
                <Text style={styles.datePillText}>
                  {new Date(event.date).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
                </Text>
              </View>
            </View>
            <Text style={styles.eventName}>{event.name}</Text>
            <Text style={styles.uploaderMode}>
              {isWedding ? "Selective uploading · Designated photographers only" : "Open uploading · All guests can contribute"}
            </Text>

            <View style={styles.statsCard}>
              <StatBox label="Photos" value={event.photo_count.toLocaleString()} colors={colors} />
              <View style={styles.statDivider} />
              <StatBox label="Guests" value={event.guest_count} colors={colors} />
              <View style={styles.statDivider} />
              {isWedding
                ? <StatBox label="Uploaders" value={event.uploader_count} sub={pendingCount > 0 ? `${pendingCount} pending` : undefined} colors={colors} />
                : <StatBox label="Contributors" value="Open" colors={colors} />
              }
            </View>
          </View>

          {/* Invite (Wedding only) */}
          {isWedding && (
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>Photographer Invite</Text>
              <View style={styles.inviteCard}>
                <LinearGradient colors={colors.gradientSubtle} style={StyleSheet.absoluteFill} />
                <View style={styles.inviteLinkRow}>
                  <Link2 color={colors.primary} size={16} />
                  <Text style={styles.inviteLink} numberOfLines={1}>
                    {event.invite_link ?? "Generate invite link first"}
                  </Text>
                </View>
                <View style={styles.inviteBtnRow}>
                  <TouchableOpacity style={styles.inviteBtn} onPress={handleCopyLink}>
                    <Copy color={colors.primary} size={15} />
                    <Text style={styles.inviteBtnText}>Copy</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.inviteBtn, styles.inviteBtnPrimary]} onPress={handleShareLink}>
                    <LinearGradient colors={colors.gradientPrimary} style={StyleSheet.absoluteFill} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} />
                    <Text style={[styles.inviteBtnText, { color: "white" }]}>Share via WhatsApp</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          )}

          {/* Actions */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Actions</Text>
            <View style={styles.actionsList}>
              <ActionCard icon={<Images color={colors.primary} size={22} />} title="View Gallery" subtitle={`${event.photo_count.toLocaleString()} photos in this event`} onPress={() => router.push(`/events/${event.id}/gallery` as any)} gradient colors={colors} />
              <ActionCard icon={<QrCode color={colors.accent} size={22} />} title="Guest QR Code" subtitle="Display at venue for guests to scan and join" onPress={() => router.push(`/events/${event.id}/qr` as any)} colors={colors} />
              {isWedding && (
                <ActionCard icon={<Users color={colors.warning} size={22} />} title="Manage Uploaders" subtitle="Approve or reject photographer requests" onPress={() => router.push(`/events/${event.id}/uploaders` as any)} badge={pendingCount} colors={colors} />
              )}
              <ActionCard icon={<Camera color={colors.success} size={22} />} title="Upload Photos" subtitle="Add photos directly from your camera roll" onPress={() => router.push(`/events/${event.id}/upload` as any)} colors={colors} />
            </View>
          </View>
        </ScrollView>

        <ModernAlert 
          isVisible={showCopyAlert}
          onClose={() => setShowCopyAlert(false)}
          title="Copied Successfully!"
          message={`The photographer invitation gateway link is locked and loaded:\n\n${event.invite_link}`}
          onConfirm={() => setShowCopyAlert(false)}
          confirmText="Awesome"
          cancelText="Close"
          type="success"
        />
      </SafeAreaView>
    </View>
  );
}

const makeStyles = (c: ThemeColors) => StyleSheet.create({
  root: { flex: 1, backgroundColor: c.background },
  safe: { flex: 1 },
  topBar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md },
  backBtn: { width: 40, height: 40, borderRadius: Radii.sm, backgroundColor: c.surface, borderWidth: 1, borderColor: c.border, alignItems: "center", justifyContent: "center" },
  topTitle: { fontSize: 14, fontWeight: "800", color: c.textSecondary, textTransform: "uppercase", letterSpacing: 1, flex: 1, textAlign: "center" },
  content: { paddingHorizontal: Spacing.lg, paddingBottom: Spacing.xxl },
  hero: { marginBottom: Spacing.xl },
  heroMeta: { flexDirection: "row", gap: Spacing.sm, marginBottom: Spacing.md, flexWrap: "wrap" },
  typeChip: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 10, paddingVertical: 4, borderRadius: Radii.full },
  typeText: { fontSize: 11, fontWeight: "800", letterSpacing: 0.5 },
  datePill: { flexDirection: "row", alignItems: "center", gap: 5, backgroundColor: c.surface, borderWidth: 1, borderColor: c.border, paddingHorizontal: 10, paddingVertical: 4, borderRadius: Radii.full },
  datePillText: { fontSize: 11, fontWeight: "700", color: c.textMuted },
  eventName: { fontSize: 32, fontWeight: "900", color: c.textPrimary, letterSpacing: -0.5, marginBottom: 6 },
  uploaderMode: { fontSize: 13, color: c.textMuted, fontWeight: "600", marginBottom: Spacing.lg },
  statsCard: { flexDirection: "row", alignItems: "center", backgroundColor: c.surface, borderRadius: Radii.lg, borderWidth: 1, borderColor: c.border, overflow: "hidden" },
  statDivider: { width: 1, height: 40, backgroundColor: c.border },
  section: { marginBottom: Spacing.xl },
  sectionLabel: { fontSize: 11, fontWeight: "800", color: c.textMuted, textTransform: "uppercase", letterSpacing: 1.5, marginBottom: Spacing.md },
  inviteCard: { backgroundColor: c.surface, borderRadius: Radii.lg, borderWidth: 1, borderColor: c.primaryGlowStrong, padding: Spacing.lg, gap: Spacing.md, overflow: "hidden" },
  inviteLinkRow: { flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: c.primaryGlow, borderRadius: Radii.sm, paddingHorizontal: 12, paddingVertical: 10 },
  inviteLink: { flex: 1, fontSize: 13, fontWeight: "600", color: c.primaryLight },
  inviteBtnRow: { flexDirection: "row", gap: Spacing.sm },
  inviteBtn: { flex: 1, height: 44, borderRadius: Radii.sm, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, borderWidth: 1, borderColor: c.border, backgroundColor: c.surface, overflow: "hidden" },
  inviteBtnPrimary: { borderColor: "transparent" },
  inviteBtnText: { fontSize: 13, fontWeight: "700", color: c.primary },
  actionsList: { gap: Spacing.sm },
});
