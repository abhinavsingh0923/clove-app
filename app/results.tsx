import React, { useMemo, useCallback, useState, useEffect } from "react";
import {
  View, Text, FlatList, Image, StyleSheet,
  Dimensions, TouchableOpacity, Share, ActivityIndicator
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { Share2, ArrowLeft, ImageIcon } from "lucide-react-native";
import { useTheme } from "../context/ThemeContext";
import { mediaApi } from "../services/apiService";
import { ThemeColors } from "../constants/theme";

const { width } = Dimensions.get("window");

export default function Results() {
  const { images } = useLocalSearchParams();
  const router = useRouter();
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  const [s3BaseUrl, setS3BaseUrl] = useState<string>("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    mediaApi.getConfig()
      .then(res => setS3BaseUrl(res.data.base_url))
      .catch(err => console.error("Failed to fetch S3 config:", err))
      .finally(() => setLoading(false));
  }, []);

  const parsedImages = useMemo(() => {
    if (!images) return [];
    try {
      if (typeof images === 'string') {
        return JSON.parse(images);
      }
      if (Array.isArray(images)) return images;
      return [];
    } catch (e) {
      console.warn("Failed to parse images:", e);
      return [];
    }
  }, [images]);

  const handleShare = async (url: string) => {
    try {
      await Share.share({ url, message: "Found my photo on Clove!" });
    } catch (error) {
      console.error(error);
    }
  };

  const renderItem = useCallback(({ item }: { item: any }) => {
    const photoUrl = item.url || `${s3BaseUrl}${item.s3_key || item.key}`;
    return (
      <View style={styles.imageCard}>
        <Image
          source={{ uri: photoUrl }}
          style={styles.image}
          resizeMode="cover"
        />
        <View style={styles.cardActions}>
          <TouchableOpacity
            style={styles.roundButton}
            onPress={() => handleShare(photoUrl)}
          >
            <Share2 color={colors.primary} size={16} />
          </TouchableOpacity>
        </View>
      </View>
    );
  }, [s3BaseUrl, colors, styles]);

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={colors.gradientBackground}
        style={StyleSheet.absoluteFill}
      />

      <View style={styles.content}>
        <View style={styles.heroSection}>
          <View style={styles.badge}>
            <ImageIcon color={colors.primary} size={14} />
            <Text style={styles.badgeText}>{parsedImages.length} Matches Found</Text>
          </View>
          <Text style={styles.title}>Your Results</Text>
          <Text style={styles.subtitle}>Clove Photo Search Complete</Text>
        </View>

        <FlatList
          data={parsedImages}
          renderItem={renderItem}
          keyExtractor={(item, index) => item.id || item.key || index.toString()}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No matches found in the library.</Text>
            </View>
          }
        />
      </View>

      <TouchableOpacity
        style={styles.backButton}
        onPress={() => router.back()}
      >
        <ArrowLeft color="white" size={24} />
      </TouchableOpacity>
    </View>
  );
}

const makeStyles = (c: ThemeColors) => {
  const { width } = Dimensions.get("window");
  const COLUMN_WIDTH = (width - 64) / 2;
  
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: c.background },
    content: { flex: 1, paddingTop: 100 },
    heroSection: { paddingHorizontal: 24, marginBottom: 32 },
    badge: { flexDirection: "row", alignItems: "center", backgroundColor: c.primaryGlow, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, alignSelf: "flex-start", gap: 8, marginBottom: 12 },
    badgeText: { color: c.primary, fontSize: 10, fontWeight: "900", textTransform: "uppercase" },
    title: { fontSize: 40, fontWeight: "900", color: c.textPrimary, fontStyle: 'italic', textTransform: 'uppercase' },
    subtitle: { fontSize: 14, color: c.textMuted, fontWeight: "700", textTransform: "uppercase", letterSpacing: 2, marginTop: 4 },
    listContent: { paddingHorizontal: 16, paddingBottom: 40 },
    row: { justifyContent: "space-between", marginBottom: 16 },
    imageCard: { width: COLUMN_WIDTH, height: COLUMN_WIDTH * 1.5, backgroundColor: c.surface, borderRadius: 24, overflow: "hidden", borderWidth: 1, borderColor: c.border },
    image: { width: "100%", height: "100%" },
    cardActions: { position: "absolute", bottom: 12, right: 12, flexDirection: "row", gap: 8 },
    roundButton: { width: 36, height: 36, borderRadius: 18, backgroundColor: "rgba(0, 0, 0, 0.6)", alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: "rgba(255, 255, 255, 0.1)" },
    backButton: { position: "absolute", top: 60, left: 24, width: 48, height: 48, borderRadius: 24, backgroundColor: "rgba(0, 0, 0, 0.4)", alignItems: "center", justifyContent: "center", zIndex: 10 },
    emptyContainer: { paddingTop: 100, alignItems: "center" },
    emptyText: { color: c.textMuted, fontSize: 16, fontWeight: "700" },
  });
};
