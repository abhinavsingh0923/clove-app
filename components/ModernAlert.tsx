import React, { useMemo } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, Modal, 
  Dimensions, Pressable, ActivityIndicator
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { AlertTriangle, LogOut, Info, CheckCircle2 } from 'lucide-react-native';
import { Spacing, Radii, ThemeColors } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';

export type AlertType = 'info' | 'success' | 'warning' | 'danger';

interface ModernAlertProps {
  isVisible: boolean;
  onClose: () => void;
  title: string;
  message: string;
  onConfirm: () => void;
  confirmText?: string;
  cancelText?: string;
  type?: AlertType;
  loading?: boolean;
  children?: React.ReactNode;
}

const { width } = Dimensions.get('window');

export default function ModernAlert({
  isVisible,
  onClose,
  title,
  message,
  onConfirm,
  confirmText = "Confirm",
  cancelText = "Cancel",
  type = 'info',
  loading = false,
  children
}: ModernAlertProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  const config = {
    info:    { icon: <Info color={colors.info} size={32} />,       color: colors.info,    bg: colors.infoBg },
    success: { icon: <CheckCircle2 color={colors.success} size={32} />, color: colors.success, bg: colors.successBg },
    warning: { icon: <AlertTriangle color={colors.warning} size={32} />, color: colors.warning, bg: colors.warningBg },
    danger:  { icon: <LogOut color={colors.danger} size={32} />,      color: colors.danger,  bg: colors.dangerBg },
  }[type];

  return (
    <Modal
      visible={isVisible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable style={styles.container}>
          <LinearGradient colors={colors.gradientSurface} style={styles.glassCard}>
            
            {/* Icon Header */}
            <View style={[styles.iconCircle, { backgroundColor: config.bg }]}>
                {config.icon}
            </View>

            {/* Content */}
            <View style={styles.content}>
               <Text style={styles.title}>{title}</Text>
               <Text style={styles.message}>{message}</Text>
               {children && <View style={styles.childrenContainer}>{children}</View>}
            </View>

            {/* Buttons */}
            <View style={styles.buttonRow}>
               <TouchableOpacity style={styles.cancelBtn} onPress={onClose} activeOpacity={0.7}>
                  <Text style={styles.cancelBtnText}>{cancelText}</Text>
               </TouchableOpacity>

                <TouchableOpacity 
                  style={styles.confirmBtn} 
                  onPress={() => { if (!loading) { onConfirm(); if (!children) onClose(); } }} 
                  activeOpacity={0.85}
                  disabled={loading}
                >
                  <LinearGradient 
                    colors={type === 'danger' ? [colors.danger, '#b91c1c'] : colors.gradientPrimary} 
                    style={styles.confirmGradient}
                    start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                  >
                    {loading ? (
                        <ActivityIndicator color="white" size="small" />
                    ) : (
                        <Text style={styles.confirmBtnText}>{confirmText}</Text>
                    )}
                  </LinearGradient>
                </TouchableOpacity>
            </View>

          </LinearGradient>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const makeStyles = (c: ThemeColors) => StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    width: width * 0.85,
    maxWidth: 340,
  },
  glassCard: {
    borderRadius: Radii.xl,
    padding: Spacing.xl,
    borderWidth: 1,
    borderColor: c.border,
    alignItems: 'center',
    overflow: 'hidden',
  },
  iconCircle: {
      width: 64,
      height: 64,
      borderRadius: 32,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: Spacing.lg,
  },
  content: {
      alignItems: 'center',
      marginBottom: Spacing.xl,
      width: '100%',
  },
  childrenContainer: {
      width: '100%',
      marginTop: Spacing.md,
  },
  title: {
      fontSize: 20,
      fontWeight: '900',
      color: c.textPrimary,
      textAlign: 'center',
      marginBottom: 8,
      letterSpacing: -0.5,
  },
  message: {
      fontSize: 14,
      color: c.textMuted,
      textAlign: 'center',
      lineHeight: 20,
      fontWeight: '500',
  },
  buttonRow: {
      flexDirection: 'row',
      gap: Spacing.md,
      width: '100%',
  },
  cancelBtn: {
      flex: 1,
      height: 48,
      borderRadius: Radii.md,
      borderWidth: 1,
      borderColor: c.border,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: c.surfaceAlt,
  },
  cancelBtnText: {
      fontSize: 14,
      fontWeight: '700',
      color: c.textSecondary,
  },
  confirmBtn: {
      flex: 1,
      height: 48,
      borderRadius: Radii.md,
      overflow: 'hidden',
  },
  confirmGradient: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
  },
  confirmBtnText: {
      fontSize: 14,
      fontWeight: '800',
      color: 'white',
  }
});
