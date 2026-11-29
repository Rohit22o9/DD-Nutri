import React, { useState, useEffect } from 'react';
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
import { storage } from '../services/storage';

const DATES = [
  { day: 'Tue', date: '25' },
  { day: 'Wed', date: '26' },
  { day: 'Thu', date: '27' },
  { day: 'Fri', date: '28' },
  { day: 'Sat', date: '29' },
  { day: 'Sun', date: '30' },
];

export const TodayDietScreen = ({ navigation }: any) => {
  const [mealSlots, setMealSlots] = useState<MealSlot[]>(DEFAULT_MEAL_SLOTS);
  const [selectedDate, setSelectedDate] = useState('28');
  const [activeSlotModal, setActiveSlotModal] = useState<MealSlot | null>(null);
  const [swapModalVisible, setSwapModalVisible] = useState(false);

  useEffect(() => {
    loadMeals();
    const unsubscribe = navigation?.addListener?.('focus', () => {
      loadMeals();
    });
    return unsubscribe;
  }, [navigation]);

  const loadMeals = async () => {
    try {
      const stored = await storage.getTodayMealSlots();
      if (stored && stored.length > 0) {
        setMealSlots(stored);
      } else {
        setMealSlots(DEFAULT_MEAL_SLOTS);
        await storage.saveTodayMealSlots(DEFAULT_MEAL_SLOTS);
      }
    } catch {
      setMealSlots(DEFAULT_MEAL_SLOTS);
    }
  };

  const toggleConsumed = async (slotId: string) => {
    const updated = mealSlots.map((slot) => {
      if (slot.id === slotId) {
        const isCurrentlyConsumed = !!slot.consumed;
        return {
          ...slot,
          status: isCurrentlyConsumed ? ('ready' as const) : ('logged' as const),
          consumed: isCurrentlyConsumed
            ? undefined
            : {
                percentage: 100 as const,
                loggedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              },
        };
      }
      return slot;
    });
    setMealSlots(updated);
    await storage.saveTodayMealSlots(updated);
  };

  const handleOpenSwapModal = (slot: MealSlot) => {
    setActiveSlotModal(null);
    setTimeout(() => {
      setActiveSlotModal(slot);
      setSwapModalVisible(true);
    }, 200);
  };

  const handleSelectSwapOption = async (option: MealOption) => {
    if (!activeSlotModal) return;
    const updated = mealSlots.map((slot) => {
      if (slot.id === activeSlotModal.id) {
        return {
          ...slot,
          selectedOption: option,
        };
      }
      return slot;
    });
    setMealSlots(updated);
    await storage.saveTodayMealSlots(updated);
    setSwapModalVisible(false);
    setActiveSlotModal(null);
  };

  const totalCalories = mealSlots.reduce((acc, s) => acc + s.selectedOption.macros.calories, 0);
  const consumedSlots = mealSlots.filter((s) => !!s.consumed);
  const loggedMealsCount = consumedSlots.length;
  const consumedCalories = consumedSlots.reduce((acc, s) => acc + s.selectedOption.macros.calories, 0);
  const adherencePercent = Math.min(100, Math.round((loggedMealsCount / mealSlots.length) * 100));

  return (
    <View style={styles.container}>
      {/* Brand Header with Notification Bell */}
      <Header onNotificationPress={() => navigation.navigate('Feedback')} />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Top Greeting & Week Planner Card */}
        <View style={styles.topGreetingCard}>
          <Text style={styles.greetingTitle}>Hello, Priya 👋</Text>
          <Text style={styles.greetingSubtitle}>Plan your meals for the week</Text>

          {/* Week Date Strip */}
          <View style={styles.weekRow}>
            {DATES.map((d) => {
              const isSelected = selectedDate === d.date;
              return (
                <TouchableOpacity
                  key={d.date}
                  style={[styles.dayCard, isSelected && styles.dayCardActive]}
                  onPress={() => setSelectedDate(d.date)}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.dayName, isSelected && styles.dayNameActive]}>{d.day}</Text>
                  <Text style={[styles.dayNumber, isSelected && styles.dayNumberActive]}>{d.date}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Circular Progress Gauge & Status Banner */}
        <View style={styles.progressCard}>
          {/* Circular Ring Gauge */}
          <View style={styles.circleGauge}>
            <View
              style={[
                styles.gaugeRing,
                {
                  borderTopColor: adherencePercent > 0 ? COLORS.forest : '#E5EFE7',
                  borderRightColor: adherencePercent >= 50 ? COLORS.forest : '#E5EFE7',
                  borderBottomColor: adherencePercent >= 75 ? COLORS.forest : '#E5EFE7',
                  borderLeftColor: adherencePercent === 100 ? COLORS.forest : '#E5EFE7',
                },
              ]}
            >
              <Text style={styles.gaugeNumberText}>
                {consumedCalories} / {totalCalories}
              </Text>
              <Text style={styles.gaugeKcalText}>kcal</Text>
            </View>
          </View>

          {/* Center Info Text */}
          <View style={styles.progressInfoCol}>
            <Text style={styles.loggedMealsTitle}>{loggedMealsCount} meals logged</Text>
            <Text style={styles.loggedMealsSub}>
              {loggedMealsCount === mealSlots.length ? 'All meals completed! 🎉' : 'Keep going!'}
            </Text>
          </View>

          {/* Right Leaf Illustration */}
          <View style={styles.leafIconContainer}>
            <Ionicons name="leaf" size={44} color="#A7D0B2" />
          </View>
        </View>

        {/* Section Header */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Today's Meals</Text>
          <TouchableOpacity
            style={styles.viewAllPill}
            onPress={() => navigation.navigate('Macros')}
            activeOpacity={0.7}
          >
            <Text style={styles.viewAllText}>View All →</Text>
          </TouchableOpacity>
        </View>

        {/* The 5 Prescribed Meal Cards */}
        {mealSlots.map((slot) => {
          const isConsumed = !!slot.consumed;

          return (
            <TouchableOpacity
              key={slot.id}
              style={[styles.mealCard, isConsumed && styles.mealCardDone]}
              onPress={() => setActiveSlotModal(slot)}
              activeOpacity={0.9}
            >
              {/* Food Thumbnail */}
              {slot.selectedOption.imageUrl ? (
                <Image source={{ uri: slot.selectedOption.imageUrl }} style={styles.foodThumb} />
              ) : (
                <View style={[styles.foodThumb, styles.placeholderThumb]}>
                  <Ionicons name="restaurant" size={24} color={COLORS.muted} />
                </View>
              )}

              {/* Dish Info Column */}
              <View style={styles.foodDetailsCol}>
                <Text style={styles.foodTitle} numberOfLines={2}>
                  {slot.selectedOption.name}
                </Text>
                <Text style={styles.foodMetaText}>
                  {slot.selectedOption.macros.calories} kcal  •  {slot.selectedOption.macros.protein}g protein
                </Text>
              </View>

              {/* Right Action Button: Mark as Eaten */}
              <TouchableOpacity
                style={[styles.markAsEatenBtn, isConsumed && styles.markAsEatenBtnDone]}
                onPress={() => toggleConsumed(slot.id)}
                activeOpacity={0.8}
              >
                <Ionicons
                  name={isConsumed ? 'checkmark-circle' : 'checkmark-circle-outline'}
                  size={15}
                  color={isConsumed ? '#059669' : COLORS.white}
                />
                <Text style={[styles.markAsEatenText, isConsumed && styles.markAsEatenTextDone]}>
                  {isConsumed ? 'Eaten' : 'Mark as Eaten'}
                </Text>
              </TouchableOpacity>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Meal Detail / Action Sheet (Accessible by tapping any meal card) */}
      <Modal
        visible={!!activeSlotModal && !swapModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setActiveSlotModal(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalDragHandle} />

            {activeSlotModal && (
              <>
                <View style={styles.modalHeaderRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.modalSlotLabel}>{activeSlotModal.title.toUpperCase()}</Text>
                    <Text style={styles.modalDishTitle}>{activeSlotModal.selectedOption.name}</Text>
                    <Text style={styles.modalTimeText}>{activeSlotModal.timeWindow}</Text>
                  </View>
                  <TouchableOpacity onPress={() => setActiveSlotModal(null)} style={styles.modalCloseBtn}>
                    <Ionicons name="close" size={22} color={COLORS.forest} />
                  </TouchableOpacity>
                </View>

                {activeSlotModal.selectedOption.imageUrl ? (
                  <Image
                    source={{ uri: activeSlotModal.selectedOption.imageUrl }}
                    style={styles.modalFoodImage}
                  />
                ) : null}

                {/* Nutrition Highlights */}
                <View style={styles.modalMacroRow}>
                  <View style={styles.modalMacroItem}>
                    <Text style={styles.modalMacroValue}>{activeSlotModal.selectedOption.macros.calories}</Text>
                    <Text style={styles.modalMacroLabel}>Calories</Text>
                  </View>
                  <View style={styles.modalMacroItem}>
                    <Text style={[styles.modalMacroValue, { color: COLORS.orange }]}>
                      {activeSlotModal.selectedOption.macros.protein}g
                    </Text>
                    <Text style={styles.modalMacroLabel}>Protein</Text>
                  </View>
                  <View style={styles.modalMacroItem}>
                    <Text style={styles.modalMacroValue}>{activeSlotModal.selectedOption.portion}</Text>
                    <Text style={styles.modalMacroLabel}>Portion</Text>
                  </View>
                </View>

                {/* Clinical Note */}
                <View style={styles.modalClinicalCallout}>
                  <Ionicons name="leaf-outline" size={15} color={COLORS.forestLight} />
                  <Text style={styles.modalClinicalText}>
                    {activeSlotModal.selectedOption.clinicalNotes}
                  </Text>
                </View>

                {/* Action Buttons */}
                <View style={styles.modalActionButtonsRow}>
                  <TouchableOpacity
                    style={styles.modalCameraBtn}
                    onPress={() => {
                      const slotId = activeSlotModal.id;
                      setActiveSlotModal(null);
                      navigation.navigate('LogPlate', { preselectedSlot: slotId });
                    }}
                    activeOpacity={0.8}
                  >
                    <Ionicons name="camera-outline" size={16} color={COLORS.forest} />
                    <Text style={styles.modalCameraText}>Photo Log</Text>
                  </TouchableOpacity>

                  {activeSlotModal.alternatives.length > 0 && (
                    <TouchableOpacity
                      style={styles.modalSwapBtn}
                      onPress={() => handleOpenSwapModal(activeSlotModal)}
                      activeOpacity={0.8}
                    >
                      <Ionicons name="swap-horizontal" size={16} color={COLORS.orangeHover} />
                      <Text style={styles.modalSwapText}>Swap Dish</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>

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
                <Text style={styles.modalTitle}>Dietitian Alternatives</Text>
                <Text style={styles.modalSub}>For {activeSlotModal?.title}</Text>
              </View>
              <TouchableOpacity onPress={() => setSwapModalVisible(false)} style={styles.modalCloseBtn}>
                <Ionicons name="close" size={22} color={COLORS.forest} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBodyScroll} showsVerticalScrollIndicator={false}>
              {activeSlotModal && (
                <>
                  <Text style={styles.modalSectionLabel}>CURRENT DISH</Text>
                  <View style={[styles.swapOptionCard, styles.swapOptionCardActive]}>
                    <View style={styles.swapOptionRow}>
                      {activeSlotModal.selectedOption.imageUrl ? (
                        <Image
                          source={{ uri: activeSlotModal.selectedOption.imageUrl }}
                          style={styles.swapFoodThumb}
                        />
                      ) : null}
                      <View style={{ flex: 1, marginLeft: 10 }}>
                        <Text style={styles.swapOptionTitle}>{activeSlotModal.selectedOption.name}</Text>
                        <Text style={styles.swapOptionMeta}>
                          {activeSlotModal.selectedOption.macros.calories} kcal • {activeSlotModal.selectedOption.macros.protein}g protein
                        </Text>
                      </View>
                      <Ionicons name="checkmark-circle" size={20} color={COLORS.forest} />
                    </View>
                  </View>

                  <Text style={[styles.modalSectionLabel, { marginTop: 14 }]}>APPROVED OPTIONS</Text>
                  {activeSlotModal.alternatives.map((alt) => (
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
    backgroundColor: '#F5F7F5',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
  },

  // Top Greeting & Week Planner Card
  topGreetingCard: {
    backgroundColor: COLORS.white,
    borderRadius: 24,
    padding: 18,
    marginBottom: 14,
    shadowColor: '#1A3020',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  greetingTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#1B3B22',
  },
  greetingSubtitle: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '500',
    marginTop: 4,
    marginBottom: 16,
  },
  weekRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dayCard: {
    width: 48,
    paddingVertical: 10,
    borderRadius: 16,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 1,
  },
  dayCardActive: {
    backgroundColor: '#264329',
    elevation: 3,
    shadowColor: '#264329',
    shadowOpacity: 0.2,
  },
  dayName: {
    fontSize: 11,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 4,
  },
  dayNameActive: {
    color: '#D1E7D6',
  },
  dayNumber: {
    fontSize: 16,
    fontWeight: '800',
    color: '#111827',
  },
  dayNumberActive: {
    color: COLORS.white,
    fontWeight: '900',
  },

  // Progress Banner Card
  progressCard: {
    backgroundColor: COLORS.white,
    borderRadius: 22,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 18,
    shadowColor: '#1A3020',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  circleGauge: {
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  gaugeRing: {
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 6,
    borderColor: '#E5EFE7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  gaugeNumberText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#1B3B22',
  },
  gaugeKcalText: {
    fontSize: 10,
    color: '#6B7280',
    fontWeight: '500',
    marginTop: 1,
  },
  progressInfoCol: {
    flex: 1,
  },
  loggedMealsTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#1B3B22',
  },
  loggedMealsSub: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '500',
    marginTop: 3,
  },
  leafIconContainer: {
    paddingRight: 4,
  },

  // Section Header Row
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    paddingHorizontal: 2,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: '#1B3B22',
  },
  viewAllPill: {
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 14,
  },
  viewAllText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#264329',
  },

  // Meal Cards
  mealCard: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 12,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#1A3020',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  mealCardDone: {
    backgroundColor: '#FCFEFC',
  },
  foodThumb: {
    width: 66,
    height: 66,
    borderRadius: 16,
    backgroundColor: '#F0F4F0',
  },
  placeholderThumb: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  foodDetailsCol: {
    flex: 1,
    marginLeft: 12,
    marginRight: 8,
  },
  foodTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#1B3B22',
    lineHeight: 18,
  },
  foodMetaText: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '500',
    marginTop: 4,
  },
  markAsEatenBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#264329',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 14,
  },
  markAsEatenBtnDone: {
    backgroundColor: '#ECFDF5',
  },
  markAsEatenText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.white,
    marginLeft: 4,
  },
  markAsEatenTextDone: {
    color: '#059669',
  },

  // Detail Modal Sheet
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 32,
    maxHeight: '85%',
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
    marginBottom: 12,
  },
  modalSlotLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.orangeHover,
    letterSpacing: 0.6,
  },
  modalDishTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1B3B22',
    marginTop: 2,
  },
  modalTimeText: {
    fontSize: 11,
    color: '#6B7280',
    marginTop: 2,
  },
  modalCloseBtn: {
    padding: 4,
  },
  modalFoodImage: {
    width: '100%',
    height: 160,
    borderRadius: 16,
    marginBottom: 14,
  },
  modalMacroRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#F5F7F5',
    borderRadius: 14,
    paddingVertical: 10,
    marginBottom: 12,
  },
  modalMacroItem: {
    alignItems: 'center',
  },
  modalMacroValue: {
    fontSize: 15,
    fontWeight: '800',
    color: '#1B3B22',
  },
  modalMacroLabel: {
    fontSize: 10,
    color: '#6B7280',
    fontWeight: '600',
    marginTop: 2,
  },
  modalClinicalCallout: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#EBF5EE',
    padding: 10,
    borderRadius: 12,
    marginBottom: 16,
  },
  modalClinicalText: {
    fontSize: 11,
    color: '#1B3B22',
    marginLeft: 8,
    flex: 1,
    lineHeight: 16,
    fontWeight: '500',
  },
  modalActionButtonsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  modalCameraBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F0F5F1',
    paddingVertical: 11,
    borderRadius: 12,
  },
  modalCameraText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.forest,
    marginLeft: 6,
  },
  modalSwapBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF4EB',
    paddingVertical: 11,
    borderRadius: 12,
  },
  modalSwapText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.orangeHover,
    marginLeft: 6,
  },

  // Modal Alternatives
  modalTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#1B3B22',
  },
  modalSub: {
    fontSize: 11,
    color: '#6B7280',
    marginTop: 1,
  },
  modalBodyScroll: {
    marginBottom: 8,
  },
  modalSectionLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#6B7280',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  swapOptionCard: {
    backgroundColor: '#F7F9F6',
    borderRadius: 14,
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
    width: 44,
    height: 44,
    borderRadius: 10,
  },
  swapOptionTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#1B3B22',
  },
  swapOptionMeta: {
    fontSize: 11,
    color: COLORS.orangeHover,
    fontWeight: '600',
    marginTop: 2,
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
