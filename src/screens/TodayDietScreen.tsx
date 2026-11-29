import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  Image,
  Alert,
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

  // Mark meal as consumed / toggle checkoff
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
  const totalProtein = mealSlots.reduce((acc, s) => acc + s.selectedOption.macros.protein, 0);
  const consumedSlots = mealSlots.filter((s) => !!s.consumed);
  const loggedMealsCount = consumedSlots.length;
  const consumedCalories = consumedSlots.reduce((acc, s) => acc + s.selectedOption.macros.calories, 0);
  const adherencePercent = Math.round((loggedMealsCount / mealSlots.length) * 100);

  return (
    <View style={styles.container}>
      {/* Prominent, clean Daily Drop Brand Header */}
      <Header
        onNotificationPress={() => navigation.navigate('Feedback')}
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Seamless Date Bar - No harsh outlines, soft active pill */}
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
                {isSelected && <View style={styles.dateDotActive} />}
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Clean, Airy Nutrition Summary Card - No nested boxes! */}
        <View style={styles.heroCard}>
          <View style={styles.heroTopRow}>
            <View>
              <Text style={styles.greetingTitle}>Hello, Priya 👋</Text>
              <Text style={styles.protocolSubtitle}>Diabetic Glycemic Protocol • Day 42</Text>
            </View>
            <View style={styles.badgePill}>
              <Text style={styles.badgePillText}>{loggedMealsCount}/5 Meals</Text>
            </View>
          </View>

          {/* Calorie Stats & Smooth Progress Bar */}
          <View style={styles.calorieSection}>
            <View style={styles.calorieTextRow}>
              <Text style={styles.consumedCalText}>
                {consumedCalories}{' '}
                <Text style={styles.totalCalText}>/ {totalCalories} kcal</Text>
              </Text>
              <Text style={styles.remainingCalText}>
                {totalCalories - consumedCalories} kcal left
              </Text>
            </View>

            {/* Smooth rounded bar without borders */}
            <View style={styles.progressTrack}>
              <View
                style={[
                  styles.progressFill,
                  { width: `${Math.max(4, adherencePercent)}%` },
                ]}
              />
            </View>
          </View>

          {/* Clean 3-Metric Row: Spaced with subtle dividers, NO individual bordered boxes */}
          <View style={styles.macroRow}>
            <View style={styles.macroMetric}>
              <Text style={[styles.macroVal, { color: COLORS.orange }]}>{totalProtein}g</Text>
              <Text style={styles.macroLbl}>Protein Target</Text>
            </View>
            <View style={styles.macroDivider} />
            <View style={styles.macroMetric}>
              <Text style={styles.macroVal}>160g</Text>
              <Text style={styles.macroLbl}>Carbs (Low GI)</Text>
            </View>
            <View style={styles.macroDivider} />
            <View style={styles.macroMetric}>
              <Text style={styles.macroVal}>31.3g</Text>
              <Text style={styles.macroLbl}>Healthy Fats</Text>
            </View>
          </View>
        </View>

        {/* Section Header */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Prescribed Diet Plan</Text>
          <Text style={styles.sectionSubCount}>{loggedMealsCount} of 5 completed</Text>
        </View>

        {/* Clean, De-cluttered Meal Cards */}
        {mealSlots.map((slot, index) => {
          const isConsumed = !!slot.consumed;

          return (
            <View
              key={slot.id}
              style={[
                styles.mealCard,
                isConsumed && styles.mealCardDone,
              ]}
            >
              {/* Card Header Row: Meal slot title + time + eaten status */}
              <View style={styles.mealHeader}>
                <View style={styles.slotNameRow}>
                  <Ionicons
                    name={(slot.slotIcon as any) || 'restaurant-outline'}
                    size={15}
                    color={COLORS.forest}
                  />
                  <Text style={styles.slotNameText}>{slot.title}</Text>
                  <Text style={styles.slotTimeText}>• {slot.timeWindow}</Text>
                </View>

                {isConsumed ? (
                  <View style={styles.eatenPill}>
                    <Ionicons name="checkmark-circle" size={13} color="#059669" />
                    <Text style={styles.eatenPillText}>Completed</Text>
                  </View>
                ) : (
                  <Text style={styles.slotOrderText}>Meal {index + 1}</Text>
                )}
              </View>

              {/* Meal Body: Photo + Dish Info */}
              <View style={styles.mealBody}>
                {slot.selectedOption.imageUrl ? (
                  <Image
                    source={{ uri: slot.selectedOption.imageUrl }}
                    style={styles.foodThumb}
                  />
                ) : (
                  <View style={[styles.foodThumb, styles.foodThumbPlaceholder]}>
                    <Ionicons name="restaurant" size={24} color={COLORS.muted} />
                  </View>
                )}

                <View style={styles.foodDetails}>
                  <Text style={styles.foodTitle} numberOfLines={2}>
                    {slot.selectedOption.name}
                  </Text>

                  {/* Flowing clean text metadata - NO nested boxes! */}
                  <Text style={styles.foodMetaText}>
                    {slot.selectedOption.portion}  •  {slot.selectedOption.macros.calories} kcal  •  {slot.selectedOption.macros.protein}g Protein
                  </Text>

                  {/* Soft subtle green tag if applicable */}
                  <View style={styles.tagRow}>
                    <View style={styles.softTag}>
                      <Text style={styles.softTagText}>Low Glycemic Index</Text>
                    </View>
                  </View>
                </View>
              </View>

              {/* Gentle Clinical Note - Soft background, no heavy borders */}
              <View style={styles.clinicalCallout}>
                <Ionicons name="leaf" size={13} color={COLORS.forestLight} style={{ marginTop: 1 }} />
                <Text style={styles.clinicalCalloutText}>
                  {slot.selectedOption.clinicalNotes}
                </Text>
              </View>

              {/* Action Buttons: Clean visual hierarchy */}
              <View style={styles.mealActions}>
                <TouchableOpacity
                  style={[styles.primaryActionBtn, isConsumed && styles.primaryActionBtnDone]}
                  onPress={() => toggleConsumed(slot.id)}
                  activeOpacity={0.8}
                >
                  <Ionicons
                    name={isConsumed ? 'checkmark-circle' : 'checkmark-circle-outline'}
                    size={16}
                    color={isConsumed ? '#059669' : COLORS.white}
                  />
                  <Text style={[styles.primaryActionText, isConsumed && styles.primaryActionTextDone]}>
                    {isConsumed ? 'Eaten' : 'Mark Eaten'}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.subtleActionBtn}
                  onPress={() => navigation.navigate('LogPlate', { preselectedSlot: slot.id })}
                  activeOpacity={0.7}
                >
                  <Ionicons name="camera-outline" size={15} color={COLORS.forest} />
                  <Text style={styles.subtleActionText}>Photo</Text>
                </TouchableOpacity>

                {slot.alternatives.length > 0 && (
                  <TouchableOpacity
                    style={styles.swapActionBtn}
                    onPress={() => handleOpenSwapModal(slot)}
                    activeOpacity={0.7}
                  >
                    <Ionicons name="swap-horizontal" size={15} color={COLORS.orangeHover} />
                    <Text style={styles.swapActionText}>Swap</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          );
        })}
      </ScrollView>

      {/* Dietitian-Approved Alternatives Modal */}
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
                <Text style={styles.modalTitle}>Dietitian Alternatives</Text>
                <Text style={styles.modalSub}>
                  For {selectedSlotForSwap?.title} • Preserves Clinical Target
                </Text>
              </View>
              <TouchableOpacity onPress={() => setSwapModalVisible(false)} style={styles.modalClose}>
                <Ionicons name="close" size={22} color={COLORS.forest} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBodyScroll} showsVerticalScrollIndicator={false}>
              {selectedSlotForSwap && (
                <>
                  <Text style={styles.modalSectionLabel}>CURRENT MEAL</Text>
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
                          {selectedSlotForSwap.selectedOption.portion}  •  {selectedSlotForSwap.selectedOption.macros.calories} kcal  •  {selectedSlotForSwap.selectedOption.macros.protein}g Protein
                        </Text>
                      </View>
                      <Ionicons name="checkmark-circle" size={22} color={COLORS.forest} />
                    </View>
                  </View>

                  <Text style={[styles.modalSectionLabel, { marginTop: 16 }]}>APPROVED REPLACEMENTS</Text>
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
                            {alt.portion}  •  {alt.macros.calories} kcal  •  {alt.macros.protein}g Protein
                          </Text>
                        </View>
                        <View style={styles.selectPill}>
                          <Text style={styles.selectPillText}>Select</Text>
                        </View>
                      </View>
                      <Text style={styles.swapOptionDesc}>{alt.description}</Text>
                      <View style={styles.swapOptionBenefit}>
                        <Ionicons name="shield-checkmark" size={12} color={COLORS.forestLight} />
                        <Text style={styles.swapOptionBenefitText}>{alt.clinicalNotes}</Text>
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
    paddingBottom: 36,
  },

  // Date Strip - soft pills, no borders
  dateStrip: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  dateItem: {
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 14,
    minWidth: 46,
    backgroundColor: 'transparent',
  },
  dateItemActive: {
    backgroundColor: COLORS.forest,
    shadowColor: COLORS.forest,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  dayText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.muted,
    marginBottom: 3,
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
  dateDotActive: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.orange,
    marginTop: 3,
  },

  // Clean Hero Summary Card (Zero border lines)
  heroCard: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 18,
    marginBottom: 18,
    shadowColor: '#1A3020',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  heroTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  greetingTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: COLORS.forest,
  },
  protocolSubtitle: {
    fontSize: 12,
    color: COLORS.muted,
    fontWeight: '500',
    marginTop: 2,
  },
  badgePill: {
    backgroundColor: '#EBF5EE',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  badgePillText: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.forestLight,
  },

  calorieSection: {
    marginBottom: 16,
  },
  calorieTextRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 8,
  },
  consumedCalText: {
    fontSize: 22,
    fontWeight: '900',
    color: COLORS.forest,
  },
  totalCalText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.muted,
  },
  remainingCalText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.orangeHover,
  },

  progressTrack: {
    height: 8,
    backgroundColor: '#EEF4EF',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.forest,
    borderRadius: 4,
  },

  // Macro Row with clean dividers (no boxes!)
  macroRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F0F4F0',
  },
  macroMetric: {
    alignItems: 'center',
    flex: 1,
  },
  macroVal: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.forest,
  },
  macroLbl: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.muted,
    marginTop: 2,
  },
  macroDivider: {
    width: 1,
    height: 22,
    backgroundColor: '#E8EFE9',
  },

  // Section Title
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.forest,
    letterSpacing: 0.2,
  },
  sectionSubCount: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.muted,
  },

  // Meal Card - Soft, Modern, Borderless
  mealCard: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 14,
    marginBottom: 14,
    shadowColor: '#1A3020',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  mealCardDone: {
    backgroundColor: '#FCFEFB',
  },

  mealHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  slotNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  slotNameText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.forest,
    marginLeft: 6,
  },
  slotTimeText: {
    fontSize: 11,
    color: COLORS.muted,
    fontWeight: '500',
    marginLeft: 4,
  },
  eatenPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  eatenPillText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#059669',
    marginLeft: 3,
  },
  slotOrderText: {
    fontSize: 11,
    color: COLORS.muted,
    fontWeight: '600',
  },

  mealBody: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  foodThumb: {
    width: 68,
    height: 68,
    borderRadius: 14,
    backgroundColor: '#F0F4F0',
  },
  foodThumbPlaceholder: {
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
    lineHeight: 18,
  },
  foodMetaText: {
    fontSize: 11,
    color: COLORS.muted,
    fontWeight: '600',
    marginTop: 4,
  },
  tagRow: {
    flexDirection: 'row',
    marginTop: 5,
  },
  softTag: {
    backgroundColor: '#EBF5EE',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  softTagText: {
    fontSize: 9,
    fontWeight: '700',
    color: COLORS.forestLight,
  },

  clinicalCallout: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#F6FAF7',
    padding: 8,
    borderRadius: 10,
    marginBottom: 12,
  },
  clinicalCalloutText: {
    fontSize: 11,
    color: COLORS.forestDark,
    lineHeight: 15,
    marginLeft: 6,
    flex: 1,
    fontWeight: '500',
  },

  // Action Buttons - Clean hierarchy, no harsh borders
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
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 10,
    flex: 1,
  },
  primaryActionBtnDone: {
    backgroundColor: '#ECFDF5',
  },
  primaryActionText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.white,
    marginLeft: 5,
  },
  primaryActionTextDone: {
    color: '#059669',
  },

  subtleActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0F5F1',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
  },
  subtleActionText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.forest,
    marginLeft: 4,
  },

  swapActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF4EB',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
  },
  swapActionText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.orangeHover,
    marginLeft: 4,
  },

  // Modal Sheet
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '85%',
    padding: 20,
    paddingBottom: 32,
  },
  modalDragHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#E0E6E1',
    alignSelf: 'center',
    marginBottom: 14,
  },
  modalHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 14,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F4F0',
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.forest,
  },
  modalSub: {
    fontSize: 12,
    color: COLORS.muted,
    marginTop: 2,
  },
  modalClose: {
    padding: 4,
  },
  modalBodyScroll: {
    marginBottom: 8,
  },
  modalSectionLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.muted,
    letterSpacing: 0.5,
    marginBottom: 8,
  },

  swapOptionCard: {
    backgroundColor: '#F7F9F6',
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
  },
  swapOptionCardActive: {
    backgroundColor: '#EBF5EE',
  },
  swapOptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  swapFoodThumb: {
    width: 48,
    height: 48,
    borderRadius: 10,
  },
  swapOptionTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.forest,
  },
  swapOptionMeta: {
    fontSize: 11,
    color: COLORS.orangeHover,
    fontWeight: '600',
    marginTop: 2,
  },
  swapOptionDesc: {
    fontSize: 11,
    color: COLORS.dark,
    lineHeight: 16,
    marginTop: 6,
  },
  swapOptionBenefit: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    padding: 6,
    borderRadius: 8,
    marginTop: 6,
  },
  swapOptionBenefitText: {
    fontSize: 10,
    color: COLORS.forestDark,
    marginLeft: 6,
    fontWeight: '500',
  },
  selectPill: {
    backgroundColor: COLORS.orange,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  selectPillText: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: '800',
  },
});
