import React, { useState, useMemo, useEffect } from "react";
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Camera, Calendar, Heart, Music, CheckCircle, X, LogIn } from "lucide-react-native";
import { Spacing, Radii, ThemeColors } from "../../constants/theme";
import { useTheme } from "../../context/ThemeContext";
import { useAuthStore } from "../../store/authStore";
import { inviteApi } from "../../services/apiService";
import { DeepLinkService } from "../../services/DeepLinkService";

export default function InviteLanding() {
  const { token } = useLocalSearchParams<{ token: string }>();
  const router = useRouter();
  const { colors } = useTheme();
  const { isAuthenticated } = useAuthStore();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [eventData, setEventData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;

    const fetchInviteDetails = async () => {
      try {
        setLoading(true);
        const response = await inviteApi.getUploaderInviteDetail(token);
        setEventData(response.data);
      } catch (err: any) {
        console.error("Invite detail fetch failed:", err);
        setError(err.response?.data?.error || "Invalid invitation");
      } finally {
        setLoading(false);
      }
    };

    fetchInviteDetails();
  }, [token]);

  const handleAccept = async () => {
    if (!isAuthenticated) {
      if (token) {
        await DeepLinkService.saveUploaderToken(token);
      }
      
      Alert.alert(
        "Login Required",
        "You need to sign in or create an account to accept this invitation as an uploader.",
        [
          { text: "Cancel", style: "cancel" },
          { 
            text: "Login", 
            onPress: () => router.push("/(auth)/login" as any) 
          }
        ]
      );
      return;
    }

    try {
      setSubmitting(true);
      await inviteApi.joinAsUploader(token!);
      setAccepted(true);
    } catch (err: any) {
      const msg = err.response?.data?.message || err.response?.data?.error || "Failed to accept invite";
      Alert.alert("Invitation", msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.root}>
        <LinearGradient colors={colors.gradientBackground} style={StyleSheet.absoluteFill} />
        <SafeAreaView style={[styles.safe, styles.center]}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={{ color: colors.textMuted, marginTop: 10 }}>Fetching invitation details...</Text>
        </SafeAreaView>
      </View>
    );
  }

  if (error || !eventData) {
    return (
      <View style={styles.root}>
        <LinearGradient colors={colors.gradientBackground} style={StyleSheet.absoluteFill} />
        <SafeAreaView style={[styles.safe, styles.center]}>
          <View style={[styles.iconCircle, { backgroundColor: colors.dangerBg }]}>
            <X color={colors.danger} size={32} />
          </View>
          <Text style={styles.errorTitle}>Invalid Invite</Text>
          <Text style={styles.errorSub}>{error || "This invitation link is invalid or has expired."}</Text>
          <TouchableOpacity style={styles.backLink} onPress={() => router.replace("/" as any)}>
            <Text style={styles.backLinkText}>Go to Dashboard</Text>
          </TouchableOpacity>
        </SafeAreaView>
      </View>
    );
  }

  if (accepted) {
    return (
      <View style={styles.root}>
        <LinearGradient colors={colors.gradientBackground} style={StyleSheet.absoluteFill} />
        <SafeAreaView style={[styles.safe, styles.center]}>
          <LinearGradient colors={colors.gradientPrimary} style={styles.successRing} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
            <CheckCircle color="white" size={40} />
          </LinearGradient>
          <Text style={styles.successTitle}>Requests Sent! 🎉</Text>
          <Text style={styles.successSub}>
            Your request to join {eventData.event_name} has been sent.{"\n"}
            The host ({eventData.host_name}) will notify you once approved.
          </Text>
          <TouchableOpacity style={styles.primaryBtn} onPress={() => router.replace("/" as any)}>
            <LinearGradient colors={colors.gradientPrimary} style={styles.btnGrad} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
              <Text style={styles.btnText}>Back to Dashboard</Text>
            </LinearGradient>
          </TouchableOpacity>
        </SafeAreaView>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <LinearGradient colors={colors.gradientBackground} style={StyleSheet.absoluteFill} />
      <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
        <View style={styles.dismissRow}>
          <TouchableOpacity style={styles.dismissBtn} onPress={() => router.back()}>
            <X color={colors.textMuted} size={20} />
          </TouchableOpacity>
        </View>

        <View style={styles.content}>
          <View style={styles.inviteBadge}>
            <Camera color={colors.primary} size={14} />
            <Text style={styles.inviteBadgeText}>PHOTOGRAPHER INVITATION</Text>
          </View>

          <View style={[styles.typeIcon, { backgroundColor: colors.surface }]}>
            <Text style={{ fontSize: 48 }}>📸</Text>
          </View>

          <Text style={styles.eventName}>{eventData.event_name}</Text>
          <Text style={{ color: colors.textMuted, fontSize: 16 }}>Hosted by {eventData.host_name}</Text>

          <View style={styles.infoCard}>
            <Text style={styles.infoCardTitle}>About this Role</Text>
            <Text style={styles.infoCardText}>
              You are being invited as an official uploader for this event. 
              Once approved, you can contribute photos to the shared gallery.
            </Text>
          </View>

          <TouchableOpacity 
            style={[styles.primaryBtn, submitting && { opacity: 0.7 }]} 
            onPress={handleAccept} 
            disabled={submitting} 
            activeOpacity={0.85}
          >
            <LinearGradient colors={colors.gradientPrimary} style={styles.btnGrad} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
              {submitting ? (
                <ActivityIndicator color="white" size="small" />
              ) : (
                <>
                  {!isAuthenticated && <LogIn color="white" size={18} />}
                  <Text style={styles.btnText}>
                    {isAuthenticated ? "Accept Invitation" : "Login to Accept"}
                  </Text>
                </>
              )}
            </LinearGradient>
          </TouchableOpacity>

          <Text style={styles.disclaimer}>
            {isAuthenticated 
              ? "The event host must approve your request before you can start uploading."
              : "You need to be logged in to join this event."}
          </Text>
        </View>
      </SafeAreaView>
    </View>
  );
}

const makeStyles = (c: ThemeColors) => StyleSheet.create({
  root: { flex: 1, backgroundColor: c.background },
  safe: { flex: 1 },
  center: { alignItems: "center", justifyContent: "center", gap: Spacing.lg, paddingHorizontal: Spacing.xl },
  dismissRow: { alignItems: "flex-end", paddingHorizontal: Spacing.lg, paddingTop: Spacing.md },
  dismissBtn: { width: 36, height: 36, borderRadius: Radii.full, backgroundColor: c.surface, borderWidth: 1, borderColor: c.border, alignItems: "center", justifyContent: "center" },
  content: { flex: 1, paddingHorizontal: Spacing.xl, alignItems: "center", justifyContent: "center", gap: Spacing.lg },
  inviteBadge: { flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: c.primaryGlow, paddingHorizontal: 14, paddingVertical: 8, borderRadius: Radii.full, borderWidth: 1, borderColor: c.primaryGlowStrong },
  inviteBadgeText: { fontSize: 11, fontWeight: "800", color: c.primary, letterSpacing: 1.5 },
  typeIcon: { width: 96, height: 96, borderRadius: Radii.xl, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: c.border },
  eventName: { fontSize: 28, fontWeight: "900", color: c.textPrimary, textAlign: "center", letterSpacing: -0.5 },
  infoCard: { backgroundColor: c.surface, borderRadius: Radii.lg, borderWidth: 1, borderColor: c.border, padding: Spacing.lg, gap: 6, alignSelf: "stretch" },
  infoCardTitle: { fontSize: 13, fontWeight: "800", color: c.textPrimary },
  infoCardText: { fontSize: 13, color: c.textMuted, fontWeight: "500", lineHeight: 20 },
  primaryBtn: { height: 56, borderRadius: Radii.full, overflow: "hidden", alignSelf: "stretch" },
  btnGrad: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10 },
  btnText: { color: "white", fontSize: 16, fontWeight: "800" },
  disclaimer: { fontSize: 12, color: c.textMuted, textAlign: "center", fontWeight: "500", lineHeight: 18 },
  iconCircle: { width: 88, height: 88, borderRadius: Radii.full, alignItems: "center", justifyContent: "center" },
  errorTitle: { fontSize: 24, fontWeight: "900", color: c.textPrimary },
  errorSub: { fontSize: 14, color: c.textMuted, textAlign: "center", lineHeight: 20 },
  backLink: { backgroundColor: c.primaryGlow, borderRadius: Radii.full, paddingHorizontal: 20, paddingVertical: 10, borderWidth: 1, borderColor: c.primaryGlowStrong },
  backLinkText: { fontSize: 14, fontWeight: "700", color: c.primary },
  successRing: { width: 88, height: 88, borderRadius: Radii.full, alignItems: "center", justifyContent: "center" },
  successTitle: { fontSize: 32, fontWeight: "900", color: c.textPrimary },
  successSub: { fontSize: 15, color: c.textMuted, textAlign: "center", lineHeight: 22 },
});
