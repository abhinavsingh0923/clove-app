import React, { useMemo, useState } from "react";
import {
  View, Text, TextInput, TouchableOpacity, ScrollView,
  StyleSheet, Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import {
  ArrowLeft, Heart, Music, Users, Globe,
  Calendar, ChevronRight, Check, Sparkles,
} from "lucide-react-native";
import { Spacing, Radii, ThemeColors } from "../../constants/theme";
import { useTheme } from "../../context/ThemeContext";
import { eventApi } from "../../services/apiService";
import ModernCalendar from "../../components/ModernCalendar";
import ModernAlert from "../../components/ModernAlert";

type EventType = "wedding" | "party";
interface FormState { 
  name: string; 
  date: Date; 
  eventType: EventType | null; 
  location: string;
}

export default function CreateEvent() {
  const router = useRouter();
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  const [step, setStep] = useState(1);
  const [form, setForm] = useState<FormState>({
    name: "",
    date: new Date(),
    eventType: null,
    location: "",
  });
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showSuccessAlert, setShowSuccessAlert] = useState(false);
  const [loading, setLoading] = useState(false);
  const [createdEventId, setCreatedEventId] = useState<string | null>(null);

  const canProceed1 = form.name.trim().length >= 3 && form.date instanceof Date;
  const canProceed2 = form.eventType !== null;

  const EVENT_TYPES = [
    { id: "wedding" as EventType, label: "Wedding", emoji: "💍", desc: "Selective uploading — only approved photographers can contribute.", uploaderNote: "You'll designate specific photographers.", color: colors.weddingColor, bg: colors.weddingBg, Icon: Heart },
    { id: "party" as EventType, label: "Party", emoji: "🎉", desc: "Open uploading — all guests can contribute photos freely.", uploaderNote: "Everyone at the event becomes an uploader.", color: colors.partyColor, bg: colors.partyBg, Icon: Music },
  ];

  const handleCreate = async () => {
    if (!canProceed2) return;
    setLoading(true);
    try {
      // Align with DRF Model: event_name, event_type, uploader_mode, date, location
      const payload = {
        event_name: form.name,
        event_type: form.eventType,
        date: form.date.toISOString().split('T')[0],
        location: form.location,
        uploader_mode: form.eventType === 'party' ? 'open' : 'selective'
      };
      
      const response = await eventApi.createEvent(payload);
      setCreatedEventId(response.data.id);
      setShowSuccessAlert(true);
    } catch (error) {
      console.error("Create event error:", error);
      Alert.alert("Error", "Could not create event. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.root}>
      <LinearGradient colors={colors.gradientBackground} style={StyleSheet.absoluteFill} />
      <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
        {/* Header */}
        <View style={styles.topBar}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <ArrowLeft color={colors.textSecondary} size={22} />
          </TouchableOpacity>
          <Text style={styles.topTitle}>New Event</Text>
          <View style={{ width: 40 }} />
        </View>

        {/* Step indicator */}
        <View style={styles.stepRow}>
          <View style={styles.stepWrap}>
            <View style={[styles.stepCircle, step === 1 && styles.stepCircleActive]}>
              <Text style={[styles.stepNum, step === 1 && styles.stepNumActive]}>1</Text>
            </View>
            <Text style={[styles.stepLabel, step === 1 && styles.stepLabelActive]}>DETAILS</Text>
          </View>
          <View style={styles.stepLine} />
          <View style={styles.stepWrap}>
            <View style={[styles.stepCircle, step === 2 && styles.stepCircleActive]}>
              <Text style={[styles.stepNum, step === 2 && styles.stepNumActive]}>2</Text>
            </View>
            <Text style={[styles.stepLabel, step === 2 && styles.stepLabelActive]}>TYPE</Text>
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          {/* Step 1 */}
          {step === 1 && (
            <View style={styles.stepContent}>
              <Text style={styles.stepHeading}>Event Details</Text>
              <Text style={styles.stepSub}>Give your event a name and date.</Text>

              <View style={styles.field}>
                <Text style={styles.fieldLabel}>Event Name</Text>
                <TextInput style={styles.input} placeholder="e.g. Priya & Rahul Wedding" placeholderTextColor={colors.textMuted} value={form.name} onChangeText={t => setForm({ ...form, name: t })} returnKeyType="next" maxLength={60} />
                {form.name.length > 0 && <Text style={styles.charCount}>{form.name.length}/60</Text>}
              </View>

              <View style={styles.field}>
                <Text style={styles.fieldLabel}>Location</Text>
                <TextInput 
                  style={styles.input} 
                  placeholder="e.g. Grand Hyatt, Mumbai" 
                  placeholderTextColor={colors.textMuted} 
                  value={form.location} 
                  onChangeText={t => setForm({ ...form, location: t })} 
                  returnKeyType="next" 
                />
              </View>

              <View style={styles.field}>
                <Text style={styles.fieldLabel}>Date</Text>
                <TouchableOpacity
                  style={styles.dateInputRow}
                  onPress={() => setShowDatePicker(true)}
                  activeOpacity={0.7}
                >
                  <Calendar color={colors.textMuted} size={18} />
                  <Text style={[styles.inputDisplay, !form.date && { color: colors.textMuted }]}>
                    {form.date ? form.date.toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric'
                    }) : "Select a date"}
                  </Text>
                </TouchableOpacity>

                <ModernCalendar
                  isVisible={showDatePicker}
                  onClose={() => setShowDatePicker(false)}
                  selectedDate={form.date}
                  onSelectDate={(date) => setForm({ ...form, date })}
                />
                <Text style={styles.fieldHint}>Taps the field to open calendar</Text>
              </View>

              <TouchableOpacity style={[styles.primaryBtn, !canProceed1 && styles.primaryBtnDisabled]} onPress={() => canProceed1 && setStep(2)} activeOpacity={0.85}>
                <LinearGradient colors={canProceed1 ? colors.gradientPrimary : [colors.surfaceAlt, colors.surfaceAlt]} style={styles.btnGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
                  <Text style={[styles.btnText, !canProceed1 && { color: colors.textMuted }]}>Next: Event Type</Text>
                  <ChevronRight color={canProceed1 ? "white" : colors.textMuted} size={18} />
                </LinearGradient>
              </TouchableOpacity>
            </View>
          )}

          {/* Step 2 */}
          {step === 2 && (
            <View style={styles.stepContent}>
              <Text style={styles.stepHeading}>What kind of event?</Text>
              <Text style={styles.stepSub}>This controls who can upload photos.</Text>

              <View style={styles.typeGrid}>
                {EVENT_TYPES.map(ev => {
                  const selected = form.eventType === ev.id;
                  return (
                    <TouchableOpacity
                      key={ev.id}
                      style={[styles.typeCard, selected && { borderColor: ev.color, backgroundColor: ev.bg }]}
                      onPress={() => setForm({ ...form, eventType: ev.id })}
                      activeOpacity={0.85}
                    >
                      <View style={styles.typeCardTop}>
                        <Text style={styles.typeEmoji}>{ev.emoji}</Text>
                        {selected && (
                          <View style={[styles.checkCircle, { backgroundColor: ev.color }]}>
                            <Check color="white" size={12} />
                          </View>
                        )}
                      </View>
                      <Text style={[styles.typeLabel, selected && { color: ev.color }]}>{ev.label}</Text>
                      <Text style={styles.typeDesc}>{ev.desc}</Text>
                      <View style={[styles.uploaderNote, { backgroundColor: ev.bg }]}>
                        {ev.id === "wedding" ? <Users color={ev.color} size={12} /> : <Globe color={ev.color} size={12} />}
                        <Text style={[styles.uploaderNoteText, { color: ev.color }]}>{ev.uploaderNote}</Text>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {form.eventType && (
                <View style={styles.summaryCard}>
                  <Sparkles color={colors.primary} size={16} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.summaryTitle}>{form.name}</Text>
                    <Text style={styles.summaryMeta}>
                      {form.date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} · {form.eventType === "wedding" ? "Selective uploading" : "Open uploading"}
                    </Text>
                  </View>
                </View>
              )}

              <View style={styles.btnRow}>
                <TouchableOpacity style={styles.backBtnAlt} onPress={() => setStep(1)}>
                  <ArrowLeft color={colors.textMuted} size={18} />
                  <Text style={styles.backBtnText}>Back</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.createBtn, !canProceed2 && styles.primaryBtnDisabled]} onPress={handleCreate} disabled={loading} activeOpacity={0.85}>
                  <LinearGradient colors={canProceed2 ? colors.gradientPrimary : [colors.surfaceAlt, colors.surfaceAlt]} style={styles.btnGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
                    <Text style={[styles.btnText, !canProceed2 && { color: colors.textMuted }]}>{loading ? "Creating..." : "Create Event"}</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </ScrollView>
      </SafeAreaView>

      <ModernAlert
        isVisible={showSuccessAlert}
        onClose={() => setShowSuccessAlert(false)}
        title="🎉 Event Created!"
        message={`"${form.name}" is ready. Start adding photographers or share the QR code with guests.`}
        onConfirm={() => router.replace(`/events/${createdEventId}/` as any)}
        confirmText="View Event"
        type="success"
      />
    </View>
  );
}

const makeStyles = (c: ThemeColors) => StyleSheet.create({
  root: { flex: 1, backgroundColor: c.background },
  safe: { flex: 1 },
  topBar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md },
  backBtn: { width: 40, height: 40, borderRadius: Radii.sm, backgroundColor: c.surface, borderWidth: 1, borderColor: c.border, alignItems: "center", justifyContent: "center" },
  topTitle: { fontSize: 16, fontWeight: "800", color: c.textPrimary, textTransform: "uppercase", letterSpacing: 1 },
  stepRow: { flexDirection: "row", alignItems: "center", justifyContent: "center", paddingHorizontal: Spacing.xl, paddingBottom: Spacing.lg },
  stepWrap: { alignItems: "center", gap: 4 },
  stepCircle: { width: 28, height: 28, borderRadius: Radii.full, backgroundColor: c.surface, borderWidth: 1, borderColor: c.border, alignItems: "center", justifyContent: "center" },
  stepCircleActive: { backgroundColor: c.primary, borderColor: c.primary },
  stepNum: { fontSize: 12, fontWeight: "800", color: c.textMuted },
  stepNumActive: { color: "white" },
  stepLabel: { fontSize: 9, fontWeight: "700", color: c.textMuted, textTransform: "uppercase", letterSpacing: 0.5 },
  stepLabelActive: { color: c.primary },
  stepLine: { flex: 1, height: 1, backgroundColor: c.border, marginHorizontal: Spacing.sm, maxWidth: 60 },
  content: { paddingHorizontal: Spacing.lg, paddingBottom: Spacing.xxl },
  stepContent: { gap: Spacing.lg },
  stepHeading: { fontSize: 28, fontWeight: "900", color: c.textPrimary, letterSpacing: -0.5 },
  stepSub: { fontSize: 14, color: c.textMuted, fontWeight: "600", marginTop: -8 },
  field: { gap: 8 },
  fieldLabel: { fontSize: 11, fontWeight: "800", color: c.textSecondary, textTransform: "uppercase", letterSpacing: 1.5 },
  input: { backgroundColor: c.surface, borderWidth: 1, borderColor: c.border, borderRadius: Radii.sm, paddingHorizontal: 16, paddingVertical: 14, fontSize: 16, fontWeight: "600", color: c.textPrimary, flex: 1 },
  dateInputRow: { flexDirection: "row", alignItems: "center", backgroundColor: c.surface, borderWidth: 1, borderColor: c.border, borderRadius: Radii.sm, paddingHorizontal: 16, paddingVertical: 14, gap: 10 },
  inputDisplay: { fontSize: 16, fontWeight: "600", color: c.textPrimary, flex: 1 },
  fieldHint: { fontSize: 11, color: c.textMuted, fontWeight: "600" },
  charCount: { fontSize: 11, color: c.textMuted, fontWeight: "600", textAlign: "right" },
  primaryBtn: { height: 56, borderRadius: Radii.full, overflow: "hidden" },
  primaryBtnDisabled: { opacity: 0.5 },
  btnGradient: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  btnText: { color: "white", fontSize: 16, fontWeight: "800" },
  typeGrid: { gap: Spacing.md },
  typeCard: { backgroundColor: c.surface, borderRadius: Radii.lg, borderWidth: 1.5, borderColor: c.border, padding: Spacing.lg, gap: 8 },
  typeCardTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  typeEmoji: { fontSize: 32 },
  checkCircle: { width: 24, height: 24, borderRadius: Radii.full, alignItems: "center", justifyContent: "center" },
  typeLabel: { fontSize: 22, fontWeight: "900", color: c.textPrimary, letterSpacing: -0.3 },
  typeDesc: { fontSize: 13, color: c.textMuted, fontWeight: "500", lineHeight: 18 },
  uploaderNote: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 10, paddingVertical: 6, borderRadius: Radii.xs, alignSelf: "flex-start" },
  uploaderNoteText: { fontSize: 11, fontWeight: "700" },
  summaryCard: { flexDirection: "row", alignItems: "center", gap: Spacing.md, backgroundColor: c.primaryGlow, borderRadius: Radii.md, borderWidth: 1, borderColor: c.primaryGlowStrong, padding: Spacing.md },
  summaryTitle: { fontSize: 15, fontWeight: "800", color: c.textPrimary },
  summaryMeta: { fontSize: 12, color: c.primary, fontWeight: "600", marginTop: 2 },
  btnRow: { flexDirection: "row", gap: Spacing.md, alignItems: "center" },
  backBtnAlt: { flex: 1, height: 56, borderRadius: Radii.full, borderWidth: 1, borderColor: c.border, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  backBtnText: { fontSize: 14, fontWeight: "700", color: c.textMuted },
  createBtn: { flex: 2, height: 56, borderRadius: Radii.full, overflow: "hidden" },
});
