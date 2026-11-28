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
import { DateStrip } from '../components/DateStrip';
import { MealSlot, MealOption } from '../types';
import { DEFAULT_MEAL_SLOTS } from '../services/api';

export const TodayDietScreen = ({ navigation }: any) => {
  const [mealSlots, setMealSlots] = useState<MealSlot[]>(DEFAULT_MEAL_SLOTS);
  const [selectedSlotForSwap, setSelectedSlotForSwap] = useState<MealSlot | null>(null);
  const [swapModalVisible, setSwapModalVisible] = useState(false);
  const [expandedSlotId, setExpandedSlotId] = useState<string | null>(null);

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
  const totalCarbs = mealSlots.reduce((acc, s) => acc + s.selectedOption.macros.carbs, 0);
  const totalFats = mealSlots.reduce((acc, s) => acc + s.selectedOption.macros.fats, 0);
  
  const consumedSlots = mealSlots.filter((s) => !!s.consumed);
  const loggedMealsCount = consumedSlots.length;
  const consumedCalories = consumedSlots.reduce((acc, s) => acc + s.selectedOption.macros.calories, 0);
  const adherencePercent = Math.round((loggedMealsCount / mealSlots.length) * 100);

  return (
    <View style={styles.container}>
      <Header
        patientName="Priya Sharma"
        onNotificationPress={() => navigation.navigate('Feedback')}
      />

      {/* Interactive Date Selector */}
      <DateStrip />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Hero Daily Adherence & Progress Card */}
        <View style={styles.heroCard}>
          <View style={styles.heroTop}>
            <View style={styles.heroTextCol}>
              <View style={styles.protocolBadge}>
                <Ionicons name="sparkles" size={12} color={COLORS.orange} />
                <Text style={styles.protocolText}>DIABETIC GLYCEMIC PROTOCOL</Text>
              </View>
              <Text style={styles.heroCalories}>
                {consumedCalories} <Text style={styles.heroCalorieTotal}>/ {totalCalories} kcal</Text>
              </Text>
              <Text style={styles.heroSubtext}>
                {totalCalories - consumedCalories > 0
                  ? `${totalCalories - consumedCalories} kcal remaining for today`
                  : 'Daily target achieved!'}
              </Text>
            </View>

            {/* Circular Adherence Metric */}
            <View style={styles.progressCircle}>
              <Text style={styles.circlePct}>{adherencePercent}%</Text>
              <Text style={styles.circleLabel}>Logged</Text>
              <Text style={styles.circleCount}>{loggedMealsCount}/5 Meals</Text>
            </View>
          </View>

          {/* 4-Pill Macro Quick Summary */}
          <View style={styles.macroPillRow}>
            <View style={styles.macroPill}>
              <Text style={styles.macroPillLabel}>PROTEIN</Text>
              <Text style={[styles.macroPillValue, { color: COLORS.orange }]}>{totalProtein}g</Text>
              <Text style={styles.macroTargetText}>Target: 75g</Text>
            </View>
            <View style={[styles.macroPill, styles.macroPillBorder]}>
              <Text style={styles.macroPillLabel}>CARBS</Text>
              <Text style={styles.macroPillValue}>{totalCarbs}g</Text>
              <Text style={styles.macroTargetText}>Low GI (40-45)</Text>
            </View>
            <View style={[styles.macroPill, styles.macroPillBorder]}>
              <Text style={styles.macroPillLabel}>FATS</Text>
              <Text style={styles.macroPillValue}>{totalFats}g</Text>
              <Text style={styles.macroTargetText}>MUFA / Seeds</Text>
            </View>
            <View style={[styles.macroPill, styles.macroPillBorder]}>
              <Text style={styles.macroPillLabel}>PREP</Text>
              <Text style={[styles.macroPillValue, { color: COLORS.forestLight }]}>Daily Drop</Text>
              <Text style={styles.macroTargetText}>Kitchen Verified</Text>
            </View>
          </View>
        </View>

        {/* 100% Celebration Banner */}
        {loggedMealsCount === mealSlots.length && (
          <View style={styles.celebrationCard}>
            <Ionicons name="trophy" size={24} color={COLORS.orange} />
            <View style={{ marginLeft: 12, flex: 1 }}>
              <Text style={styles.celebrationTitle}>100% Clinical Adherence Today! 🎉</Text>
              <Text style={styles.celebrationSub}>
                All 5 prescribed meals have been logged. Dt. Ananya Gupta has received your daily plate diary.
              </Text>
            </View>
          </View>
        )}

        {/* Clinical Schedule Section Title */}
        <View style={styles.sectionTitleRow}>
          <Text style={styles.sectionHeader}>TODAY'S PRESCRIBED MEALS</Text>
          <Text style={styles.sectionSubCount}>{loggedMealsCount} of 5 completed</Text>
        </View>

        {/* Rich 5-Slot Clinical Meal Cards */}
        {mealSlots.map((slot, index) => {
          const isConsumed = !!slot.consumed;
          const isExpanded = expandedSlotId === slot.id;

          return (
            <View
              key={slot.id}
              style={[
                styles.mealCard,
                isConsumed && styles.mealCardConsumed,
              ]}
            >
              {/* Slot Header Bar */}
              <View style={styles.slotHeaderBar}>
                <View style={styles.slotTimeLeft}>
                  <View style={[styles.slotIconCircle, isConsumed && styles.slotIconCircleDone]}>
                    <Ionicons
                      name={(slot.slotIcon as any) || 'restaurant-outline'}
                      size={15}
                      color={isConsumed ? COLORS.white : COLORS.forest}
                    />
                  </View>
                  <View>
                    <Text style={styles.slotTitleText}>{slot.title.toUpperCase()}</Text>
                    <Text style={styles.slotTimeWindow}>{slot.timeWindow}</Text>
                  </View>
                </View>

                {isConsumed ? (
                  <View style={styles.loggedBadge}>
                    <Ionicons name="checkmark-circle" size={14} color="#10B981" />
                    <Text style={styles.loggedBadgeText}>Eaten {slot.consumed?.loggedAt}</Text>
                  </View>
                ) : (
                  <View style={styles.readyBadge}>
                    <Text style={styles.readyBadgeText}>Slot {index + 1} of 5</Text>
                  </View>
                )}
              </View>

              {/* Meal Hero: Image + Title + Portions */}
              <View style={styles.mealHero}>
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

                <View style={styles.mealMetaCol}>
                  <Text style={styles.dishName} numberOfLines={2}>
                    {slot.selectedOption.name}
                  </Text>
                  
                  {/* Grams & Portions */}
                  <View style={styles.portionBadgeRow}>
                    <View style={styles.portionPill}>
                      <Ionicons name="scale-outline" size={12} color={COLORS.forest} />
                      <Text style={styles.portionPillText}>
                        {slot.selectedOption.portion}
                      </Text>
                    </View>
                    <View style={styles.caloriePill}>
                      <Text style={styles.caloriePillText}>
                        {slot.selectedOption.macros.calories} kcal
                      </Text>
                    </View>
                  </View>

                  {/* Micro Tags */}
                  <View style={styles.tagRow}>
                    <View style={styles.proteinTag}>
                      <Text style={styles.proteinTagText}>
                        {slot.selectedOption.macros.protein}g Protein
                      </Text>
                    </View>
                    {slot.selectedOption.tags?.[0] ? (
                      <View style={styles.clinicalFeatureTag}>
                        <Text style={styles.clinicalFeatureText}>
                          {slot.selectedOption.tags[0]}
                        </Text>
                      </View>
                    ) : null}
                  </View>
                </View>
              </View>

              {/* Clinical Benefit Callout */}
              <View style={styles.clinicalCallout}>
                <Ionicons name="shield-checkmark" size={13} color={COLORS.forest} style={{ marginTop: 1 }} />
                <Text style={styles.clinicalCalloutText}>
                  {slot.selectedOption.clinicalNotes}
                </Text>
              </View>

              {/* Action Buttons: Mark Eaten | Snap Plate | Swap Meal */}
              <View style={styles.actionButtonBar}>
                <TouchableOpacity
                  style={[styles.markEatenBtn, isConsumed && styles.markEatenBtnDone]}
                  onPress={() => toggleConsumed(slot.id)}
                  activeOpacity={0.8}
                >
                  <Ionicons
                    name={isConsumed ? 'checkmark-circle' : 'checkmark-outline'}
                    size={17}
                    color={isConsumed ? COLORS.white : COLORS.forest}
                  />
                  <Text style={[styles.markEatenText, isConsumed && styles.markEatenTextDone]}>
                    {isConsumed ? 'Completed' : 'Mark Eaten'}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.snapPlateBtn}
                  onPress={() => navigation.navigate('LogPlate', { preselectedSlot: slot.id })}
                  activeOpacity={0.8}
                >
                  <Ionicons name="camera-outline" size={16} color={COLORS.forest} />
                  <Text style={styles.snapPlateText}>Photo</Text>
                </TouchableOpacity>

                {slot.alternatives.length > 0 && (
                  <TouchableOpacity
                    style={styles.swapDishBtn}
                    onPress={() => handleOpenSwapModal(slot)}
                    activeOpacity={0.8}
                  >
                    <Ionicons name="swap-horizontal" size={16} color={COLORS.orangeHover} />
                    <Text style={styles.swapDishText}>Swap</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          );
        })}
      </ScrollView>

      {/* Enhanced Clinical Swap Modal */}
      <Modal
        visible={swapModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setSwapModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHandle} />
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalHeaderTitle}>Dietitian-Approved Alternatives</Text>
                <Text style={styles.modalHeaderSub}>
                  Slot: {selectedSlotForSwap?.title} • Calibrated for Glycemic Balance
                </Text>
              </View>
              <TouchableOpacity onPress={() => setSwapModalVisible(false)} style={styles.modalCloseBtn}>
                <Ionicons name="close" size={22} color={COLORS.forest} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalScroll}>
              {selectedSlotForSwap && (
                <>
                  <Text style={styles.modalSectionLabel}>CURRENT PRESCRIBED MEAL</Text>
                  <View style={[styles.swapCard, styles.swapCardActive]}>
                    <View style={styles.swapCardTop}>
                      {selectedSlotForSwap.selectedOption.imageUrl ? (
                        <Image
                          source={{ uri: selectedSlotForSwap.selectedOption.imageUrl }}
                          style={styles.swapThumb}
                        />
                      ) : null}
                      <View style={{ flex: 1, marginLeft: 10 }}>
                        <Text style={styles.swapDishTitle}>
                          {selectedSlotForSwap.selectedOption.name}
                        </Text>
                        <Text style={styles.swapMacros}>
                          {selectedSlotForSwap.selectedOption.macros.calories} kcal •{' '}
                          {selectedSlotForSwap.selectedOption.macros.protein}g Protein •{' '}
                          {selectedSlotForSwap.selectedOption.portion}
                        </Text>
                      </View>
                      <Ionicons name="checkmark-circle" size={22} color={COLORS.forest} />
                    </View>
                  </View>

                  <Text style={[styles.modalSectionLabel, { marginTop: 14 }]}>
                    APPROVED SUBSTITUTES (EQUAL MACRO IMPACT)
                  </Text>
                  {selectedSlotForSwap.alternatives.map((alt) => (
                    <TouchableOpacity
                      key={alt.id}
                      style={styles.swapCard}
                      onPress={() => handleSelectSwapOption(alt)}
                      activeOpacity={0.8}
                    >
                      <View style={styles.swapCardTop}>
                        {alt.imageUrl ? (
                          <Image source={{ uri: alt.imageUrl }} style={styles.swapThumb} />
                        ) : null}
                        <View style={{ flex: 1, marginLeft: 10 }}>
                          <Text style={styles.swapDishTitle}>{alt.name}</Text>
                          <Text style={styles.swapMacros}>
                            {alt.macros.calories} kcal • {alt.macros.protein}g Protein • {alt.portion}
                          </Text>
                        </View>
                        <View style={styles.selectPill}>
                          <Text style={styles.selectPillText}>Select</Text>
                        </View>
                      </View>

                      <Text style={styles.swapDesc}>{alt.description}</Text>
                      
                      <View style={styles.swapTagRow}>
                        <Ionicons name="shield-checkmark" size={12} color={COLORS.forestLight} />
                        <Text style={styles.swapTagText}>{alt.clinicalNotes}</Text>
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
    backgroundColor: COLORS.cream,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
  },
  heroCard: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  heroTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  heroTextCol: {
    flex: 1,
    marginRight: 10,
  },
  protocolBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.orangeLight,
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#F9CCA5',
    marginBottom: 6,
  },
  protocolText: {
    fontSize: 9,
    fontWeight: '800',
    color: COLORS.orangeHover,
    marginLeft: 4,
    letterSpacing: 0.5,
  },
  heroCalories: {
    fontSize: 26,
    fontWeight: '900',
    color: COLORS.forest,
    letterSpacing: -0.5,
  },
  heroCalorieTotal: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.muted,
  },
  heroSubtext: {
    fontSize: 11,
    color: COLORS.muted,
    marginTop: 2,
    fontWeight: '500',
  },
  progressCircle: {
    width: 82,
    height: 82,
    borderRadius: 41,
    backgroundColor: COLORS.mintSubtle,
    borderWidth: 3,
    borderColor: COLORS.forest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circlePct: {
    fontSize: 18,
    fontWeight: '900',
    color: COLORS.forest,
  },
  circleLabel: {
    fontSize: 8,
    fontWeight: '700',
    color: COLORS.forestLight,
    textTransform: 'uppercase',
  },
  circleCount: {
    fontSize: 9,
    fontWeight: '800',
    color: COLORS.orangeHover,
    marginTop: 1,
  },
  macroPillRow: {
    flexDirection: 'row',
    backgroundColor: COLORS.mintSubtle,
    borderRadius: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
  },
  macroPill: {
    flex: 1,
    alignItems: 'center',
  },
  macroPillBorder: {
    borderLeftWidth: 1,
    borderLeftColor: COLORS.mintBorder,
  },
  macroPillLabel: {
    fontSize: 9,
    fontWeight: '800',
    color: COLORS.muted,
    letterSpacing: 0.6,
    marginBottom: 2,
  },
  macroPillValue: {
    fontSize: 14,
    fontWeight: '900',
    color: COLORS.forest,
  },
  macroTargetText: {
    fontSize: 8,
    color: COLORS.muted,
    marginTop: 2,
    fontWeight: '600',
  },
  celebrationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.successBg,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.successBorder,
    marginBottom: 16,
  },
  celebrationTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#065F46',
  },
  celebrationSub: {
    fontSize: 11,
    color: '#047857',
    marginTop: 2,
    lineHeight: 15,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionHeader: {
    fontSize: 11,
    fontWeight: '900',
    color: COLORS.muted,
    letterSpacing: 1,
  },
  sectionSubCount: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.forestLight,
  },
  mealCard: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  mealCardConsumed: {
    borderColor: '#A7F3D0',
    backgroundColor: '#FAFDFB',
  },
  slotHeaderBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.mintSubtle,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.mintBorder,
  },
  slotTimeLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  slotIconCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
  },
  slotIconCircleDone: {
    backgroundColor: COLORS.forest,
    borderColor: COLORS.forest,
  },
  slotTitleText: {
    fontSize: 11,
    fontWeight: '900',
    color: COLORS.forest,
    letterSpacing: 0.5,
  },
  slotTimeWindow: {
    fontSize: 10,
    color: COLORS.muted,
    fontWeight: '600',
  },
  loggedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  loggedBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#059669',
    marginLeft: 4,
  },
  readyBadge: {
    backgroundColor: COLORS.cream,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
  },
  readyBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.muted,
  },
  mealHero: {
    flexDirection: 'row',
    padding: 14,
    alignItems: 'flex-start',
  },
  foodThumb: {
    width: 84,
    height: 84,
    borderRadius: 14,
    backgroundColor: COLORS.cream,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
  },
  foodThumbPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  mealMetaCol: {
    flex: 1,
    marginLeft: 12,
  },
  dishName: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.forest,
    lineHeight: 20,
    marginBottom: 6,
  },
  portionBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  portionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.cream,
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
  },
  portionPillText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.forest,
    marginLeft: 3,
  },
  caloriePill: {
    backgroundColor: COLORS.orangeLight,
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#F9CCA5',
  },
  caloriePillText: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.orangeHover,
  },
  tagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  proteinTag: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  proteinTagText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#B45309',
  },
  clinicalFeatureTag: {
    backgroundColor: COLORS.mint,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
  },
  clinicalFeatureText: {
    fontSize: 9,
    fontWeight: '700',
    color: COLORS.forestDark,
  },
  clinicalCallout: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: COLORS.mintSubtle,
    marginHorizontal: 14,
    marginBottom: 12,
    padding: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
  },
  clinicalCalloutText: {
    fontSize: 11,
    color: COLORS.forestDark,
    lineHeight: 15,
    marginLeft: 6,
    flex: 1,
    fontWeight: '500',
  },
  actionButtonBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingBottom: 14,
    gap: 8,
  },
  markEatenBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.cream,
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
    flex: 1,
    justifyContent: 'center',
  },
  markEatenBtnDone: {
    backgroundColor: COLORS.forest,
    borderColor: COLORS.forest,
  },
  markEatenText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.forest,
    marginLeft: 6,
  },
  markEatenTextDone: {
    color: COLORS.white,
  },
  snapPlateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
  },
  snapPlateText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.forest,
    marginLeft: 4,
  },
  swapDishBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.orangeLight,
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#F9CCA5',
  },
  swapDishText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.orangeHover,
    marginLeft: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    maxHeight: '85%',
    padding: 20,
    paddingBottom: 34,
  },
  modalHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.border,
    alignSelf: 'center',
    marginBottom: 16,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 14,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  modalHeaderTitle: {
    fontSize: 17,
    fontWeight: '900',
    color: COLORS.forest,
  },
  modalHeaderSub: {
    fontSize: 11,
    color: COLORS.muted,
    marginTop: 2,
  },
  modalCloseBtn: {
    padding: 4,
  },
  modalScroll: {
    marginBottom: 10,
  },
  modalSectionLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.muted,
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  swapCard: {
    backgroundColor: COLORS.cream,
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
  },
  swapCardActive: {
    backgroundColor: COLORS.mintSubtle,
    borderColor: COLORS.forest,
    borderWidth: 1.5,
  },
  swapCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  swapThumb: {
    width: 48,
    height: 48,
    borderRadius: 10,
  },
  swapDishTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.forest,
  },
  swapMacros: {
    fontSize: 11,
    color: COLORS.orangeHover,
    fontWeight: '700',
    marginTop: 2,
  },
  swapDesc: {
    fontSize: 11,
    color: COLORS.dark,
    lineHeight: 16,
    marginTop: 8,
  },
  swapTagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    padding: 6,
    borderRadius: 6,
    marginTop: 8,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
  },
  swapTagText: {
    fontSize: 10,
    color: COLORS.forestDark,
    marginLeft: 6,
    fontWeight: '600',
  },
  selectPill: {
    backgroundColor: COLORS.orange,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  selectPillText: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: '800',
  },
});
