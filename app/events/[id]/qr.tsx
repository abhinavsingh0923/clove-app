import React, { useMemo, useState, useEffect } from "react";
import {
  View, Text, StyleSheet, TouchableOpacity, Share, Dimensions, ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import QRCode from "react-native-qrcode-svg";
import { ArrowLeft, Share2, QrCode, Info } from "lucide-react-native";
import { Spacing, Radii, ThemeColors } from "../../../constants/theme";
import { useTheme } from "../../../context/ThemeContext";
import { eventApi } from "../../../services/apiService";
import { CloveEvent } from "../../../constants/Api";

const { width } = Dimensions.get("window");

export default function EventQR() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  const [event, setEvent] = useState<CloveEvent | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      eventApi.getEvent(id).then(res => {
        setEvent(res.data);
        setLoading(false);
      }).catch(() => setLoading(false));
    }
  }, [id]);

  const guestUrl = useMemo(() => {
    if (!event) return "";
    // Base URL from EXPO_PUBLIC_API_URL, removing /api path
    const apiBase = process.env.EXPO_PUBLIC_API_URL || "http://localhost:8000/api";
    const webBase = apiBase.replace("/api", "");
    return `${webBase}/join/${event.id}/`;
  }, [event]);

  const handleShare = async () => {
    if (!event) return;
    try {
      await Share.share({ message: `Join "${event.name}" on Clove and find photos of yourself!\n\n${guestUrl}` });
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
      <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
        <View style={styles.topBar}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <ArrowLeft color={colors.textSecondary} size={22} />
          </TouchableOpacity>
          <Text style={styles.topTitle}>Guest QR Code</Text>
          <View style={{ width: 40 }} />
        </View>

        <View style={styles.content}>
          <View style={styles.infoCard}>
            <Info color={colors.primary} size={16} />
            <Text style={styles.infoText}>
              Display this QR code at your venue. Guests scan it to join the event and retrieve their photos.
            </Text>
          </View>

          <View style={styles.qrCard}>
            <LinearGradient
              colors={isDark ? ["#1e1b4b", "#0f172a"] : ["#eef2ff", "#f8fafc"]}
              style={StyleSheet.absoluteFill}
            />
            <View style={styles.qrHeader}>
              <QrCode color={colors.primaryLight} size={16} />
              <Text style={styles.qrHeaderText}>SCAN TO JOIN</Text>
            </View>
            <View style={styles.qrWrap}>
              <QRCode
                value={guestUrl}
                size={width * 0.58}
                color={isDark ? "#ffffff" : "#0f172a"}
                backgroundColor="transparent"
              />
            </View>
            <View style={styles.qrFooter}>
              <Text style={styles.eventName} numberOfLines={1}>{event.name}</Text>
              <Text style={styles.eventDate}>
                {new Date(event.date).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
              </Text>
            </View>
          </View>

          <TouchableOpacity style={styles.shareBtn} onPress={handleShare} activeOpacity={0.85}>
            <LinearGradient colors={colors.gradientPrimary} style={styles.shareBtnGrad} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
              <Share2 color="white" size={20} />
              <Text style={styles.shareBtnText}>Share Invite Link</Text>
            </LinearGradient>
          </TouchableOpacity>

          <Text style={styles.urlHint} numberOfLines={1}>{guestUrl}</Text>
        </View>
      </SafeAreaView>
    </View>
  );
}

const makeStyles = (c: ThemeColors) => StyleSheet.create({
  root: { flex: 1, backgroundColor: c.background },
  safe: { flex: 1 },
  topBar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md },
  backBtn: { width: 40, height: 40, borderRadius: Radii.sm, backgroundColor: c.surface, borderWidth: 1, borderColor: c.border, alignItems: "center", justifyContent: "center" },
  topTitle: { fontSize: 14, fontWeight: "800", color: c.textSecondary, textTransform: "uppercase", letterSpacing: 1 },
  content: { flex: 1, paddingHorizontal: Spacing.lg, paddingBottom: Spacing.xl, alignItems: "center", justifyContent: "center", gap: Spacing.lg },
  infoCard: { flexDirection: "row", alignItems: "flex-start", gap: 10, backgroundColor: c.primaryGlow, borderRadius: Radii.md, borderWidth: 1, borderColor: c.primaryGlowStrong, padding: 14, alignSelf: "stretch" },
  infoText: { flex: 1, fontSize: 13, color: c.primaryLight, fontWeight: "600", lineHeight: 18 },
  qrCard: { alignItems: "center", backgroundColor: c.surface, borderRadius: Radii.xxl, borderWidth: 1, borderColor: c.primaryGlowStrong, paddingVertical: Spacing.xl, paddingHorizontal: Spacing.lg, overflow: "hidden", width: "100%", gap: Spacing.lg, shadowColor: c.primary, shadowOffset: { width: 0, height: 12 }, shadowOpacity: 0.15, shadowRadius: 24, elevation: 10 },
  qrHeader: { flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: c.primaryGlow, paddingHorizontal: 14, paddingVertical: 7, borderRadius: Radii.full },
  qrHeaderText: { fontSize: 11, fontWeight: "800", color: c.primaryLight, letterSpacing: 1.5 },
  qrWrap: { padding: 16, backgroundColor: c.surfaceAlt, borderRadius: Radii.lg, borderWidth: 1, borderColor: c.border },
  qrFooter: { alignItems: "center", gap: 4 },
  eventName: { fontSize: 20, fontWeight: "900", color: c.textPrimary, letterSpacing: -0.3, textAlign: "center" },
  eventDate: { fontSize: 13, color: c.textMuted, fontWeight: "600" },
  shareBtn: { height: 56, borderRadius: Radii.full, overflow: "hidden", alignSelf: "stretch", shadowColor: c.primary, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.25, shadowRadius: 12, elevation: 8 },
  shareBtnGrad: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10 },
  shareBtnText: { color: "white", fontSize: 16, fontWeight: "800" },
  urlHint: { fontSize: 11, color: c.textFaint, fontWeight: "500", textAlign: "center" },
});
