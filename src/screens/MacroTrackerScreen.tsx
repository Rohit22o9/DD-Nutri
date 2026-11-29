import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../theme/colors';
import { MealSlot } from '../types';
import { DEFAULT_MEAL_SLOTS } from '../services/api';
import { storage } from '../services/storage';

// Pure React Native Circular Gauge component
interface CircularGaugeProps {
  size?: number;
  strokeWidth?: number;
  percentage?: number;
  color?: string;
  trackColor?: string;
  children?: React.ReactNode;
}

const CircularGauge: React.FC<CircularGaugeProps> = ({
  size = 76,
  strokeWidth = 6,
  percentage = 0,
  color = COLORS.orange,
  trackColor = '#F3F4F6',
  children,
}) => {
  const topColor = percentage > 0 ? color : trackColor;
  const rightColor = percentage >= 25 ? color : trackColor;
  const bottomColor = percentage >= 50 ? color : trackColor;
  const leftColor = percentage >= 75 ? color : trackColor;

  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        borderWidth: strokeWidth,
        borderColor: trackColor,
        borderTopColor: topColor,
        borderRightColor: rightColor,
        borderBottomColor: bottomColor,
        borderLeftColor: leftColor,
        transform: [{ rotate: '-45deg' }],
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <View
        style={{
          transform: [{ rotate: '45deg' }],
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {children}
      </View>
    </View>
  );
};

export const MacroTrackerScreen = ({ navigation }: any) => {
  const insets = useSafeAreaInsets();
  const topPadding = Platform.OS === 'android' ? Math.max(insets.top, 24) : insets.top;

  // Real-time Meal Slots from shared storage
  const [mealSlots, setMealSlots] = useState<MealSlot[]>([]);
  // Protein Target Setting: 20g (Standard) vs 25g (Athletic)
  const [proteinPerMeal, setProteinPerMeal] = useState<number>(20);
  // Portion scaling factor: 0.8x, 1.0x, 1.2x, 1.5x
  const [portionScale, setPortionScale] = useState<number>(1.0);
  // Water tracker: 8 glasses daily goal
  const [waterGlasses, setWaterGlasses] = useState<number>(4);
  // Settings modal
  const [settingsModalVisible, setSettingsModalVisible] = useState(false);

  useEffect(() => {
    loadRealTimeData();
    const unsubscribe = navigation?.addListener?.('focus', () => {
      loadRealTimeData();
    });
    return unsubscribe;
  }, [navigation]);

  const loadRealTimeData = async () => {
    try {
      const storedSlots = await storage.getTodayMealSlots();
      if (storedSlots && storedSlots.length > 0) {
        setMealSlots(storedSlots);
      } else {
        setMealSlots(DEFAULT_MEAL_SLOTS);
        await storage.saveTodayMealSlots(DEFAULT_MEAL_SLOTS);
      }

      const target = await storage.getProteinTarget();
      setProteinPerMeal(target);
      const water = await storage.getWaterIntake();
      setWaterGlasses(water.glasses);
    } catch {
      setMealSlots(DEFAULT_MEAL_SLOTS);
    }
  };

  const handleToggleProteinTarget = async (newTarget: number) => {
    setProteinPerMeal(newTarget);
    await storage.setProteinTarget(newTarget);
  };

  const handleUpdateWater = async (increment: number) => {
    const updated = Math.max(0, Math.min(12, waterGlasses + increment));
    setWaterGlasses(updated);
    await storage.setWaterIntake(updated);
  };

  // Real-time Meal Consumption Toggle
  const handleToggleMealSlot = async (slotId: string) => {
    const updated = mealSlots.map((slot) => {
      if (slot.id === slotId) {
        const isConsumed = !!slot.consumed;
        return {
          ...slot,
          status: isConsumed ? ('ready' as const) : ('logged' as const),
          consumed: isConsumed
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

  // Real-time Target Computations
  const totalPrescribedCalories = mealSlots.reduce(
    (acc, s) => acc + (s.selectedOption?.macros?.calories || 0),
    0
  );
  const baseCalories = totalPrescribedCalories > 0 ? totalPrescribedCalories : 1450;
  const currentCalories = Math.round(baseCalories * portionScale);

  const targetProteinGrams = proteinPerMeal === 20 ? 75 : 95;
  const currentProteinGrams = Math.round(targetProteinGrams * portionScale);
  const currentCarbsGrams = Math.round(160 * portionScale);
  const currentFatsGrams = Math.round(40 * portionScale);
  const currentFiberGrams = Math.round(32 * portionScale);

  // Real-time Consumed Macros from actual logged meals
  const consumedSlots = mealSlots.filter((s) => !!s.consumed);
  const loggedCalories = consumedSlots.reduce(
    (acc, s) => acc + Math.round((s.selectedOption?.macros?.calories || 0) * portionScale),
    0
  );
  const loggedProtein = consumedSlots.reduce(
    (acc, s) => acc + Math.round((s.selectedOption?.macros?.protein || 0) * portionScale),
    0
  );
  const loggedCarbs = consumedSlots.reduce(
    (acc, s) => acc + Math.round((s.selectedOption?.macros?.carbs || 0) * portionScale),
    0
  );
  const loggedFats = consumedSlots.reduce(
    (acc, s) => acc + Math.round((s.selectedOption?.macros?.fats || 0) * portionScale),
    0
  );
  const loggedFiber = consumedSlots.reduce(
    (acc, s) => acc + Math.round((s.selectedOption?.macros?.fiber || 0) * portionScale),
    0
  );

  const remainingCalories = Math.max(0, currentCalories - loggedCalories);
  const remainingProtein = Math.max(0, currentProteinGrams - loggedProtein);
  const remainingCarbs = Math.max(0, currentCarbsGrams - loggedCarbs);
  const remainingFats = Math.max(0, currentFatsGrams - loggedFats);

  const caloriePct = currentCalories > 0 ? Math.min(100, Math.round((loggedCalories / currentCalories) * 100)) : 0;
  const proteinPct = currentProteinGrams > 0 ? Math.min(100, Math.round((loggedProtein / currentProteinGrams) * 100)) : 0;
  const carbsPct = currentCarbsGrams > 0 ? Math.min(100, Math.round((loggedCarbs / currentCarbsGrams) * 100)) : 0;
  const fatsPct = currentFatsGrams > 0 ? Math.min(100, Math.round((loggedFats / currentFatsGrams) * 100)) : 0;

  const portionOptions = [
    { scale: 0.8, label: '0.8x 🥗' },
    { scale: 1.0, label: '1.0x 🍽️' },
    { scale: 1.2, label: '1.2x 🍲' },
    { scale: 1.5, label: '1.5x 🚀' },
  ];

  // Helper for meal slot icons
  const getSlotIcon = (slotId: string) => {
    switch (slotId) {
      case 'morning_elixir':
        return 'leaf-outline';
      case 'breakfast':
        return 'cafe-outline';
      case 'lunch':
        return 'sunny-outline';
      case 'evening_snack':
        return 'restaurant-outline';
      case 'dinner':
        return 'moon-outline';
      default:
        return 'nutrition-outline';
    }
  };

  return (
    <View style={styles.container}>
      {/* Top Header Bar matching user screenshot */}
      <View style={[styles.topBar, { paddingTop: topPadding + 6 }]}>
        <View style={styles.brandTitleCol}>
          <Text style={styles.brandTitleDaily}>Daily</Text>
          <Text style={styles.brandTitleDrop}>Drop</Text>
        </View>

        <TouchableOpacity
          style={styles.bellBtn}
          onPress={() => navigation.navigate('Feedback')}
          activeOpacity={0.7}
        >
          <Ionicons name="notifications-outline" size={22} color="#1F2937" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Screen Title & Today Pill Header */}
        <View style={styles.screenHeaderRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.screenMainTitle}>Your nutrition</Text>
            <Text style={styles.screenSubTitle}>Small steps. Healthier every day.</Text>
          </View>

          <TouchableOpacity
            style={styles.todayPill}
            onPress={() => loadRealTimeData()}
            activeOpacity={0.7}
          >
            <Ionicons name="calendar-outline" size={15} color="#111827" style={{ marginRight: 6 }} />
            <Text style={styles.todayPillText}>Today</Text>
          </TouchableOpacity>
        </View>

        {/* 1. Daily Calorie Budget Card (Deep Forest Green) */}
        <View style={styles.budgetCard}>
          <Text style={styles.budgetCardTitle}>Daily calorie budget</Text>

          <View style={styles.budgetContentRow}>
            {/* Left Donut Gauge */}
            <View style={styles.gaugeContainer}>
              <CircularGauge
                size={116}
                strokeWidth={9}
                percentage={caloriePct}
                color="#F39C4F"
                trackColor="#385A3C"
              >
                <Text style={styles.gaugeRemainingNum}>{remainingCalories}</Text>
                <Text style={styles.gaugeRemainingSub}>kcal remaining</Text>
              </CircularGauge>
            </View>

            {/* Right Metrics Column */}
            <View style={styles.budgetMetricsCol}>
              <Text style={styles.metricLabel}>Consumed</Text>
              <Text style={styles.metricValue}>{loggedCalories} kcal</Text>

              <Text style={[styles.metricLabel, { marginTop: 14 }]}>Daily target</Text>
              <Text style={styles.metricValue}>{currentCalories.toLocaleString()} kcal</Text>

              <Text style={styles.metricPctSub}>{caloriePct}% of daily target</Text>
            </View>
          </View>
        </View>

        {/* 2. Macronutrients Card (White Card with 3 Circular Rings) */}
        <View style={styles.whiteCard}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.cardMainTitle}>Macronutrients</Text>
            <TouchableOpacity
              onPress={() => setSettingsModalVisible(true)}
              style={styles.settingsIconBtn}
              activeOpacity={0.7}
            >
              <Ionicons name="options-outline" size={20} color="#4B5563" />
            </TouchableOpacity>
          </View>

          {/* 3 Circular Rings: Protein, Carbs, Fats */}
          <View style={styles.macroRingsRow}>
            {/* Protein */}
            <View style={styles.macroRingItem}>
              <CircularGauge
                size={78}
                strokeWidth={6}
                percentage={proteinPct}
                color="#ED8533"
                trackColor="#F3F4F6"
              >
                <Text style={styles.ringValueText}>{loggedProtein}g</Text>
                <Text style={styles.ringTotalText}>of {currentProteinGrams}g</Text>
              </CircularGauge>
              <Text style={styles.macroNameText}>Protein</Text>
              <Text style={styles.macroSubText}>{remainingProtein}g left</Text>
            </View>

            {/* Carbs */}
            <View style={styles.macroRingItem}>
              <CircularGauge
                size={78}
                strokeWidth={6}
                percentage={carbsPct}
                color="#EAB308"
                trackColor="#F3F4F6"
              >
                <Text style={styles.ringValueText}>{loggedCarbs}g</Text>
                <Text style={styles.ringTotalText}>of {currentCarbsGrams}g</Text>
              </CircularGauge>
              <Text style={styles.macroNameText}>Carbs</Text>
              <Text style={styles.macroSubText}>{remainingCarbs}g left</Text>
            </View>

            {/* Fats */}
            <View style={styles.macroRingItem}>
              <CircularGauge
                size={78}
                strokeWidth={6}
                percentage={fatsPct}
                color="#264329"
                trackColor="#F3F4F6"
              >
                <Text style={styles.ringValueText}>{loggedFats}g</Text>
                <Text style={styles.ringTotalText}>of {currentFatsGrams}g</Text>
              </CircularGauge>
              <Text style={styles.macroNameText}>Fats</Text>
              <Text style={styles.macroSubText}>{remainingFats}g left</Text>
            </View>
          </View>

          {/* Dietary Fibre Row */}
          <View style={styles.fibreDividerRow}>
            <View style={styles.fibreLeftGroup}>
              <Ionicons name="leaf-outline" size={20} color="#16A34A" style={{ marginRight: 10 }} />
              <View>
                <Text style={styles.fibreTitle}>Dietary fibre</Text>
                <Text style={styles.fibreSubtitle}>
                  {loggedFiber}g logged of {currentFiberGrams}g daily target
                </Text>
              </View>
            </View>
            <Text style={styles.fibreGoalText}>{currentFiberGrams}g goal</Text>
          </View>
        </View>

        {/* 3. Your Meals Today Card (Real-Time Dynamic List) */}
        <View style={styles.whiteCard}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.cardMainTitle}>Your meals today</Text>
            <TouchableOpacity onPress={() => navigation.navigate('LogPlate')} activeOpacity={0.7}>
              <Text style={styles.viewDiaryLink}>View diary</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.mealsList}>
            {mealSlots.map((slot, index) => {
              const isConsumed = !!slot.consumed;
              const isLast = index === mealSlots.length - 1;

              return (
                <TouchableOpacity
                  key={slot.id}
                  style={[styles.mealItemRow, isLast && { borderBottomWidth: 0 }]}
                  onPress={() => handleToggleMealSlot(slot.id)}
                  activeOpacity={0.7}
                >
                  <View style={[styles.mealIconBox, isConsumed && styles.mealIconBoxConsumed]}>
                    <Ionicons
                      name={getSlotIcon(slot.id) as any}
                      size={18}
                      color={isConsumed ? '#16A34A' : '#264329'}
                    />
                  </View>

                  <View style={styles.mealInfoCol}>
                    <Text style={styles.mealNameText}>{slot.title}</Text>
                    <Text style={[styles.mealStatusText, isConsumed && styles.mealStatusTextDone]}>
                      {isConsumed ? `Logged • ${slot.selectedOption?.name}` : 'Not logged yet'}
                    </Text>
                  </View>

                  {isConsumed ? (
                    <Ionicons name="checkmark-circle-outline" size={22} color="#16A34A" />
                  ) : (
                    <Ionicons name="add-circle-outline" size={22} color="#16A34A" />
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* 4. Personalised Nutrition Insight Banner (Computed dynamically from remaining macros) */}
        <View style={styles.insightBanner}>
          <View style={styles.insightHeaderRow}>
            <Ionicons name="sparkles-outline" size={16} color="#C2410C" />
            <Text style={styles.insightTitle}>Personalised nutrition insight</Text>
          </View>
          <Text style={styles.insightBody}>
            {loggedCalories === 0
              ? 'No meals logged yet today. Tap any meal above or tap "Log a Meal" to record your plate and keep your dietitian updated.'
              : remainingProtein > 0
              ? `You have ${remainingProtein}g of protein remaining today. Consider a protein-rich ${
                  consumedSlots.some((s) => s.id === 'dinner') ? 'evening snack' : 'dinner'
                } to help meet your target.`
              : `Outstanding! You have reached 100% of your daily protein target (${currentProteinGrams}g) for today.`}
          </Text>
        </View>

        {/* 5. Large Brand Orange Log a Meal Button */}
        <TouchableOpacity
          style={styles.logMealBtn}
          onPress={() => navigation.navigate('LogPlate')}
          activeOpacity={0.85}
        >
          <Ionicons name="camera-outline" size={20} color="#FFFFFF" style={{ marginRight: 8 }} />
          <Text style={styles.logMealBtnText}>Log a Meal</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Settings Modal (Accessible via tune/sliders icon) */}
      <Modal
        visible={settingsModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setSettingsModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalDragHandle} />

            <View style={styles.modalHeaderRow}>
              <Text style={styles.modalTitle}>Nutrition Settings ⚙️</Text>
              <TouchableOpacity onPress={() => setSettingsModalVisible(false)}>
                <Ionicons name="close-circle" size={24} color="#6B7280" />
              </TouchableOpacity>
            </View>

            {/* Protein Target Preference */}
            <Text style={styles.modalSectionLabel}>PROTEIN TARGET GOAL</Text>
            <View style={styles.segmentedControl}>
              <TouchableOpacity
                style={[styles.segmentItem, proteinPerMeal === 20 && styles.segmentItemActive]}
                onPress={() => handleToggleProteinTarget(20)}
              >
                <Text style={[styles.segmentText, proteinPerMeal === 20 && styles.segmentTextActive]}>
                  20g Standard ⚡ (75g Daily)
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.segmentItem, proteinPerMeal === 25 && styles.segmentItemActive]}
                onPress={() => handleToggleProteinTarget(25)}
              >
                <Text style={[styles.segmentText, proteinPerMeal === 25 && styles.segmentTextActive]}>
                  25g Athletic 🔥 (95g Daily)
                </Text>
              </TouchableOpacity>
            </View>

            {/* Portion Scaling */}
            <Text style={[styles.modalSectionLabel, { marginTop: 16 }]}>PORTION SCALING</Text>
            <View style={styles.portionPillsRow}>
              {portionOptions.map((item) => {
                const active = portionScale === item.scale;
                return (
                  <TouchableOpacity
                    key={item.scale}
                    style={[styles.portionPill, active && styles.portionPillActive]}
                    onPress={() => setPortionScale(item.scale)}
                  >
                    <Text style={[styles.portionPillText, active && styles.portionPillTextActive]}>
                      {item.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Hydration */}
            <Text style={[styles.modalSectionLabel, { marginTop: 16 }]}>WATER INTAKE (GLASSES)</Text>
            <View style={styles.waterRow}>
              <Text style={styles.waterCountText}>
                {waterGlasses} / 8 Glasses ({waterGlasses * 250} ml)
              </Text>
              <View style={styles.waterBtnsRow}>
                <TouchableOpacity
                  style={styles.waterBtn}
                  onPress={() => handleUpdateWater(1)}
                >
                  <Text style={styles.waterBtnText}>+1 Glass 🥛</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.waterBtn, { backgroundColor: '#F3F4F6', marginLeft: 8 }]}
                  onPress={() => handleUpdateWater(-1)}
                >
                  <Text style={[styles.waterBtnText, { color: '#4B5563' }]}>-1 ↩️</Text>
                </TouchableOpacity>
              </View>
            </View>

            <TouchableOpacity
              style={styles.modalDoneBtn}
              onPress={() => setSettingsModalVisible(false)}
            >
              <Text style={styles.modalDoneBtnText}>Save Targets</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F6F9F6',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 10,
    backgroundColor: '#F6F9F6',
  },
  brandTitleCol: {
    flexDirection: 'column',
  },
  brandTitleDaily: {
    fontSize: 16,
    fontWeight: '800',
    color: '#264329',
    lineHeight: 18,
  },
  brandTitleDrop: {
    fontSize: 16,
    fontWeight: '800',
    color: '#ED8533',
    lineHeight: 18,
  },
  bellBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 32,
  },

  // Screen Header Row
  screenHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
    marginBottom: 16,
  },
  screenMainTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#111827',
  },
  screenSubTitle: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  todayPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  todayPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#111827',
  },

  // 1. Daily Calorie Budget Card (Forest Green)
  budgetCard: {
    backgroundColor: '#1E3A24',
    borderRadius: 24,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#1E3A24',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 4,
  },
  budgetCardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 16,
  },
  budgetContentRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  gaugeContainer: {
    marginRight: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gaugeRemainingNum: {
    fontSize: 26,
    fontWeight: '800',
    color: '#FFFFFF',
    lineHeight: 30,
  },
  gaugeRemainingSub: {
    fontSize: 10,
    color: 'rgba(255, 255, 255, 0.8)',
    fontWeight: '500',
    marginTop: 2,
  },
  budgetMetricsCol: {
    flex: 1,
  },
  metricLabel: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.75)',
  },
  metricValue: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFFFF',
    marginTop: 2,
  },
  metricPctSub: {
    fontSize: 12,
    fontWeight: '700',
    color: '#F97316',
    marginTop: 10,
  },

  // 2. White Card General
  whiteCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 18,
    marginBottom: 16,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  cardMainTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
  },
  settingsIconBtn: {
    padding: 4,
  },

  // Macro 3 Rings Row
  macroRingsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    marginBottom: 18,
  },
  macroRingItem: {
    alignItems: 'center',
  },
  ringValueText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#111827',
  },
  ringTotalText: {
    fontSize: 9,
    fontWeight: '600',
    color: '#9CA3AF',
    marginTop: 1,
  },
  macroNameText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#111827',
    marginTop: 8,
  },
  macroSubText: {
    fontSize: 11,
    color: '#6B7280',
    marginTop: 2,
  },

  // Fibre Row
  fibreDividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  fibreLeftGroup: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  fibreTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#111827',
  },
  fibreSubtitle: {
    fontSize: 11,
    color: '#6B7280',
    marginTop: 1,
  },
  fibreGoalText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#111827',
  },

  // 3. Your Meals Today
  viewDiaryLink: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
  },
  mealsList: {
    marginTop: 2,
  },
  mealItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F9FAFB',
  },
  mealIconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  mealIconBoxConsumed: {
    backgroundColor: '#EDF7ED',
  },
  mealInfoCol: {
    flex: 1,
  },
  mealNameText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#111827',
  },
  mealStatusText: {
    fontSize: 11,
    color: '#6B7280',
    marginTop: 2,
  },
  mealStatusTextDone: {
    color: '#16A34A',
    fontWeight: '600',
  },

  // 4. Personalised Nutrition Insight
  insightBanner: {
    backgroundColor: '#FFF7ED',
    borderRadius: 18,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#FFEDD5',
  },
  insightHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  insightTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#9A3412',
    marginLeft: 6,
  },
  insightBody: {
    fontSize: 13,
    lineHeight: 18,
    color: '#7C2D12',
  },

  // 5. Large Brand Orange Log a Meal Button
  logMealBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ED8533',
    height: 52,
    borderRadius: 26,
    shadowColor: '#ED8533',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 3,
  },
  logMealBtnText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FFFFFF',
  },

  // Settings Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 36,
  },
  modalDragHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#D1D5DB',
    alignSelf: 'center',
    marginBottom: 16,
  },
  modalHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#111827',
  },
  modalSectionLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#6B7280',
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  segmentedControl: {
    flexDirection: 'column',
    gap: 8,
  },
  segmentItem: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  segmentItemActive: {
    backgroundColor: '#EDF7ED',
    borderColor: '#264329',
  },
  segmentText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#4B5563',
  },
  segmentTextActive: {
    color: '#264329',
    fontWeight: '800',
  },
  portionPillsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 6,
  },
  portionPill: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  portionPillActive: {
    backgroundColor: '#264329',
    borderColor: '#264329',
  },
  portionPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#374151',
  },
  portionPillTextActive: {
    color: '#FFFFFF',
  },
  waterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 12,
  },
  waterCountText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#111827',
  },
  waterBtnsRow: {
    flexDirection: 'row',
  },
  waterBtn: {
    backgroundColor: '#264329',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  waterBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  modalDoneBtn: {
    backgroundColor: '#264329',
    height: 46,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
  },
  modalDoneBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF',
  },
});
