import React, { useMemo, useState } from "react";
import {
  FlatList, View, TouchableOpacity, Image, StyleSheet, Dimensions
} from "react-native";
import { Check, ZoomIn } from "lucide-react-native";
import { Radii, ThemeColors } from "../constants/theme";
import { useTheme } from "../context/ThemeContext";
import { EventPhoto } from "../constants/Api";
import ZoomableViewer from "./ZoomableViewer";

const { width } = Dimensions.get("window");
const GAP = 8;

interface PhotoGridProps { 
  photos: EventPhoto[]; 
  numColumns?: number;
  selectionMode?: boolean;
  selectedIds?: string[];
  onToggleSelect?: (id: string) => void;
  onLongPress?: (id: string) => void;
}

export default function PhotoGrid({ 
  photos, 
  numColumns = 2,
  selectionMode = false,
  selectedIds = [],
  onToggleSelect,
  onLongPress
}: PhotoGridProps) {
  const { colors } = useTheme();
  const [viewerPhoto, setViewerPhoto] = useState<EventPhoto | null>(null);

  const cellWidth = useMemo(() => {
    return (width - 32 - GAP * (numColumns - 1)) / numColumns;
  }, [numColumns]);

  const styles = useMemo(() => makeStyles(colors, cellWidth), [colors, cellWidth]);

  return (
    <>
      <FlatList
        data={photos}
        numColumns={numColumns}
        key={numColumns.toString()} // Force re-render on column change
        keyExtractor={p => p.id}
        scrollEnabled={false}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.grid}
        renderItem={({ item }) => {
          const isSelected = selectedIds.includes(item.id);
          
          return (
            <TouchableOpacity 
              style={[styles.cell, isSelected && styles.cellSelected]} 
              onPress={() => selectionMode ? onToggleSelect?.(item.id) : setViewerPhoto(item)}
              onLongPress={() => !selectionMode && onLongPress?.(item.id)}
              activeOpacity={0.8}
            >
              <Image source={{ uri: item.url }} style={styles.thumb} resizeMode="cover" />
              
              {selectionMode && (
                <View style={[styles.checkOverlay, isSelected && styles.checkOverlayActive]}>
                  {isSelected && <Check color="white" size={14} strokeWidth={4} />}
                </View>
              )}

              {!selectionMode && (
                <View style={styles.zoomHint}>
                   <ZoomIn color="rgba(255,255,255,0.6)" size={12} />
                </View>
              )}
            </TouchableOpacity>
          );
        }}
      />

      {viewerPhoto && (
        <ZoomableViewer 
          photo={viewerPhoto} 
          onClose={() => setViewerPhoto(null)} 
        />
      )}
    </>
  );
}

const makeStyles = (c: ThemeColors, cellWidth: number) => StyleSheet.create({
  grid: { gap: GAP },
  row: { gap: GAP },
  cell: { 
    width: cellWidth, 
    height: cellWidth, 
    borderRadius: Radii.sm, 
    overflow: "hidden", 
    backgroundColor: c.surfaceAlt,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  cellSelected: {
    borderColor: c.primary,
  },
  thumb: { width: "100%", height: "100%" },
  checkOverlay: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderWidth: 1.5,
    borderColor: 'white',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkOverlayActive: {
    backgroundColor: c.primary,
    borderColor: c.primary,
  },
  zoomHint: {
    position: 'absolute',
    bottom: 6,
    right: 6,
    padding: 4,
  },
});
