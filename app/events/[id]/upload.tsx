import React, { useState, useMemo, useEffect, useCallback } from "react";
import {
  View, Text, StyleSheet, TouchableOpacity, Image,
  ScrollView, Alert, ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import { ArrowLeft, Camera, ImagePlus, CheckCircle, Upload, X } from "lucide-react-native";
import { Spacing, Radii, ThemeColors } from "../../../constants/theme";
import { useTheme } from "../../../context/ThemeContext";
import { eventApi, mediaApi } from "../../../services/apiService";
import { CloveEvent } from "../../../constants/Api";
import axios from "axios";

interface PendingPhoto {
  uri: string;
  id: string;
  status: "pending" | "uploading" | "done" | "error";
  filename: string;
  type: string;
}

const THUMB = 100;

export default function UploadPhotos() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  const [event, setEvent] = useState<CloveEvent | null>(null);
  const [photos, setPhotos] = useState<PendingPhoto[]>([]);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      eventApi.getEvent(id).then(res => {
        setEvent(res.data);
        setLoading(false);
      }).catch(() => setLoading(false));
    }
  }, [id]);

  const pickFromLibrary = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") { Alert.alert("Permission Required", "Library access is needed to select photos."); return; }
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, allowsMultipleSelection: true, quality: 0.85 });
    if (!result.canceled) {
      setPhotos(prev => [...prev, ...result.assets.map((a, i) => ({ 
        uri: a.uri, 
        id: `${Date.now()}_${i}`, 
        status: "pending" as const,
        filename: a.fileName || `upload_${Date.now()}_${i}.jpg`,
        type: a.mimeType || 'image/jpeg'
      }))]);
    }
  };

  const pickFromCamera = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") { Alert.alert("Permission Required", "Camera access is needed."); return; }
    const result = await ImagePicker.launchCameraAsync({ quality: 0.85 });
    if (!result.canceled) {
      setPhotos(prev => [...prev, { 
        uri: result.assets[0].uri, 
        id: `${Date.now()}`, 
        status: "pending" as const,
        filename: `camera_${Date.now()}.jpg`,
        type: 'image/jpeg'
      }]);
    }
  };

  const removePhoto = (photoId: string) => setPhotos(prev => prev.filter(p => p.id !== photoId));

  const handleUpload = async () => {
    if (photos.length === 0 || !id) return;
    setUploading(true);

    try {
      // 1. Generate Presigned URLs
      const filesInfo = photos.map(p => ({ filename: p.filename, contentType: p.type }));
      const urlRes = await mediaApi.generateUploadUrls(filesInfo, id);
      const { presignedUrls } = urlRes.data;

      // 2. Upload each file
      for (let i = 0; i < photos.length; i++) {
        const photo = photos[i];
        const presigned = presignedUrls.find((pu: any) => pu.filename === photo.filename);
        
        if (!presigned) continue;

        setPhotos(prev => prev.map(p => p.id === photo.id ? { ...p, status: "uploading" } : p));

        try {
          // Fetch binary data
          const blobRes = await fetch(photo.uri);
          const blob = await blobRes.blob();

          // PUT to S3
          await axios.put(presigned.url, blob, {
            headers: { 'Content-Type': photo.type }
          });

          setPhotos(prev => prev.map(p => p.id === photo.id ? { ...p, status: "done" } : p));
        } catch (err) {
          console.error(`Upload failed for ${photo.filename}:`, err);
          setPhotos(prev => prev.map(p => p.id === photo.id ? { ...p, status: "error" } : p));
        }
      }

      Alert.alert("✅ Upload Complete", `${photos.filter(p => p.status === 'done').length} photos added to "${event?.name}".`, [{ text: "Done", onPress: () => router.back() }]);
    } catch (error) {
      console.error("Presigned URL generation error:", error);
      Alert.alert("Upload Failed", "Could not initialize upload process.");
    } finally {
      setUploading(false);
    }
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

  const doneCount = photos.filter(p => p.status === "done").length;

  return (
    <View style={styles.root}>
      <LinearGradient colors={colors.gradientBackground} style={StyleSheet.absoluteFill} />
      <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
        <View style={styles.topBar}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <ArrowLeft color={colors.textSecondary} size={22} />
          </TouchableOpacity>
          <View>
            <Text style={styles.topTitle}>Upload Photos</Text>
            <Text style={styles.topSub} numberOfLines={1}>{event.name}</Text>
          </View>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.pickerRow}>
            <TouchableOpacity style={styles.pickerCard} onPress={pickFromLibrary} activeOpacity={0.8}>
              <LinearGradient colors={colors.gradientSubtle} style={StyleSheet.absoluteFill} />
              <ImagePlus color={colors.primary} size={28} />
              <Text style={styles.pickerLabel}>Photo Library</Text>
              <Text style={styles.pickerSub}>Select multiple</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.pickerCard} onPress={pickFromCamera} activeOpacity={0.8}>
              <Camera color={colors.accent} size={28} />
              <Text style={styles.pickerLabel}>Camera</Text>
              <Text style={styles.pickerSub}>Take a photo</Text>
            </TouchableOpacity>
          </View>

          {photos.length > 0 && (
            <View style={styles.photoGrid}>
              {photos.map(photo => (
                <View key={photo.id} style={styles.photoThumb}>
                  <Image source={{ uri: photo.uri }} style={styles.thumbImage} resizeMode="cover" />
                  {photo.status === "uploading" && (
                    <View style={styles.statusOverlay}><ActivityIndicator color="white" size="small" /></View>
                  )}
                  {photo.status === "done" && (
                    <View style={[styles.statusOverlay, styles.doneOverlay]}><CheckCircle color="white" size={22} /></View>
                  )}
                  {photo.status === "pending" && (
                    <TouchableOpacity style={styles.removeBtn} onPress={() => removePhoto(photo.id)}>
                      <X color="white" size={12} />
                    </TouchableOpacity>
                  )}
                </View>
              ))}
            </View>
          )}

          {photos.length === 0 && (
            <View style={styles.emptyHint}>
              <Upload color={colors.textFaint} size={40} />
              <Text style={styles.emptyHintText}>Select photos to upload to this event&apos;s gallery</Text>
            </View>
          )}
        </ScrollView>

        {photos.length > 0 && (
          <View style={styles.footer}>
            <TouchableOpacity style={[styles.uploadBtn, uploading && { opacity: 0.6 }]} onPress={handleUpload} disabled={uploading} activeOpacity={0.85}>
              <LinearGradient colors={colors.gradientPrimary} style={styles.uploadBtnGrad} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
                <Upload color="white" size={20} />
                <Text style={styles.uploadBtnText}>{uploading ? `Uploading... ${doneCount}/${photos.length}` : `Upload ${photos.length} Photo${photos.length > 1 ? "s" : ""}`}</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        )}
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
  pickerRow: { flexDirection: "row", gap: Spacing.md, marginBottom: Spacing.lg },
  pickerCard: { flex: 1, backgroundColor: c.surface, borderRadius: Radii.lg, borderWidth: 1, borderColor: c.border, paddingVertical: 28, alignItems: "center", gap: 8, overflow: "hidden" },
  pickerLabel: { fontSize: 14, fontWeight: "800", color: c.textPrimary },
  pickerSub: { fontSize: 11, color: c.textMuted, fontWeight: "600" },
  photoGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: Spacing.lg },
  photoThumb: { width: THUMB, height: THUMB, borderRadius: Radii.sm, overflow: "hidden", backgroundColor: c.surface, borderWidth: 1, borderColor: c.border },
  thumbImage: { width: "100%", height: "100%" },
  statusOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(0,0,0,0.55)", alignItems: "center", justifyContent: "center" },
  doneOverlay: { backgroundColor: "rgba(34,197,94,0.6)" },
  removeBtn: { position: "absolute", top: 4, right: 4, width: 20, height: 20, borderRadius: Radii.full, backgroundColor: "rgba(0,0,0,0.7)", alignItems: "center", justifyContent: "center" },
  emptyHint: { alignItems: "center", paddingVertical: Spacing.xxl, gap: Spacing.md },
  emptyHintText: { fontSize: 14, color: c.textMuted, fontWeight: "600", textAlign: "center", maxWidth: 240, lineHeight: 20 },
  footer: { paddingHorizontal: Spacing.lg, paddingBottom: Spacing.xl, paddingTop: Spacing.md },
  uploadBtn: { height: 56, borderRadius: Radii.full, overflow: "hidden" },
  uploadBtnGrad: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10 },
  uploadBtnText: { color: "white", fontSize: 16, fontWeight: "800" },
});
