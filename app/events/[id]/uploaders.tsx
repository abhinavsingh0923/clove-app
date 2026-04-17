import React, { useState, useMemo, useEffect, useCallback } from "react";
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity, Alert, ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ArrowLeft, Users, CheckCircle, XCircle, Clock } from "lucide-react-native";
import { Spacing, Radii, ThemeColors } from "../../../constants/theme";
import { useTheme } from "../../../context/ThemeContext";
import { eventApi } from "../../../services/apiService";
import UploaderTag from "../../../components/UploaderTag";
import EmptyState from "../../../components/EmptyState";
import { Uploader, CloveEvent } from "../../../constants/Api";

export default function ManageUploaders() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  const [event, setEvent] = useState<CloveEvent | null>(null);
  const [uploaders, setUploaders] = useState<Uploader[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    if (!id) return;
    try {
      const [eventRes, participantsRes] = await Promise.all([
        eventApi.getEvent(id),
        eventApi.listParticipants(id),
      ]);
      setEvent(eventRes.data);
      setUploaders(participantsRes.data);
    } catch (error) {
      console.error("Fetch uploaders error:", error);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const pending = uploaders.filter(u => u.status === "pending");
  const approved = uploaders.filter(u => u.status === "approved");

  const handleApprove = async (uid: string) => {
    try {
      if (!id) return;
      await eventApi.updateParticipantStatus(id, uid, "approved");
      setUploaders(prev => prev.map(u => u.id === uid ? { ...u, status: "approved" as const } : u));
      Alert.alert("✅ Approved", "Photographer has been approved and notified.");
    } catch (error) {
      Alert.alert("Error", "Failed to approve photographer.");
    }
  };

  const handleReject = async (uid: string) => {
    Alert.alert("Reject Photographer?", "They will lose uploader access.", [
      { text: "Cancel", style: "cancel" },
      { text: "Reject", style: "destructive", onPress: async () => {
        try {
          if (!id) return;
          await eventApi.updateParticipantStatus(id, uid, "rejected");
          setUploaders(prev => prev.map(u => u.id === uid ? { ...u, status: "rejected" as const } : u));
        } catch (error) {
          Alert.alert("Error", "Failed to reject photographer.");
        }
      }},
    ]);
  };

  return (
    <View style={styles.root}>
      <LinearGradient colors={colors.gradientBackground} style={StyleSheet.absoluteFill} />
      <SafeAreaView style={styles.safe} edges={["top"]}>
        <View style={styles.topBar}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <ArrowLeft color={colors.textSecondary} size={22} />
          </TouchableOpacity>
          <View>
            <Text style={styles.topTitle}>Uploaders</Text>
            <Text style={styles.topSub}>{event?.name || "Loading..."}</Text>
          </View>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          {pending.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Clock color={colors.warning} size={14} />
                <Text style={[styles.sectionLabel, { color: colors.warning }]}>Awaiting Approval ({pending.length})</Text>
              </View>
              {pending.map(u => (
                <View key={u.id} style={styles.pendingCard}>
                  <UploaderTag name={u.name} status="pending" />
                  <View style={styles.actionRow}>
                    <TouchableOpacity style={[styles.actionBtn, styles.rejectBtn]} onPress={() => handleReject(u.id)}>
                      <XCircle color={colors.danger} size={16} />
                      <Text style={[styles.actionBtnText, { color: colors.danger }]}>Reject</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.actionBtn, styles.approveBtn]} onPress={() => handleApprove(u.id)}>
                      <LinearGradient colors={[colors.success, "#16a34a"]} style={StyleSheet.absoluteFill} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} />
                      <CheckCircle color="white" size={16} />
                      <Text style={[styles.actionBtnText, { color: "white" }]}>Approve</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
            </View>
          )}

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <CheckCircle color={colors.success} size={14} />
              <Text style={[styles.sectionLabel, { color: colors.success }]}>Approved ({approved.length})</Text>
            </View>
            {approved.length === 0 ? (
              <EmptyState icon={<Users color={colors.primary} size={26} />} title="No approved photographers yet" subtitle="Share the invite link to invite your photographers." />
            ) : (
              approved.map(u => (
                <UploaderTag key={u.id} name={u.name} status="approved" photoCount={u.photo_count} style={styles.uploaderRow} />
              ))
            )}
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const makeStyles = (c: ThemeColors) => StyleSheet.create({
  root: { flex: 1, backgroundColor: c.background },
  safe: { flex: 1 },
  topBar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md },
  backBtn: { width: 40, height: 40, borderRadius: Radii.sm, backgroundColor: c.surface, borderWidth: 1, borderColor: c.border, alignItems: "center", justifyContent: "center" },
  topTitle: { fontSize: 14, fontWeight: "800", color: c.textSecondary, textTransform: "uppercase", letterSpacing: 1, textAlign: "center" },
  topSub: { fontSize: 11, color: c.textMuted, fontWeight: "600", textAlign: "center" },
  content: { paddingHorizontal: Spacing.lg, paddingBottom: Spacing.xxl },
  section: { marginBottom: Spacing.xl },
  sectionHeader: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: Spacing.md },
  sectionLabel: { fontSize: 11, fontWeight: "800", textTransform: "uppercase", letterSpacing: 1.5 },
  pendingCard: { backgroundColor: c.surface, borderRadius: Radii.md, borderWidth: 1, borderColor: c.border, marginBottom: Spacing.sm, overflow: "hidden" },
  actionRow: { flexDirection: "row", gap: Spacing.sm, paddingHorizontal: Spacing.md, paddingBottom: Spacing.md },
  actionBtn: { flex: 1, height: 40, borderRadius: Radii.sm, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, overflow: "hidden", borderWidth: 1 },
  rejectBtn: { borderColor: c.danger + "40", backgroundColor: c.dangerBg },
  approveBtn: { borderColor: "transparent", backgroundColor: c.success },
  actionBtnText: { fontSize: 13, fontWeight: "800" },
  uploaderRow: { marginBottom: Spacing.sm },
});
