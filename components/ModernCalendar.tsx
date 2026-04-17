import React, { useState, useMemo } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, Modal, 
  Dimensions, Pressable
} from 'react-native';
import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Spacing, Radii, ThemeColors } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';

interface ModernCalendarProps {
  isVisible: boolean;
  onClose: () => void;
  selectedDate: Date;
  onSelectDate: (date: Date) => void;
  minDate?: Date;
}

const { width } = Dimensions.get('window');

export default function ModernCalendar({
  isVisible,
  onClose,
  selectedDate,
  onSelectDate,
  minDate = new Date()
}: ModernCalendarProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  const [currentMonth, setCurrentMonth] = useState(new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1));

  // Date Logic
  const daysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

  const calendarDays = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    
    const days: (number | null)[] = [];
    const firstDay = firstDayOfMonth(year, month);
    const totalDays = daysInMonth(year, month);

    // Padding for first week
    for (let i = 0; i < firstDay; i++) {
        days.push(null);
    }

    // Days of month
    for (let i = 1; i <= totalDays; i++) {
        days.push(i);
    }

    return days;
  }, [currentMonth]);

  const monthName = currentMonth.toLocaleString('default', { month: 'long' });
  const year = currentMonth.getFullYear();

  const handlePrevMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
  };

  const handleSelectDay = (day: number) => {
    const newDate = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
    onSelectDate(newDate);
    onClose();
  };

  const isToday = (day: number) => {
    const today = new Date();
    return today.getDate() === day && 
           today.getMonth() === currentMonth.getMonth() && 
           today.getFullYear() === currentMonth.getFullYear();
  };

  const isSelected = (day: number) => {
    return selectedDate.getDate() === day && 
           selectedDate.getMonth() === currentMonth.getMonth() && 
           selectedDate.getFullYear() === currentMonth.getFullYear();
  };

  const isPast = (day: number) => {
    if (!minDate) return false;
    const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
    // Strip time for comparison
    const compareDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const compareMin = new Date(minDate.getFullYear(), minDate.getMonth(), minDate.getDate());
    return compareDate < compareMin;
  };

  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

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
            
            {/* Header */}
            <View style={styles.header}>
              <View>
                <Text style={styles.monthText}>{monthName}</Text>
                <Text style={styles.yearText}>{year}</Text>
              </View>
              <View style={styles.navButtons}>
                <TouchableOpacity onPress={handlePrevMonth} style={styles.navBtn}>
                  <ChevronLeft color={colors.textPrimary} size={20} />
                </TouchableOpacity>
                <TouchableOpacity onPress={handleNextMonth} style={styles.navBtn}>
                  <ChevronRight color={colors.textPrimary} size={20} />
                </TouchableOpacity>
              </View>
            </View>

            {/* Weekdays Row */}
            <View style={styles.weekdaysRow}>
              {weekDays.map(d => (
                <Text key={d} style={styles.weekdayText}>{d}</Text>
              ))}
            </View>

            {/* Days Grid */}
            <View style={styles.grid}>
              {calendarDays.map((day, index) => {
                const selected = day ? isSelected(day) : false;
                const past = day ? isPast(day) : false;
                const today = day ? isToday(day) : false;

                return (
                  <View key={index} style={styles.dayCell}>
                    {day !== null && (
                      <TouchableOpacity
                        onPress={() => !past && handleSelectDay(day)}
                        disabled={past}
                        style={[
                          styles.dayButton,
                          today && { borderColor: colors.primary, borderWidth: 1 }
                        ]}
                      >
                        {selected && (
                          <LinearGradient
                            colors={colors.gradientPrimary}
                            style={StyleSheet.absoluteFill}
                            start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                          />
                        )}
                        <Text style={[
                          styles.dayText,
                          selected && styles.selectedDayText,
                          past && styles.pastDayText,
                          today && !selected && { color: colors.primary }
                        ]}>
                          {day}
                        </Text>
                      </TouchableOpacity>
                    )}
                  </View>
                );
              })}
            </View>

            {/* Footer */}
            <View style={styles.footer}>
               <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
                  <Text style={styles.closeBtnText}>Cancel</Text>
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
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    width: width * 0.9,
    maxWidth: 400,
  },
  glassCard: {
    borderRadius: Radii.xl,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: c.border,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  monthText: {
    fontSize: 24,
    fontWeight: '900',
    color: c.textPrimary,
    letterSpacing: -0.5,
  },
  yearText: {
    fontSize: 14,
    fontWeight: '600',
    color: c.textMuted,
    marginTop: -2,
  },
  navButtons: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  navBtn: {
    width: 36,
    height: 36,
    borderRadius: Radii.sm,
    backgroundColor: c.primaryGlow,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: c.primaryGlowStrong,
  },
  weekdaysRow: {
    flexDirection: 'row',
    marginBottom: Spacing.sm,
  },
  weekdayText: {
    flex: 1,
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '800',
    color: c.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: '14.28%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 2,
  },
  dayButton: {
    width: '100%',
    height: '100%',
    borderRadius: Radii.md,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  dayText: {
    fontSize: 15,
    fontWeight: '700',
    color: c.textSecondary,
  },
  selectedDayText: {
    color: 'white',
    fontWeight: '900',
  },
  pastDayText: {
    color: c.textFaint,
    textDecorationLine: 'none',
  },
  footer: {
    marginTop: Spacing.lg,
    alignItems: 'flex-end',
  },
  closeBtn: {
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  closeBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: c.textMuted,
    textTransform: 'uppercase',
  },
});
