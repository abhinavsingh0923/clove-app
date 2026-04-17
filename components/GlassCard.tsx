import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Radii } from '../constants/theme';

interface GlassCardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  variant?: 'default' | 'primary' | 'elevated';
  noPadding?: boolean;
}

export default function GlassCard({
  children,
  style,
  variant = 'default',
  noPadding = false,
}: GlassCardProps) {
  const cardStyle = [
    styles.card,
    variant === 'primary' && styles.cardPrimary,
    variant === 'elevated' && styles.cardElevated,
    noPadding && styles.noPadding,
    style,
  ];

  return (
    <View style={cardStyle}>
      {variant === 'primary' && (
        <LinearGradient
          colors={Colors.gradientSubtle}
          style={StyleSheet.absoluteFill}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        />
      )}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 20,
    overflow: 'hidden',
  },
  cardPrimary: {
    borderColor: Colors.primaryGlow,
  },
  cardElevated: {
    backgroundColor: Colors.surfaceAlt,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 4,
  },
  noPadding: {
    padding: 0,
  },
});
