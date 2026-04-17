import React, { useState, useMemo, useEffect } from 'react';
import {
  View, StyleSheet, Dimensions, TouchableOpacity, Text, 
  ActivityIndicator, Platform, Pressable
} from 'react-native';
import { Image } from 'expo-image';
import { X, Download } from 'lucide-react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import { EaseView } from 'react-native-ease';
import { Spacing, ThemeColors } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import { EventPhoto } from '../constants/Api';
import { DownloadService } from '../services/DownloadService';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface ZoomableViewerProps {
  photo: EventPhoto | null;
  onClose: () => void;
}

export default function ZoomableViewer({ photo, onClose }: ZoomableViewerProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  const [loading, setLoading] = useState(true);
  const [scale, setScale] = useState(1);
  const [translateX, setTranslateX] = useState(0);
  const [translateY, setTranslateY] = useState(0);
  const [isSaving, setIsSaving] = useState(false);

  // Reset transforms when photo changes
  useEffect(() => {
    setScale(1);
    setTranslateX(0);
    setTranslateY(0);
    setLoading(true);
  }, [photo]);

  if (!photo) return null;

  // Gestures
  const pinchGesture = Gesture.Pinch()
    .onUpdate((e) => {
      setScale(Math.max(1, Math.min(e.scale * scale, 5)));
    });

  const panGesture = Gesture.Pan()
    .enabled(scale > 1)
    .onUpdate((e) => {
       setTranslateX(e.translationX);
       setTranslateY(e.translationY);
    });

  const doubleTapGesture = Gesture.Tap()
    .numberOfTaps(2)
    .onEnd(() => {
      setScale(scale > 1 ? 1 : 2.5);
      setTranslateX(0);
      setTranslateY(0);
    });

  const composed = Gesture.Simultaneous(pinchGesture, panGesture, doubleTapGesture);

  const handleSave = async () => {
    setIsSaving(true);
    const success = await DownloadService.savePhoto(photo.url);
    setIsSaving(false);
    if (success) {
      // Could show a toast here
    }
  };

  return (
    <GestureHandlerRootView style={styles.container}>
      <EaseView 
        initialAnimate={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ 
          opacity: { type: 'timing', duration: 300 }, 
          transform: { type: 'spring', damping: 20 } 
        }}
        style={styles.overlay}
      >
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.roundBtn} onPress={onClose}>
            <X color="white" size={24} />
          </TouchableOpacity>
          <View style={styles.headerInfo}>
            <Text style={styles.headerTitle} numberOfLines={1}>{photo.uploader_name}</Text>
            <Text style={styles.headerSub}>
              {new Date(photo.uploaded_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
            </Text>
          </View>
          <TouchableOpacity style={styles.roundBtn} onPress={handleSave} disabled={isSaving}>
            {isSaving ? <ActivityIndicator color="white" size="small" /> : <Download color="white" size={24} />}
          </TouchableOpacity>
        </View>

        {/* Content */}
        <View style={styles.content}>
          <GestureDetector gesture={composed}>
            <EaseView 
              animate={{
                scale,
                translateX,
                translateY
              }}
              transition={{
                 transform: { type: 'timing', duration: 200 }
              }}
              style={{
                width: SCREEN_WIDTH,
                height: SCREEN_HEIGHT * 0.7,
              }}
            >
              <Image 
                source={{ uri: photo.url }} 
                style={styles.image}
                contentFit="contain"
                onLoadEnd={() => setLoading(false)}
              />
              {loading && <ActivityIndicator style={StyleSheet.absoluteFill} color="white" size="large" />}
            </EaseView>
          </GestureDetector>
        </View>

        {/* Zoom Hints */}
        <View style={styles.footer}>
           <Text style={styles.hintText}>Pinch to zoom · Double tap to focus</Text>
        </View>

      </EaseView>
    </GestureHandlerRootView>
  );
}

const makeStyles = (c: ThemeColors) => StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 1000,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.95)',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingHorizontal: Spacing.lg,
    zIndex: 10,
  },
  roundBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerInfo: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    color: 'white',
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  headerSub: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 12,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  footer: {
    paddingBottom: 50,
    alignItems: 'center',
  },
  hintText: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
  }
});
