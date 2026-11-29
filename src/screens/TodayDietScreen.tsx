import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../theme/colors';
import { Header } from '../components/Header';
import { MealSlot, MealOption } from '../types';
import { DEFAULT_MEAL_SLOTS } from '../services/api';

const DATES = [
  { day: 'TUE', date: '25' },
  { day: 'WED', date: '26' },
  { day: 'THU', date: '27' },
  { day: 'TODAY', date: '28', active: true },
  { day: 'SAT', date: '29' },
  { day: 'SUN', date: '30' },
];

export const TodayDietScreen = ({ navigation }: any) => {
  const [mealSlots, setMealSlots] = useState<MealSlot[]>(DEFAULT_MEAL_SLOTS);
  const [selectedSlotForSwap, setSelectedSlotForSwap] = useState<MealSlot | null>(null);
  const [swapModalVisible, setSwapModalVisible] = useState(false);
  const [selectedDate, setSelectedDate] = useState('28');

  const toggleConsumed = (slotId: string) => {
    setMealSlots((prev) =>
      prev.map((slot) => {
        if (slot.id === slotId) {
          const isCurrentlyConsumed = !!slot.consumed;
          return {
            ...slot,
            status: isCurrentlyConsumed ? 'ready' : 'logged',
            consumed: isCurrentlyConsumed
              ? undefined
              : {
                  percentage: 100,
                  loggedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                },
          };
        }
        return slot;
      })
    );
  };

  const handleOpenSwapModal = (slot: MealSlot) => {
    setSelectedSlotForSwap(slot);
    setSwapModalVisible(true);
  };

  const handleSelectSwapOption = (option: MealOption) => {
    if (!selectedSlotForSwap) return;
    setMealSlots((prev) =>
      prev.map((slot) => {
        if (slot.id === selectedSlotForSwap.id) {
          return {
            ...slot,
            selectedOption: option,
          };
        }
        return slot;
      })
    );
    setSwapModalVisible(false);
  };

  const totalCalories = mealSlots.reduce((acc, s) => acc + s.selectedOption.macros.calories, 0);
  const consumedSlots = mealSlots.filter((s) => !!s.consumed);
  const loggedMealsCount = consumedSlots.length;
  const consumedCalories = consumedSlots.reduce((acc, s) => acc + s.selectedOption.macros.calories, 0);
  const adherencePercent = Math.round((loggedMealsCount / mealSlots.length) * 100);
  const remainingCalories = Math.max(0, totalCalories - consumedCalories);

  return (
    <View style={styles.container}>
      {/* Brand Header */}
      <Header onNotificationPress={() => navigation.navigate('Feedback')} />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Minimal Date Bar */}
        <View style={styles.dateStrip}>
          {DATES.map((d) => {
            const isSelected = selectedDate === d.date;
            return (
              <TouchableOpacity
                key={d.date}
                style={[styles.dateItem, isSelected && styles.dateItemActive]}
                onPress={() => setSelectedDate(d.date)}
                activeOpacity={0.7}
              >
                <Text style={[styles.dayText, isSelected && styles.dayTextActive]}>{d.day}</Text>
                <Text style={[styles.dateText, isSelected && styles.dateTextActive]}>{d.date}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Minimalist Summary Card - Removed redundant macro clutter */}
        <View style={styles.heroCard}>
          <View style={styles.heroTopRow}>
            <Text style={styles.greetingTitle}>Hello, Priya 👋</Text>
            <Text style={styles.calorieHighlight}>
              {remainingCalories} kcal left
            </Text>
          </View>

          {/* Clean Progress Bar */}
          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                { width: `${Math.max(4, adherencePercent)}%` },
              ]}
            />
          </View>

          <View style={styles.heroBottomRow}>
            <Text style={styles.heroSubText}>
              {loggedMealsCount} of {mealSlots.length} meals logged
            </Text>
            <Text style={styles.heroSubText}>
              {consumedCalories} / {totalCalories} kcal
            </Text>
          </View>
        </View>

        {/* Section Title - Short & Clean */}
        <Text style={styles.sectionTitle}>Today's Meals</Text>

        {/* Ultra-Clean Meal Cards (Text cut by 70%) */}
        {mealSlots.map((slot) => {
          const isConsumed = !!slot.consumed;

          return (
            <View key={slot.id} style={[styles.mealCard, isConsumed && styles.mealCardDone]}>
              {/* Header: Slot Name + Time Window */}
              <View style={styles.mealHeader}>
                <View style={styles.slotNameRow}>
                  <Ionicons
                    name={(slot.slotIcon as any) || 'restaurant-outline'}
                    size={14}
                    color={COLORS.forest}
                  />
                  <Text style={styles.slotNameText}>{slot.title}</Text>
                  <Text style={styles.slotTimeText}>• {slot.timeWindow}</Text>
                </View>

                {isConsumed && (
                  <View style={styles.eatenBadge}>
                    <Ionicons name="checkmark-circle" size={13} color="#059669" />
                    <Text style={styles.eatenBadgeText}>Eaten</Text>
                  </View>
                )}
              </View>

              {/* Food Info: Photo + Dish + Calories/Protein */}
              <View style={styles.mealBody}>
                {slot.selectedOption.imageUrl ? (
                  <Image source={{ uri: slot.selectedOption.imageUrl }} style={styles.foodThumb} />
                ) : (
                  <View style={[styles.foodThumb, styles.placeholderThumb]}>
                    <Ionicons name="restaurant" size={20} color={COLORS.muted} />
                  </View>
                )}

                <View style={styles.foodDetails}>
                  <Text style={styles.foodTitle} numberOfLines={1}>
                    {slot.selectedOption.name}
                  </Text>
                  <Text style={styles.foodMetaText}>
                    {slot.selectedOption.macros.calories} kcal  •  {slot.selectedOption.macros.protein}g protein
                  </Text>
                </View>
              </View>

              {/* Action Buttons: Clear primary action + icon buttons */}
              <View style={styles.mealActions}>
                <TouchableOpacity
                  style={[styles.primaryActionBtn, isConsumed && styles.primaryActionBtnDone]}
                  onPress={() => toggleConsumed(slot.id)}
                  activeOpacity={0.8}
                >
                  <Ionicons
                    name={isConsumed ? 'checkmark-circle' : 'checkmark-circle-outline'}
                    size={15}
                    color={isConsumed ? '#059669' : COLORS.white}
                  />
                  <Text style={[styles.primaryActionText, isConsumed && styles.primaryActionTextDone]}>
                    {isConsumed ? 'Eaten' : 'Mark as Eaten'}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.iconBtn}
                  onPress={() => navigation.navigate('LogPlate', { preselectedSlot: slot.id })}
                  activeOpacity={0.7}
                >
                  <Ionicons name="camera-outline" size={17} color={COLORS.forest} />
                </TouchableOpacity>

                {slot.alternatives.length > 0 && (
                  <TouchableOpacity
                    style={styles.iconBtn}
                    onPress={() => handleOpenSwapModal(slot)}
                    activeOpacity={0.7}
                  >
                    <Ionicons name="swap-horizontal" size={17} color={COLORS.orangeHover} />
                  </TouchableOpacity>
                )}
              </View>
            </View>
          );
        })}
      </ScrollView>

      {/* Alternatives Modal */}
      <Modal
        visible={swapModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setSwapModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalDragHandle} />
            <View style={styles.modalHeaderRow}>
              <View>
                <Text style={styles.modalTitle}>Meal Alternatives</Text>
                <Text style={styles.modalSub}>For {selectedSlotForSwap?.title}</Text>
              </View>
              <TouchableOpacity onPress={() => setSwapModalVisible(false)} style={styles.modalClose}>
                <Ionicons name="close" size={22} color={COLORS.forest} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBodyScroll} showsVerticalScrollIndicator={false}>
              {selectedSlotForSwap && (
                <>
                  <Text style={styles.modalSectionLabel}>CURRENT</Text>
                  <View style={[styles.swapOptionCard, styles.swapOptionCardActive]}>
                    <View style={styles.swapOptionRow}>
                      {selectedSlotForSwap.selectedOption.imageUrl ? (
                        <Image
                          source={{ uri: selectedSlotForSwap.selectedOption.imageUrl }}
                          style={styles.swapFoodThumb}
                        />
                      ) : null}
                      <View style={{ flex: 1, marginLeft: 10 }}>
                        <Text style={styles.swapOptionTitle}>{selectedSlotForSwap.selectedOption.name}</Text>
                        <Text style={styles.swapOptionMeta}>
                          {selectedSlotForSwap.selectedOption.macros.calories} kcal • {selectedSlotForSwap.selectedOption.macros.protein}g protein
                        </Text>
                      </View>
                      <Ionicons name="checkmark-circle" size={20} color={COLORS.forest} />
                    </View>
                  </View>

                  <Text style={[styles.modalSectionLabel, { marginTop: 14 }]}>OPTIONS</Text>
                  {selectedSlotForSwap.alternatives.map((alt) => (
                    <TouchableOpacity
                      key={alt.id}
                      style={styles.swapOptionCard}
                      onPress={() => handleSelectSwapOption(alt)}
                      activeOpacity={0.8}
                    >
                      <View style={styles.swapOptionRow}>
                        {alt.imageUrl ? (
                          <Image source={{ uri: alt.imageUrl }} style={styles.swapFoodThumb} />
                        ) : null}
                        <View style={{ flex: 1, marginLeft: 10 }}>
                          <Text style={styles.swapOptionTitle}>{alt.name}</Text>
                          <Text style={styles.swapOptionMeta}>
                            {alt.macros.calories} kcal • {alt.macros.protein}g protein
                          </Text>
                        </View>
                        <View style={styles.selectPill}>
                          <Text style={styles.selectPillText}>Select</Text>
                        </View>
                      </View>
                    </TouchableOpacity>
                  ))}
                </>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F9F6',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
  },

  // Minimal Date Strip
  dateStrip: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  dateItem: {
    alignItems: 'center',
    paddingVertical: 7,
    paddingHorizontal: 10,
    borderRadius: 12,
    minWidth: 46,
  },
  dateItemActive: {
    backgroundColor: COLORS.forest,
  },
  dayText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.muted,
    marginBottom: 2,
  },
  dayTextActive: {
    color: '#D1E7D6',
  },
  dateText: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.forest,
  },
  dateTextActive: {
    color: COLORS.white,
  },

  // Minimalist Hero Card
  heroCard: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#1A3020',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  heroTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  greetingTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.forest,
  },
  calorieHighlight: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.orangeHover,
  },
  progressTrack: {
    height: 7,
    backgroundColor: '#EEF4EF',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.forest,
    borderRadius: 4,
  },
  heroBottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  heroSubText: {
    fontSize: 11,
    color: COLORS.muted,
    fontWeight: '600',
  },

  // Section Title
  sectionTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.forest,
    marginBottom: 10,
    paddingHorizontal: 2,
  },

  // Ultra-Clean Meal Card
  mealCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 13,
    marginBottom: 11,
    shadowColor: '#1A3020',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  mealCardDone: {
    backgroundColor: '#FAFDFB',
  },

  mealHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  slotNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  slotNameText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.forest,
    marginLeft: 5,
  },
  slotTimeText: {
    fontSize: 11,
    color: COLORS.muted,
    fontWeight: '500',
    marginLeft: 4,
  },
  eatenBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 8,
  },
  eatenBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#059669',
    marginLeft: 3,
  },

  mealBody: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  foodThumb: {
    width: 52,
    height: 52,
    borderRadius: 12,
    backgroundColor: '#F0F4F0',
  },
  placeholderThumb: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  foodDetails: {
    flex: 1,
    marginLeft: 12,
  },
  foodTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.forest,
  },
  foodMetaText: {
    fontSize: 11,
    color: COLORS.muted,
    fontWeight: '600',
    marginTop: 3,
  },

  // Actions Row: 1 Primary button + 2 simple icon buttons
  mealActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  primaryActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.forest,
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 10,
    flex: 1,
  },
  primaryActionBtnDone: {
    backgroundColor: '#ECFDF5',
  },
  primaryActionText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.white,
    marginLeft: 5,
  },
  primaryActionTextDone: {
    color: '#059669',
  },
  iconBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: '#F0F5F1',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    maxHeight: '80%',
    padding: 18,
    paddingBottom: 28,
  },
  modalDragHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#E0E6E1',
    alignSelf: 'center',
    marginBottom: 12,
  },
  modalHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F4F0',
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.forest,
  },
  modalSub: {
    fontSize: 11,
    color: COLORS.muted,
    marginTop: 1,
  },
  modalClose: {
    padding: 4,
  },
  modalBodyScroll: {
    marginBottom: 8,
  },
  modalSectionLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.muted,
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  swapOptionCard: {
    backgroundColor: '#F7F9F6',
    borderRadius: 12,
    padding: 10,
    marginBottom: 8,
  },
  swapOptionCardActive: {
    backgroundColor: '#EBF5EE',
  },
  swapOptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  swapFoodThumb: {
    width: 42,
    height: 42,
    borderRadius: 8,
  },
  swapOptionTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.forest,
  },
  swapOptionMeta: {
    fontSize: 10,
    color: COLORS.orangeHover,
    fontWeight: '600',
    marginTop: 2,
  },
  selectPill: {
    backgroundColor: COLORS.orange,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  selectPillText: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: '800',
  },
});
