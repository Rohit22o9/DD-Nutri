import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { COLORS } from '../theme/colors';

interface DateStripProps {
  onSelectDate?: (dateString: string) => void;
}

interface DayItem {
  dayName: string;
  dayNumber: number;
  fullDate: string;
  isToday: boolean;
  status: 'complete' | 'in_progress' | 'upcoming';
}

export const DateStrip: React.FC<DateStripProps> = ({ onSelectDate }) => {
  const [selectedDay, setSelectedDay] = useState<number>(28);

  const days: DayItem[] = [
    { dayName: 'Tue', dayNumber: 25, fullDate: '2026-11-25', isToday: false, status: 'complete' },
    { dayName: 'Wed', dayNumber: 26, fullDate: '2026-11-26', isToday: false, status: 'complete' },
    { dayName: 'Thu', dayNumber: 27, fullDate: '2026-11-27', isToday: false, status: 'complete' },
    { dayName: 'Today', dayNumber: 28, fullDate: '2026-11-28', isToday: true, status: 'in_progress' },
    { dayName: 'Sat', dayNumber: 29, fullDate: '2026-11-29', isToday: false, status: 'upcoming' },
    { dayName: 'Sun', dayNumber: 30, fullDate: '2026-11-30', isToday: false, status: 'upcoming' },
    { dayName: 'Mon', dayNumber: 1, fullDate: '2026-12-01', isToday: false, status: 'upcoming' },
  ];

  const handleSelect = (day: DayItem) => {
    setSelectedDay(day.dayNumber);
    if (onSelectDate) onSelectDate(day.fullDate);
  };

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {days.map((d) => {
          const isSelected = selectedDay === d.dayNumber;
          return (
            <TouchableOpacity
              key={`${d.dayName}-${d.dayNumber}`}
              style={[
                styles.dayCard,
                isSelected && styles.dayCardSelected,
                d.isToday && !isSelected && styles.dayCardToday,
              ]}
              onPress={() => handleSelect(d)}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.dayName,
                  isSelected && styles.dayNameSelected,
                  d.isToday && !isSelected && styles.dayNameToday,
                ]}
              >
                {d.dayName}
              </Text>

              <Text
                style={[
                  styles.dayNumber,
                  isSelected && styles.dayNumberSelected,
                ]}
              >
                {d.dayNumber}
              </Text>

              {/* Status indicator dot */}
              <View
                style={[
                  styles.statusDot,
                  d.status === 'complete' && styles.dotComplete,
                  d.status === 'in_progress' && styles.dotInProgress,
                  d.status === 'upcoming' && styles.dotUpcoming,
                  isSelected && styles.dotSelected,
                ]}
              />
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.white,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.mintBorder,
  },
  scrollContent: {
    paddingHorizontal: 16,
    gap: 8,
  },
  dayCard: {
    width: 52,
    height: 64,
    borderRadius: 14,
    backgroundColor: COLORS.cream,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
    paddingVertical: 6,
  },
  dayCardSelected: {
    backgroundColor: COLORS.forest,
    borderColor: COLORS.forest,
    shadowColor: COLORS.forest,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 4,
  },
  dayCardToday: {
    borderColor: COLORS.orange,
    backgroundColor: COLORS.orangeLight,
  },
  dayName: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.muted,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  dayNameSelected: {
    color: '#D1E7DD',
  },
  dayNameToday: {
    color: COLORS.orangeHover,
    fontWeight: '800',
  },
  dayNumber: {
    fontSize: 17,
    fontWeight: '900',
    color: COLORS.forest,
    marginTop: 2,
    marginBottom: 4,
  },
  dayNumberSelected: {
    color: COLORS.white,
  },
  statusDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },
  dotComplete: {
    backgroundColor: '#10B981',
  },
  dotInProgress: {
    backgroundColor: COLORS.orange,
  },
  dotUpcoming: {
    backgroundColor: COLORS.mintBorder,
  },
  dotSelected: {
    backgroundColor: COLORS.white,
  },
});
