import React, { useState, useMemo, useEffect } from "react";
import {
  View, Text, StyleSheet, TouchableOpacity, Image,
  ActivityIndicator, ScrollView, Modal,
  Share, Alert
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import { 
  ArrowLeft, Camera, Sparkles, Search, Images, 
  Grid2X2, Grid3X3, LayoutGrid,
  Download, X, Share2, Trash2
} from "lucide-react-native";
import { EaseView } from "react-native-ease";
import { Spacing, Radii, ThemeColors } from "../../../constants/theme";
import { useTheme } from "../../../context/ThemeContext";
import { eventApi, mediaApi } from "../../../services/apiService";
import { EventPhoto, CloveEvent } from "../../../constants/Api";
import PhotoGrid from "../../../components/PhotoGrid";
import EmptyState from "../../../components/EmptyState";
import SelfieCamera from "../../../components/SelfieCamera";
import { DownloadService } from "../../../services/DownloadService";

type Phase = "loading" | "selfie" | "searching" | "results" | "empty";

export default function MyPhotos() {
  const { eventId } = useLocalSearchParams<{ eventId: string }>();
  const router = useRouter();
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  const [event, setEvent] = useState<CloveEvent | null>(null);
  const [phase, setPhase] = useState<Phase>("loading");
  const [selfieUri, setSelfieUri] = useState<string | null>(null);
  const [myPhotos, setMyPhotos] = useState<EventPhoto[]>([]);
  const [showCamera, setShowCamera] = useState(false);
  
  // Gallery Controls
  const [numColumns, setNumColumns] = useState(2);
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isDownloading, setIsDownloading] = useState(false);

  useEffect(() => {
    if (eventId) {
      eventApi.getEvent(eventId)
        .then(res => {
          setEvent(res.data);
          setPhase("selfie");
        })
        .catch(() => {
          Alert.alert("Error", "Could not fetch event details.");
          router.back();
        });
    }
  }, [eventId]);

  const onCapture = (uri: string) => {
    setShowCamera(false);
    setSelfieUri(uri);
    runSearch(uri);
  };

  const runSearch = async (uri: string) => {
    if (!eventId) return;
    setPhase("searching");
    try {
      const response = await mediaApi.fetchGuestImages(eventId, uri);
      setMyPhotos(response.data);
      setPhase(response.data.length > 0 ? "results" : "empty");
    } catch (error) {
      console.error("Search faces error:", error);
      Alert.alert("Search Error", "Could not complete face search. Please try again.");
      setPhase("selfie");
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const handleLongPress = (id: string) => {
    setSelectionMode(true);
    setSelectedIds([id]);
  };

  const exitSelection = () => {
    setSelectionMode(false);
    setSelectedIds([]);
  };

  const downloadSelected = async () => {
    if (selectedIds.length === 0) return;
    setIsDownloading(true);
    const urls = myPhotos.filter(p => selectedIds.includes(p.id)).map(p => p.url);
    await DownloadService.saveMultiplePhotos(urls);
    setIsDownloading(false);
    exitSelection();
  };

  const downloadAll = async () => {
    setIsDownloading(true);
    const urls = myPhotos.map(p => p.url);
    await DownloadService.saveMultiplePhotos(urls);
    setIsDownloading(false);
  };

  const handleShare = async () => {
    if (selectedIds.length === 0) return;
    const urls = myPhotos.filter(p => selectedIds.includes(p.id)).map(p => p.url);
    try {
       await Share.share({
         message: `Check out these ${urls.length} photos from Clove!`,
         url: urls[0], // Share's library often only supports one URL natively on some platforms
       });
    } catch {}
  };

  if (phase === "loading" || !event) {
    return (
      <View style={styles.root}>
        <LinearGradient colors={colors.gradientBackground} style={StyleSheet.absoluteFill} />
        <SafeAreaView style={[styles.safe, styles.center]}>
          <ActivityIndicator size="large" color={colors.primary} />
        </SafeAreaView>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <LinearGradient colors={colors.gradientBackground} style={StyleSheet.absoluteFill} />
      
      <SafeAreaView style={styles.safe} edges={["top"]}>
        {/* Header */}
        <View style={styles.topBar}>
          <TouchableOpacity 
            style={styles.backBtn} 
            onPress={() => selectionMode ? exitSelection() : router.back()}
          >
            {selectionMode ? <X color={colors.textPrimary} size={22} /> : <ArrowLeft color={colors.textSecondary} size={22} />}
          </TouchableOpacity>
          
          <View style={styles.topCenter}>
            <Text style={styles.topTitle}>{selectionMode ? `${selectedIds.length} Selected` : "My Photos"}</Text>
            {!selectionMode && <Text style={styles.topSub} numberOfLines={1}>{event?.name}</Text>}
          </View>

          {selectionMode ? (
            <TouchableOpacity onPress={() => setSelectedIds(myPhotos.map(p => p.id))}>
               <Text style={styles.selectAllText}>All</Text>
            </TouchableOpacity>
          ) : selfieUri ? (
            <TouchableOpacity onPress={() => { setPhase("selfie"); setSelfieUri(null); }}>
              <Image source={{ uri: selfieUri }} style={styles.selfieThumb} />
            </TouchableOpacity>
          ) : <View style={{ width: 40 }} />}
        </View>

        {/* Results Toolbar */}
        {phase === "results" && !selectionMode && (
          <EaseView 
            initialAnimate={{ translateY: 20, opacity: 0 }}
            animate={{ translateY: 0, opacity: 1 }}
            transition={{ transform: { type: 'spring', damping: 20 }, opacity: { type: 'timing', duration: 300 } }} 
            style={styles.toolbar}
          >
            <View style={styles.gridBtns}>
              <TouchableOpacity onPress={() => setNumColumns(2)} style={[styles.gridBtn, numColumns === 2 && styles.gridBtnActive]}>
                <Grid2X2 color={numColumns === 2 ? colors.primary : colors.textMuted} size={18} />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setNumColumns(3)} style={[styles.gridBtn, numColumns === 3 && styles.gridBtnActive]}>
                <Grid3X3 color={numColumns === 3 ? colors.primary : colors.textMuted} size={18} />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setNumColumns(4)} style={[styles.gridBtn, numColumns === 4 && styles.gridBtnActive]}>
                <LayoutGrid color={numColumns === 4 ? colors.primary : colors.textMuted} size={18} />
              </TouchableOpacity>
            </View>
            <TouchableOpacity style={styles.downloadAllBtn} onPress={downloadAll} disabled={isDownloading}>
               {isDownloading ? <ActivityIndicator size="small" color={colors.primary} /> : (
                 <>
                   <Download color={colors.primary} size={16} />
                   <Text style={styles.downloadAllText}>Save All</Text>
                 </>
               )}
            </TouchableOpacity>
          </EaseView>
        )}

        {/* Content Phases */}
        {phase === "selfie" && (
          <View style={styles.centreContent}>
            <LinearGradient colors={colors.gradientPrimary} style={styles.cameraRing} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
              <View style={styles.cameraInner}><Camera color={colors.primary} size={40} /></View>
            </LinearGradient>
            <Text style={styles.selfieTitle}>Find Your Photos</Text>
            <Text style={styles.selfieSub}>Take a quick selfie and our AI will scan the event gallery to find photos of you.</Text>
            <View style={styles.featureList}>
              {["Face matching · Powered by AI", "Your selfie is never stored", "Results in under 5 seconds"].map(f => (
                <View key={f} style={styles.featureRow}>
                  <Sparkles color={colors.primary} size={14} />
                  <Text style={styles.featureText}>{f}</Text>
                </View>
              ))}
            </View>
            <TouchableOpacity style={styles.selfieBtn} onPress={() => setShowCamera(true)} activeOpacity={0.85}>
              <LinearGradient colors={colors.gradientPrimary} style={styles.selfieBtnGrad} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
                <Camera color="white" size={22} />
                <Text style={styles.selfieBtnText}>Take a Selfie</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        )}

        {phase === "searching" && (
          <View style={styles.centreContent}>
            {selfieUri && <Image source={{ uri: selfieUri }} style={styles.selfiePreview} />}
            <ActivityIndicator color={colors.primary} size="large" />
            <Text style={styles.searchingTitle}>Scanning Gallery...</Text>
            <Text style={styles.searchingSub}>AI is comparing your face against {event?.photo_count?.toLocaleString() || "0"} photos in this event</Text>
          </View>
        )}

        {phase === "results" && (
          <ScrollView contentContainerStyle={styles.resultsContent} showsVerticalScrollIndicator={false}>
            {!selectionMode && (
              <View style={styles.resultsHeader}>
                <View style={styles.resultsBadge}>
                  <Images color={colors.primary} size={14} />
                  <Text style={styles.resultsBadgeText}>{myPhotos.length} Photos Found</Text>
                </View>
                <Text style={styles.resultsTitle}>Your Photos 🎉</Text>
              </View>
            )}
            <PhotoGrid 
              photos={myPhotos} 
              numColumns={numColumns} 
              selectionMode={selectionMode}
              selectedIds={selectedIds}
              onToggleSelect={toggleSelect}
              onLongPress={handleLongPress}
            />
            <View style={{ height: 120 }} />
          </ScrollView>
        )}

        {phase === "empty" && (
          <View style={styles.centreContent}>
            <EmptyState icon={<Search color={colors.primary} size={28} />} title="No photos found" subtitle={`We couldn't find photos of you in "${event.name}". Try again with better lighting.`} />
            <TouchableOpacity style={styles.retryBtn} onPress={() => setPhase("selfie")}>
              <Camera color={colors.primary} size={18} />
              <Text style={styles.retryBtnText}>Try Again</Text>
            </TouchableOpacity>
          </View>
        )}
      </SafeAreaView>

      {/* Selection FAB */}
      {selectionMode && (
        <EaseView 
          initialAnimate={{ translateY: 100, opacity: 0 }} 
          animate={{ translateY: 0, opacity: 1 }}
          transition={{ transform: { type: 'spring', damping: 25 }, opacity: { type: 'timing', duration: 400 } }} 
          style={styles.fabContainer}
        >
          <View style={styles.fab}>
            <TouchableOpacity style={styles.fabIconBtn} onPress={handleShare}>
              <Share2 color="white" size={22} />
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.fabMainBtn} onPress={downloadSelected} disabled={isDownloading}>
              {isDownloading ? <ActivityIndicator size="small" color="white" /> : (
                <>
                  <Download color="white" size={22} />
                  <Text style={styles.fabMainText}>Save ({selectedIds.length})</Text>
                </>
              )}
            </TouchableOpacity>

            <TouchableOpacity style={styles.fabIconBtn}>
              <Trash2 color="white" size={22} />
            </TouchableOpacity>
          </View>
        </EaseView>
      )}

      <Modal visible={showCamera} animationType="slide">
        <SelfieCamera onCapture={onCapture} onClose={() => setShowCamera(false)} />
      </Modal>
    </View>
  );
}

const makeStyles = (c: ThemeColors) => StyleSheet.create({
  root: { flex: 1, backgroundColor: c.background },
  safe: { flex: 1 },
  center: { alignItems: 'center', justifyContent: 'center' },
  topBar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm },
  topCenter: { flex: 1, alignItems: "center" },
  backBtn: { width: 40, height: 40, borderRadius: Radii.sm, backgroundColor: c.surface, borderWidth: 1, borderColor: c.border, alignItems: "center", justifyContent: "center" },
  topTitle: { fontSize: 16, fontWeight: "900", color: c.textPrimary, letterSpacing: -0.5 },
  topSub: { fontSize: 11, color: c.textMuted, fontWeight: "600" },
  selectAllText: { color: c.primary, fontWeight: '800', fontSize: 14 },
  selfieThumb: { width: 36, height: 36, borderRadius: Radii.full, borderWidth: 2, borderColor: c.primary },
  toolbar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, marginBottom: Spacing.xs },
  gridBtns: { flexDirection: 'row', backgroundColor: c.surface, borderRadius: Radii.full, padding: 4, borderWidth: 1, borderColor: c.border },
  gridBtn: { padding: 8, borderRadius: Radii.full },
  gridBtnActive: { backgroundColor: c.background, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 2 },
  downloadAllBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: c.primaryGlow, paddingHorizontal: 16, paddingVertical: 8, borderRadius: Radii.full, borderWidth: 1, borderColor: c.primaryGlowStrong },
  downloadAllText: { fontSize: 12, fontWeight: '800', color: c.primary },
  centreContent: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: Spacing.xl, gap: Spacing.lg },
  cameraRing: { width: 100, height: 100, borderRadius: Radii.full, alignItems: "center", justifyContent: "center" },
  cameraInner: { width: 86, height: 86, borderRadius: Radii.full, backgroundColor: c.background, alignItems: "center", justifyContent: "center" },
  selfieTitle: { fontSize: 28, fontWeight: "900", color: c.textPrimary, textAlign: "center", letterSpacing: -0.5 },
  selfieSub: { fontSize: 15, color: c.textMuted, textAlign: "center", lineHeight: 22, fontWeight: "500" },
  featureList: { gap: 10, alignSelf: "stretch" },
  featureRow: { flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: c.surface, borderRadius: Radii.sm, borderWidth: 1, borderColor: c.border, paddingHorizontal: 14, paddingVertical: 10 },
  featureText: { fontSize: 13, color: c.textSecondary, fontWeight: "600" },
  selfieBtn: { height: 58, borderRadius: Radii.full, overflow: "hidden", alignSelf: "stretch", shadowColor: c.primary, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.3, shadowRadius: 16, elevation: 10 },
  selfieBtnGrad: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 12 },
  selfieBtnText: { color: "white", fontSize: 17, fontWeight: "900" },
  selfiePreview: { width: 100, height: 100, borderRadius: Radii.full, borderWidth: 3, borderColor: c.primary },
  searchingTitle: { fontSize: 22, fontWeight: "800", color: c.textPrimary, textAlign: "center" },
  searchingSub: { fontSize: 14, color: c.textMuted, textAlign: "center", lineHeight: 22, fontWeight: "500" },
  resultsContent: { paddingHorizontal: Spacing.lg, paddingBottom: Spacing.xxl },
  resultsHeader: { alignItems: "flex-start", marginBottom: Spacing.lg, gap: 6 },
  resultsBadge: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: c.primaryGlow, borderRadius: Radii.full, paddingHorizontal: 12, paddingVertical: 5 },
  resultsBadgeText: { fontSize: 11, fontWeight: "800", color: c.primary },
  resultsTitle: { fontSize: 32, fontWeight: "900", color: c.textPrimary, letterSpacing: -0.5 },
  retryBtn: { flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: c.primaryGlow, borderRadius: Radii.full, paddingHorizontal: 20, paddingVertical: 12, borderWidth: 1, borderColor: c.primaryGlowStrong },
  retryBtnText: { fontSize: 14, fontWeight: "700", color: c.primary },
  fabContainer: { position: 'absolute', bottom: 40, left: 20, right: 20, alignItems: 'center' },
  fab: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1a1a1a', borderRadius: Radii.full, padding: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.4, shadowRadius: 20, elevation: 12 },
  fabIconBtn: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  fabMainBtn: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: c.primary, paddingHorizontal: 20, paddingVertical: 12, borderRadius: Radii.full, marginHorizontal: 8 },
  fabMainText: { color: 'white', fontWeight: '900', fontSize: 14 },
});
