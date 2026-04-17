import React, { useMemo, useState, useEffect, useCallback } from "react";
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity, ActivityIndicator, Alert,
} from "react-native";
import ModernAlert from "../../../components/ModernAlert";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ArrowLeft, Images, RefreshCw, Trash2, X, CheckSquare, Square } from "lucide-react-native";
import { Spacing, Radii, ThemeColors } from "../../../constants/theme";
import { useTheme } from "../../../context/ThemeContext";
import { mediaApi } from "../../../services/apiService";
import { EventPhoto } from "../../../constants/Api";
import PhotoGrid from "../../../components/PhotoGrid";
import EmptyState from "../../../components/EmptyState";

export default function EventGallery() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  
  const [photos, setPhotos] = useState<EventPhoto[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Selection State
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteAlert, setShowDeleteAlert] = useState(false);

  const fetchPhotos = useCallback(async () => {
    if (!id) return;
    try {
      const res = await mediaApi.listMedia(id);
      setPhotos(res.data.images || res.data); // Handle potential variations in API response
    } catch (error) {
      console.error("Fetch gallery error:", error);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchPhotos();
  }, [fetchPhotos]);

  const toggleSelect = (id: string) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleLongPress = (id: string) => {
    setSelectionMode(true);
    setSelectedIds([id]);
  };

  const cancelSelection = () => {
    setSelectionMode(false);
    setSelectedIds([]);
  };

  const handleDelete = async () => {
    if (selectedIds.length === 0) return;
    setIsDeleting(true);
    try {
      await mediaApi.deleteMedia(selectedIds);
      setPhotos(prev => prev.filter(p => !selectedIds.includes(p.id)));
      cancelSelection();
      setShowDeleteAlert(false);
    } catch (error) {
      console.error("Delete error:", error);
      Alert.alert("Error", "Failed to delete selected photos.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <View style={styles.root}>
      <LinearGradient colors={colors.gradientBackground} style={StyleSheet.absoluteFill} />
      <SafeAreaView style={styles.safe} edges={["top"]}>
        <View style={styles.topBar}>
          <TouchableOpacity 
            style={styles.backBtn} 
            onPress={() => selectionMode ? cancelSelection() : router.back()}
          >
            {selectionMode ? <X color={colors.textSecondary} size={22} /> : <ArrowLeft color={colors.textSecondary} size={22} />}
          </TouchableOpacity>
          
          <View style={styles.topCenter}>
            <Text style={styles.topTitle}>{selectionMode ? `${selectedIds.length} Selected` : "Gallery"}</Text>
            {!selectionMode && <Text style={styles.topCount}>{photos.length} photos</Text>}
          </View>
          
          <View style={styles.topRight}>
            {selectionMode ? (
              <TouchableOpacity 
                style={[styles.actionBtn, { backgroundColor: colors.dangerBg }]} 
                onPress={() => setShowDeleteAlert(true)}
              >
                <Trash2 color={colors.danger} size={20} />
              </TouchableOpacity>
            ) : (
              <TouchableOpacity style={styles.actionBtn} onPress={fetchPhotos}>
                <RefreshCw color={colors.textSecondary} size={20} />
              </TouchableOpacity>
            )}
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          {photos.length === 0 ? (
            <EmptyState icon={<Images color={colors.primary} size={28} />} title="No photos yet" subtitle="Photos uploaded by photographers will appear here." />
          ) : (
            <PhotoGrid 
              photos={photos} 
              selectionMode={selectionMode}
              selectedIds={selectedIds}
              onToggleSelect={toggleSelect}
              onLongPress={handleLongPress}
            />
          )}
        </ScrollView>
      </SafeAreaView>

      <ModernAlert
        isVisible={showDeleteAlert}
        onClose={() => setShowDeleteAlert(false)}
        title="Delete Photos"
        message={`Are you sure you want to delete ${selectedIds.length} photos? This action cannot be undone.`}
        onConfirm={handleDelete}
        confirmText="Delete"
        type="danger"
        loading={isDeleting}
      />
    </View>
  );
}

const makeStyles = (c: ThemeColors) => StyleSheet.create({
  root: { flex: 1, backgroundColor: c.background },
  safe: { flex: 1 },
  topBar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md },
  topCenter: { flex: 1, alignItems: "center" },
  backBtn: { width: 40, height: 40, borderRadius: Radii.sm, backgroundColor: c.surface, borderWidth: 1, borderColor: c.border, alignItems: "center", justifyContent: "center" },
  actionBtn: { width: 40, height: 40, borderRadius: Radii.sm, backgroundColor: c.surface, borderWidth: 1, borderColor: c.border, alignItems: "center", justifyContent: "center" },
  topTitle: { fontSize: 14, fontWeight: "800", color: c.textSecondary, textTransform: "uppercase", letterSpacing: 1, textAlign: "center" },
  topCount: { fontSize: 11, color: c.textMuted, fontWeight: "600", textAlign: "center" },
  topRight: { width: 40, alignItems: "flex-end" },
  content: { paddingHorizontal: Spacing.lg, paddingTop: Spacing.sm, paddingBottom: Spacing.xxl },
});
