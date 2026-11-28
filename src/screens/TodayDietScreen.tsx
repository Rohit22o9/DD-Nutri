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

export const TodayDietScreen = ({ navigation }: any) => {
  const [mealSlots, setMealSlots] = useState<MealSlot[]>(DEFAULT_MEAL_SLOTS);
  const [selectedSlotForSwap, setSelectedSlotForSwap] = useState<MealSlot | null>(null);
  const [swapModalVisible, setSwapModalVisible] = useState(false);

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
      {/* Prominent Daily Drop Brand Header */}
      <Header
        onNotificationPress={() => navigation.navigate('Feedback')}
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Simplified, Clean & Friendly Welcome Card */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryTopRow}>
            <View>
              <Text style={styles.greetingText}>Hello, Priya 🌿</Text>
              <Text style={styles.dateSubtitle}>Today, 28 Nov • Diabetic Care Protocol</Text>
            </View>
            <View style={styles.statusPill}>
              <Text style={styles.statusPillText}>{loggedMealsCount}/5 Logged</Text>
            </View>
          </View>

          {/* Simple Clean Progress Bar */}
          <View style={styles.progressRow}>
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${adherencePercent || 4}%` }]} />
            </View>
            <Text style={styles.calorieCounterText}>
              {consumedCalories} / {totalCalories} kcal
            </Text>
          </View>

          {/* 3 Simple Macro Badges */}
          <View style={styles.macroRow}>
            <View style={styles.macroChip}>
              <Text style={styles.macroChipLabel}>TARGET PROTEIN</Text>
              <Text style={[styles.macroChipVal, { color: COLORS.orangeHover }]}>{totalProtein}g</Text>
            </View>
            <View style={[styles.macroChip, styles.macroChipBorder]}>
              <Text style={styles.macroChipLabel}>CALORIE BUDGET</Text>
              <Text style={styles.macroChipVal}>{totalCalories} kcal</Text>
            </View>
            <View style={[styles.macroChip, styles.macroChipBorder]}>
              <Text style={styles.macroChipLabel}>KITCHEN PREP</Text>
              <Text style={[styles.macroChipVal, { color: COLORS.forestLight }]}>Daily Drop</Text>
            </View>
          </View>
        </View>

        {/* Section Title */}
        <View style={styles.sectionTitleRow}>
          <Text style={styles.sectionTitle}>TODAY'S PRESCRIBED MEALS</Text>
          <Text style={styles.sectionCountText}>{loggedMealsCount} of 5 completed</Text>
        </View>

        {/* Meal Cards */}
        {mealSlots.map((slot, index) => {
          const isConsumed = !!slot.consumed;

          return (
            <View
              key={slot.id}
              style={[
                styles.mealCard,
                isConsumed && styles.mealCardConsumed,
              ]}
            >
              {/* Slot Header */}
              <View style={styles.slotHeader}>
                <View style={styles.slotHeaderLeft}>
                  <Ionicons
                    name={(slot.slotIcon as any) || 'restaurant-outline'}
                    size={16}
                    color={COLORS.forest}
                  />
                  <Text style={styles.slotTitleText}>{slot.title.toUpperCase()}</Text>
                  <Text style={styles.slotTimeText}>• {slot.timeWindow}</Text>
                </View>

                {isConsumed ? (
                  <View style={styles.consumedBadge}>
                    <Ionicons name="checkmark-circle" size={13} color="#059669" />
                    <Text style={styles.consumedBadgeText}>Eaten</Text>
                  </View>
                ) : (
                  <Text style={styles.slotIndexText}>Slot {index + 1} of 5</Text>
                )}
              </View>

              {/* Meal Body */}
              <View style={styles.mealBodyRow}>
                {slot.selectedOption.imageUrl ? (
                  <Image
                    source={{ uri: slot.selectedOption.imageUrl }}
                    style={styles.foodImage}
                  />
                ) : (
                  <View style={[styles.foodImage, styles.placeholderImg]}>
                    <Ionicons name="restaurant" size={24} color={COLORS.muted} />
                  </View>
                )}

                <View style={styles.mealInfoCol}>
                  <Text style={styles.dishTitle} numberOfLines={2}>
                    {slot.selectedOption.name}
                  </Text>

                  <View style={styles.portionPillsRow}>
                    <View style={styles.portionBadge}>
                      <Ionicons name="scale-outline" size={11} color={COLORS.forest} />
                      <Text style={styles.portionBadgeText}>{slot.selectedOption.portion}</Text>
                    </View>
                    <View style={styles.calBadge}>
                      <Text style={styles.calBadgeText}>{slot.selectedOption.macros.calories} kcal</Text>
                    </View>
                    <View style={styles.proteinBadge}>
                      <Text style={styles.proteinBadgeText}>{slot.selectedOption.macros.protein}g Protein</Text>
                    </View>
                  </View>
                </View>
              </View>

              {/* Clinical Benefit Note */}
              <View style={styles.clinicalBenefitBar}>
                <Ionicons name="shield-checkmark" size={13} color={COLORS.forest} style={{ marginTop: 1 }} />
                <Text style={styles.clinicalBenefitText}>
                  {slot.selectedOption.clinicalNotes}
                </Text>
              </View>

              {/* Action Buttons */}
              <View style={styles.actionsRow}>
                <TouchableOpacity
                  style={[styles.actionBtn, isConsumed && styles.actionBtnDone]}
                  onPress={() => toggleConsumed(slot.id)}
                  activeOpacity={0.8}
                >
                  <Ionicons
                    name={isConsumed ? 'checkmark-circle' : 'checkmark-outline'}
                    size={16}
                    color={isConsumed ? COLORS.white : COLORS.forest}
                  />
                  <Text style={[styles.actionBtnText, isConsumed && styles.actionBtnTextDone]}>
                    {isConsumed ? 'Consumed' : 'Mark Eaten'}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.photoBtn}
                  onPress={() => navigation.navigate('LogPlate', { preselectedSlot: slot.id })}
                  activeOpacity={0.8}
                >
                  <Ionicons name="camera-outline" size={15} color={COLORS.forest} />
                  <Text style={styles.photoBtnText}>Photo</Text>
                </TouchableOpacity>

                {slot.alternatives.length > 0 && (
                  <TouchableOpacity
                    style={styles.swapBtn}
                    onPress={() => handleOpenSwapModal(slot)}
                    activeOpacity={0.8}
                  >
                    <Ionicons name="swap-horizontal" size={15} color={COLORS.orangeHover} />
                    <Text style={styles.swapBtnText}>Swap</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          );
        })}
      </ScrollView>

      {/* Clinical Swap Modal */}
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
                <Text style={styles.modalTitle}>Dietitian-Approved Alternatives</Text>
                <Text style={styles.modalSub}>
                  For {selectedSlotForSwap?.title} • Preserves Glycemic Balance
                </Text>
              </View>
              <TouchableOpacity onPress={() => setSwapModalVisible(false)} style={styles.modalClose}>
                <Ionicons name="close" size={22} color={COLORS.forest} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBodyScroll}>
              {selectedSlotForSwap && (
                <>
                  <Text style={styles.modalSectionHeading}>CURRENT MEAL</Text>
                  <View style={[styles.swapCard, styles.swapCardSelected]}>
                    <View style={styles.swapCardRow}>
                      {selectedSlotForSwap.selectedOption.imageUrl ? (
                        <Image
                          source={{ uri: selectedSlotForSwap.selectedOption.imageUrl }}
                          style={styles.swapFoodThumb}
                        />
                      ) : null}
                      <View style={{ flex: 1, marginLeft: 10 }}>
                        <Text style={styles.swapDishTitle}>{selectedSlotForSwap.selectedOption.name}</Text>
                        <Text style={styles.swapMacroText}>
                          {selectedSlotForSwap.selectedOption.macros.calories} kcal •{' '}
                          {selectedSlotForSwap.selectedOption.macros.protein}g Protein •{' '}
                          {selectedSlotForSwap.selectedOption.portion}
                        </Text>
                      </View>
                      <Ionicons name="checkmark-circle" size={22} color={COLORS.forest} />
                    </View>
                  </View>

                  <Text style={[styles.modalSectionHeading, { marginTop: 14 }]}>APPROVED ALTERNATIVES</Text>
                  {selectedSlotForSwap.alternatives.map((alt) => (
                    <TouchableOpacity
                      key={alt.id}
                      style={styles.swapCard}
                      onPress={() => handleSelectSwapOption(alt)}
                      activeOpacity={0.8}
                    >
                      <View style={styles.swapCardRow}>
                        {alt.imageUrl ? (
                          <Image source={{ uri: alt.imageUrl }} style={styles.swapFoodThumb} />
                        ) : null}
                        <View style={{ flex: 1, marginLeft: 10 }}>
                          <Text style={styles.swapDishTitle}>{alt.name}</Text>
                          <Text style={styles.swapMacroText}>
                            {alt.macros.calories} kcal • {alt.macros.protein}g Protein • {alt.portion}
                          </Text>
                        </View>
                        <View style={styles.choosePill}>
                          <Text style={styles.choosePillText}>Select</Text>
                        </View>
                      </View>
                      <Text style={styles.swapDescText}>{alt.description}</Text>
                      <View style={styles.benefitTag}>
                        <Ionicons name="shield-checkmark" size={12} color={COLORS.forestLight} />
                        <Text style={styles.benefitTagText}>{alt.clinicalNotes}</Text>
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
  summaryCard: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 5,
    elevation: 2,
  },
  summaryTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  greetingText: {
    fontSize: 18,
    fontWeight: '900',
    color: COLORS.forest,
  },
  dateSubtitle: {
    fontSize: 11,
    color: COLORS.muted,
    fontWeight: '600',
    marginTop: 2,
  },
  statusPill: {
    backgroundColor: COLORS.mint,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
  },
  statusPillText: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.forest,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  progressTrack: {
    flex: 1,
    height: 7,
    backgroundColor: COLORS.mintSubtle,
    borderRadius: 4,
    overflow: 'hidden',
    marginRight: 10,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.forest,
    borderRadius: 4,
  },
  calorieCounterText: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.forest,
  },
  macroRow: {
    flexDirection: 'row',
    backgroundColor: COLORS.mintSubtle,
    borderRadius: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
  },
  macroChip: {
    flex: 1,
    alignItems: 'center',
  },
  macroChipBorder: {
    borderLeftWidth: 1,
    borderLeftColor: COLORS.mintBorder,
  },
  macroChipLabel: {
    fontSize: 8,
    fontWeight: '800',
    color: COLORS.muted,
    letterSpacing: 0.5,
  },
  macroChipVal: {
    fontSize: 12,
    fontWeight: '900',
    color: COLORS.forest,
    marginTop: 1,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '900',
    color: COLORS.muted,
    letterSpacing: 0.8,
  },
  sectionCountText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.forestLight,
  },
  mealCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 5,
    elevation: 2,
  },
  mealCardConsumed: {
    borderColor: '#A7F3D0',
    backgroundColor: '#FAFDFB',
  },
  slotHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.mintSubtle,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.mintBorder,
  },
  slotHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  slotTitleText: {
    fontSize: 11,
    fontWeight: '900',
    color: COLORS.forest,
    marginLeft: 6,
    letterSpacing: 0.4,
  },
  slotTimeText: {
    fontSize: 10,
    color: COLORS.muted,
    fontWeight: '600',
    marginLeft: 4,
  },
  consumedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  consumedBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#059669',
    marginLeft: 3,
  },
  slotIndexText: {
    fontSize: 10,
    color: COLORS.muted,
    fontWeight: '600',
  },
  mealBodyRow: {
    flexDirection: 'row',
    padding: 12,
    alignItems: 'center',
  },
  foodImage: {
    width: 74,
    height: 74,
    borderRadius: 12,
    backgroundColor: COLORS.cream,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
  },
  placeholderImg: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  mealInfoCol: {
    flex: 1,
    marginLeft: 12,
  },
  dishTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.forest,
    lineHeight: 18,
    marginBottom: 6,
  },
  portionPillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 5,
  },
  portionBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.cream,
    paddingHorizontal: 6,
    paddingVertical: 2.5,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
  },
  portionBadgeText: {
    fontSize: 9,
    fontWeight: '700',
    color: COLORS.forest,
    marginLeft: 3,
  },
  calBadge: {
    backgroundColor: COLORS.orangeLight,
    paddingHorizontal: 6,
    paddingVertical: 2.5,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: '#F9CCA5',
  },
  calBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: COLORS.orangeHover,
  },
  proteinBadge: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 6,
    paddingVertical: 2.5,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  proteinBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#B45309',
  },
  clinicalBenefitBar: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: COLORS.mintSubtle,
    marginHorizontal: 12,
    marginBottom: 10,
    padding: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
  },
  clinicalBenefitText: {
    fontSize: 10,
    color: COLORS.forestDark,
    lineHeight: 14,
    marginLeft: 5,
    flex: 1,
    fontWeight: '500',
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingBottom: 12,
    gap: 8,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.cream,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
    flex: 1,
    justifyContent: 'center',
  },
  actionBtnDone: {
    backgroundColor: COLORS.forest,
    borderColor: COLORS.forest,
  },
  actionBtnText: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.forest,
    marginLeft: 5,
  },
  actionBtnTextDone: {
    color: COLORS.white,
  },
  photoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
  },
  photoBtnText: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.forest,
    marginLeft: 4,
  },
  swapBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.orangeLight,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#F9CCA5',
  },
  swapBtnText: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.orangeHover,
    marginLeft: 3,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '85%',
    padding: 18,
    paddingBottom: 32,
  },
  modalDragHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.border,
    alignSelf: 'center',
    marginBottom: 12,
  },
  modalHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: COLORS.forest,
  },
  modalSub: {
    fontSize: 11,
    color: COLORS.muted,
    marginTop: 2,
  },
  modalClose: {
    padding: 4,
  },
  modalBodyScroll: {
    marginBottom: 8,
  },
  modalSectionHeading: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.muted,
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  swapCard: {
    backgroundColor: COLORS.cream,
    borderRadius: 12,
    padding: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
  },
  swapCardSelected: {
    backgroundColor: COLORS.mintSubtle,
    borderColor: COLORS.forest,
    borderWidth: 1.5,
  },
  swapCardRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  swapFoodThumb: {
    width: 44,
    height: 44,
    borderRadius: 8,
  },
  swapDishTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.forest,
  },
  swapMacroText: {
    fontSize: 10,
    color: COLORS.orangeHover,
    fontWeight: '700',
    marginTop: 2,
  },
  swapDescText: {
    fontSize: 10,
    color: COLORS.dark,
    lineHeight: 15,
    marginTop: 6,
  },
  benefitTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    padding: 5,
    borderRadius: 6,
    marginTop: 6,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
  },
  benefitTagText: {
    fontSize: 9,
    color: COLORS.forestDark,
    marginLeft: 5,
    fontWeight: '600',
  },
  choosePill: {
    backgroundColor: COLORS.orange,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  choosePillText: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: '800',
  },
});
