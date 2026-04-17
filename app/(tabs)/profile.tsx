import React, { useMemo, useState, useEffect } from "react";
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet, Switch, TextInput, ActivityIndicator, Alert,
} from "react-native";
import ModernAlert from "../../components/ModernAlert";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import {
  Camera, Bell, Shield, ChevronRight, LogOut, Sun, Moon, Smartphone, Edit2, Check, X, Trash2, AlertTriangle
} from "lucide-react-native";
import { Spacing, Radii, ThemeColors } from "../../constants/theme";
import { useTheme, ThemeMode } from "../../context/ThemeContext";
import { useAuthStore } from "../../store/authStore";
import { authApi } from "../../services/apiService";

export default function Profile() {
  const { colors, mode, setMode } = useTheme();
  const { user, setUser, logout: signOut } = useAuthStore();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  const [showSignOutAlert, setShowSignOutAlert] = useState(false);
  
  // Editing State
  const [isEditing, setIsEditing] = useState(false);
  const [newFirstName, setNewFirstName] = useState(user?.first_name || "");
  const [newLastName, setNewLastName] = useState(user?.last_name || "");
  const [loading, setLoading] = useState(false);

  const initials = useMemo(() => {
    if (user?.first_name && user?.last_name) {
      return (user.first_name[0] + user.last_name[0]).toUpperCase();
    }
    return (user?.username || "??").slice(0, 2).toUpperCase();
  }, [user]);

  const handleUpdateProfile = async () => {
    if (!newFirstName || !newLastName) {
      Alert.alert("Error", "Name fields cannot be empty");
      return;
    }
    
    setLoading(true);
    try {
      const response = await authApi.updateProfile({ 
        first_name: newFirstName,
        last_name: newLastName
      });
      setUser(response.data);
      setIsEditing(false);
    } catch (e: any) {
      Alert.alert("Error", "Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <View style={styles.root}>
      <LinearGradient colors={colors.gradientBackground} style={StyleSheet.absoluteFill} />
      <SafeAreaView style={styles.safe} edges={["top"]}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

          {/* Avatar Section */}
          <View style={styles.avatarSection}>
            <LinearGradient colors={colors.gradientPrimary} style={styles.avatarRing} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
              <View style={styles.avatarInner}>
                <Text style={styles.avatarInitials}>{initials}</Text>
              </View>
            </LinearGradient>
            
            <View style={styles.nameRow}>
                {isEditing ? (
                    <View style={styles.editInputContainer}>
                        <TextInput 
                            value={newFirstName}
                            onChangeText={setNewFirstName}
                            placeholder="First Name"
                            placeholderTextColor={colors.textMuted}
                            style={[styles.editInput, { color: colors.textPrimary }]}
                        />
                        <TextInput 
                            value={newLastName}
                            onChangeText={setNewLastName}
                            placeholder="Last Name"
                            placeholderTextColor={colors.textMuted}
                            style={[styles.editInput, { color: colors.textPrimary }]}
                        />
                        <TouchableOpacity onPress={handleUpdateProfile} disabled={loading}>
                            {loading ? <ActivityIndicator size="small" color={colors.primary} /> : <Check color={colors.primary} size={20} />}
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => {setIsEditing(false); setNewFirstName(user.first_name || ""); setNewLastName(user.last_name || "")}}>
                            <X color={colors.danger} size={20} />
                        </TouchableOpacity>
                    </View>
                ) : (
                    <>
                        <Text style={styles.userName}>{user.first_name} {user.last_name}</Text>
                        <TouchableOpacity onPress={() => setIsEditing(true)}>
                            <Edit2 color={colors.textMuted} size={16} />
                        </TouchableOpacity>
                    </>
                )}
            </View>
            <Text style={styles.userEmail}>{user.email}</Text>
          </View>

          {/* ─── Appearance ─────────────────────────────── */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Appearance</Text>
            <View style={styles.card}>
              <Text style={styles.settingTitle}>Theme</Text>
              <Text style={styles.settingSubtitle}>Choose how Clove looks on your device</Text>
              <View style={styles.themeToggleRow}>
                {[
                  { mode: "light", label: "Light", icon: <Sun size={16} /> },
                  { mode: "system", label: "System", icon: <Smartphone size={16} /> },
                  { mode: "dark", label: "Dark", icon: <Moon size={16} /> },
                ].map(opt => {
                  const active = mode === opt.mode;
                  return (
                    <TouchableOpacity
                      key={opt.mode}
                      style={[styles.themeOption, active && styles.themeOptionActive]}
                      onPress={() => setMode(opt.mode as ThemeMode)}
                      activeOpacity={0.8}
                    >
                      {active && (
                        <LinearGradient colors={colors.gradientPrimary} style={StyleSheet.absoluteFill} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} />
                      )}
                      {React.cloneElement(opt.icon as React.ReactElement<any>, { color: active ? "white" : colors.textMuted })}
                      <Text style={[styles.themeOptionText, active && styles.themeOptionTextActive]}>{opt.label}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          </View>


          {/* ─── Sign out ───────────────────────────────── */}
          <TouchableOpacity style={styles.signOutBtn} onPress={() => setShowSignOutAlert(true)} activeOpacity={0.8}>
            <LogOut color={colors.danger} size={18} />
            <Text style={styles.signOutText}>Sign Out</Text>
          </TouchableOpacity>

          <Text style={styles.version}>Clove v1.0.0 • Connected to SES</Text>
        </ScrollView>
      </SafeAreaView>

      {/* MODALS */}
      <ModernAlert
        isVisible={showSignOutAlert}
        onClose={() => setShowSignOutAlert(false)}
        title="Sign Out"
        message="Are you sure you want to sign out? Your credentials will be cleared from this device."
        onConfirm={() => { setShowSignOutAlert(false); signOut(); }}
        confirmText="Sign Out"
        type="danger"
      />
    </View>
  );
}

const makeStyles = (c: ThemeColors) => StyleSheet.create({
  root: { flex: 1, backgroundColor: c.background },
  safe: { flex: 1 },
  content: { paddingHorizontal: Spacing.lg, paddingBottom: Spacing.xxl },
  avatarSection: { alignItems: "center", paddingVertical: Spacing.xl, gap: 10 },
  avatarRing: { width: 88, height: 88, borderRadius: Radii.full, alignItems: "center", justifyContent: "center" },
  avatarInner: { width: 76, height: 76, borderRadius: Radii.full, backgroundColor: c.surface, alignItems: "center", justifyContent: "center" },
  avatarInitials: { fontSize: 28, fontWeight: "900", color: c.textPrimary, letterSpacing: -0.5 },
  nameRow: { flexDirection: "row", alignItems: "center", gap: 10, marginTop: 4 },
  userName: { fontSize: 22, fontWeight: "900", color: c.textPrimary, letterSpacing: -0.3 },
  userEmail: { fontSize: 14, color: c.textMuted, fontWeight: "500" },
  // Edit Profile
  editInputContainer: { flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: c.surfaceAlt, paddingHorizontal: 12, paddingVertical: 6, borderRadius: Radii.md, borderWidth: 1, borderColor: c.border },
  editInput: { fontSize: 18, fontWeight: "700", width: 150 },
  // Self-destruct input
  deletionInput: { width: "100%", height: 50, borderWidth: 1, borderRadius: Radii.md, textAlign: "center", fontSize: 24, fontWeight: "bold", letterSpacing: 8, marginTop: 12 },
  
  selfieBadge: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 14, paddingVertical: 7, borderRadius: Radii.full, marginTop: 4 },
  selfieBadgeText: { fontSize: 13, fontWeight: "700" },
  section: { marginBottom: Spacing.lg },
  sectionLabel: { fontSize: 11, fontWeight: "800", color: c.textMuted, textTransform: "uppercase", letterSpacing: 1.5, marginBottom: Spacing.sm },
  card: { backgroundColor: c.surface, borderRadius: Radii.lg, borderWidth: 1, borderColor: c.border, paddingHorizontal: Spacing.md, paddingVertical: Spacing.md, gap: Spacing.sm },
  settingRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  settingRowLeft: { flexDirection: "row", alignItems: "center", gap: 12, flex: 1 },
  settingTitle: { fontSize: 14, fontWeight: "700", color: c.textPrimary },
  settingSubtitle: { fontSize: 12, color: c.textMuted, fontWeight: "500" },
  // Theme toggle
  themeToggleRow: { flexDirection: "row", gap: Spacing.sm, marginTop: 4 },
  themeOption: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, paddingVertical: 10, borderRadius: Radii.sm, borderWidth: 1, borderColor: c.border, backgroundColor: c.surfaceAlt, overflow: "hidden" },
  themeOptionActive: { borderColor: c.primary },
  themeOptionText: { fontSize: 12, fontWeight: "700", color: c.textMuted },
  themeOptionTextActive: { color: "white" },
  // Sign out
  signOutBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, height: 52, borderRadius: Radii.lg, borderWidth: 1, borderColor: c.dangerBg, backgroundColor: c.dangerBg, marginVertical: Spacing.lg },
  signOutText: { fontSize: 15, fontWeight: "800", color: c.danger },
  version: { fontSize: 12, color: c.textFaint, textAlign: "center", fontWeight: "500" },
});
