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

  // Mark meal as consumed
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
  const loggedMealsCount = mealSlots.filter((s) => !!s.consumed).length;

  return (
    <View style={styles.container}>
      <Header
        patientName="Priya Sharma"
        onNotificationPress={() => navigation.navigate('Feedback')}
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Daily Summary Progress Banner */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryTop}>
            <View>
              <Text style={styles.summaryTitle}>Today's Clinical Diet</Text>
              <Text style={styles.summarySubtitle}>
                Target: 1,450 kcal • Diabetic-Friendly Protocol
              </Text>
            </View>
            <View style={styles.complianceBadge}>
              <Ionicons name="checkmark-done" size={14} color={COLORS.forest} />
              <Text style={styles.complianceText}>{loggedMealsCount}/5 Meals</Text>
            </View>
          </View>

          <View style={styles.macroPillRow}>
            <View style={styles.macroPill}>
              <Text style={styles.macroLabel}>PLANNED CALORIES</Text>
              <Text style={styles.macroValue}>{totalCalories} kcal</Text>
            </View>
            <View style={[styles.macroPill, { borderLeftWidth: 1, borderLeftColor: COLORS.mintBorder }]}>
              <Text style={styles.macroLabel}>TARGET PROTEIN</Text>
              <Text style={[styles.macroValue, { color: COLORS.orange }]}>{totalProtein}g</Text>
            </View>
            <View style={[styles.macroPill, { borderLeftWidth: 1, borderLeftColor: COLORS.mintBorder }]}>
              <Text style={styles.macroLabel}>KITCHEN SYNC</Text>
              <Text style={[styles.macroValue, { color: COLORS.forestLight }]}>Standard (20g)</Text>
            </View>
          </View>
        </View>

        {/* Clinical Meals Timeline (5 Slots) */}
        <Text style={styles.sectionHeader}>SCHEDULED CLINICAL TIMELINE</Text>

        {mealSlots.map((slot) => {
          const isConsumed = !!slot.consumed;
          return (
            <View
              key={slot.id}
              style={[
                styles.slotCard,
                isConsumed && styles.slotCardConsumed,
              ]}
            >
              {/* Slot Header */}
              <View style={styles.slotHeader}>
                <View style={styles.timeTag}>
                  <Ionicons name="time-outline" size={13} color={COLORS.forest} />
                  <Text style={styles.timeText}>{slot.timeWindow}</Text>
                </View>
                <Text style={styles.slotTitle}>{slot.title.toUpperCase()}</Text>
              </View>

              {/* Meal Details */}
              <View style={styles.mealBody}>
                <Text style={styles.mealName}>{slot.selectedOption.name}</Text>
                <Text style={styles.mealDesc}>{slot.selectedOption.description}</Text>

                {/* Portion & Macros */}
                <View style={styles.portionRow}>
                  <View style={styles.portionBadge}>
                    <Ionicons name="scale-outline" size={13} color={COLORS.forest} />
                    <Text style={styles.portionText}>
                      Portion: {slot.selectedOption.portion} ({slot.selectedOption.grams}g)
                    </Text>
                  </View>
                  <View style={styles.calorieBadge}>
                    <Text style={styles.calorieText}>
                      {slot.selectedOption.macros.calories} kcal • {slot.selectedOption.macros.protein}g Protein
                    </Text>
                  </View>
                </View>

                {/* Clinical Benefit Note */}
                <View style={styles.clinicalNoteBox}>
                  <Ionicons name="medical" size={12} color={COLORS.forest} style={{ marginTop: 2 }} />
                  <Text style={styles.clinicalNoteText}>
                    {slot.selectedOption.clinicalNotes}
                  </Text>
                </View>

                {/* Actions: Mark Consumed, Upload Plate Photo, Swap Meal */}
                <View style={styles.actionRow}>
                  <TouchableOpacity
                    style={[styles.checkBtn, isConsumed && styles.checkBtnDone]}
                    onPress={() => toggleConsumed(slot.id)}
                    activeOpacity={0.8}
                  >
                    <Ionicons
                      name={isConsumed ? 'checkmark-circle' : 'radio-button-off'}
                      size={18}
                      color={isConsumed ? COLORS.white : COLORS.forest}
                    />
                    <Text style={[styles.checkBtnText, isConsumed && styles.checkBtnTextDone]}>
                      {isConsumed ? 'Consumed' : 'Mark Eaten'}
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.photoLogBtn}
                    onPress={() => navigation.navigate('LogPlate', { preselectedSlot: slot.id })}
                    activeOpacity={0.8}
                  >
                    <Ionicons name="camera-outline" size={16} color={COLORS.forest} />
                    <Text style={styles.photoLogText}>Snap Plate</Text>
                  </TouchableOpacity>

                  {slot.alternatives.length > 0 && (
                    <TouchableOpacity
                      style={styles.swapBtn}
                      onPress={() => handleOpenSwapModal(slot)}
                      activeOpacity={0.8}
                    >
                      <Ionicons name="swap-horizontal" size={16} color={COLORS.orange} />
                      <Text style={styles.swapBtnText}>Swap</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            </View>
          );
        })}
      </ScrollView>

      {/* Clinical Swap Options Modal */}
      <Modal
        visible={swapModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setSwapModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>Dietitian-Approved Swaps</Text>
                <Text style={styles.modalSubtitle}>
                  For: {selectedSlotForSwap?.title} • Maintains Caloric & Macro Balance
                </Text>
              </View>
              <TouchableOpacity onPress={() => setSwapModalVisible(false)} style={styles.closeModalBtn}>
                <Ionicons name="close" size={22} color={COLORS.forest} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              {selectedSlotForSwap && (
                <>
                  {/* Currently Selected */}
                  <TouchableOpacity
                    style={[styles.swapOptionCard, styles.selectedSwapCard]}
                    onPress={() => handleSelectSwapOption(selectedSlotForSwap.selectedOption)}
                  >
                    <View style={styles.swapOptionHeader}>
                      <Text style={styles.swapOptionName}>
                        {selectedSlotForSwap.selectedOption.name} (Current)
                      </Text>
                      <Ionicons name="checkmark-circle" size={20} color={COLORS.forest} />
                    </View>
                    <Text style={styles.swapOptionDesc}>
                      {selectedSlotForSwap.selectedOption.description}
                    </Text>
                    <Text style={styles.swapOptionMacro}>
                      {selectedSlotForSwap.selectedOption.macros.calories} kcal •{' '}
                      {selectedSlotForSwap.selectedOption.macros.protein}g Protein •{' '}
                      {selectedSlotForSwap.selectedOption.portion}
                    </Text>
                  </TouchableOpacity>

                  {/* Alternatives */}
                  {selectedSlotForSwap.alternatives.map((alt) => (
                    <TouchableOpacity
                      key={alt.id}
                      style={styles.swapOptionCard}
                      onPress={() => handleSelectSwapOption(alt)}
                      activeOpacity={0.7}
                    >
                      <View style={styles.swapOptionHeader}>
                        <Text style={styles.swapOptionName}>{alt.name}</Text>
                        <Ionicons name="add-circle-outline" size={20} color={COLORS.orange} />
                      </View>
                      <Text style={styles.swapOptionDesc}>{alt.description}</Text>
                      <Text style={styles.swapOptionMacro}>
                        {alt.macros.calories} kcal • {alt.macros.protein}g Protein • {alt.portion}
                      </Text>
                      <View style={styles.approvedTag}>
                        <Ionicons name="shield-checkmark" size={12} color={COLORS.forestLight} />
                        <Text style={styles.approvedText}>{alt.clinicalNotes}</Text>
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
    paddingBottom: 30,
  },
  summaryCard: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 3,
  },
  summaryTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 14,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.forest,
  },
  summarySubtitle: {
    fontSize: 11,
    color: COLORS.muted,
    marginTop: 2,
    fontWeight: '500',
  },
  complianceBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.mint,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
  },
  complianceText: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.forest,
    marginLeft: 4,
  },
  macroPillRow: {
    flexDirection: 'row',
    backgroundColor: COLORS.mintSubtle,
    borderRadius: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
  },
  macroPill: {
    flex: 1,
    alignItems: 'center',
  },
  macroLabel: {
    fontSize: 9,
    fontWeight: '800',
    color: COLORS.muted,
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  macroValue: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.forest,
  },
  sectionHeader: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.muted,
    letterSpacing: 1,
    marginBottom: 12,
  },
  slotCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 5,
    elevation: 2,
  },
  slotCardConsumed: {
    borderColor: '#A7F3D0',
    backgroundColor: '#FAFDFB',
  },
  slotHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.mintSubtle,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.mintBorder,
  },
  timeTag: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timeText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.forest,
    marginLeft: 5,
  },
  slotTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.forestLight,
    letterSpacing: 0.5,
  },
  mealBody: {
    padding: 14,
  },
  mealName: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.forest,
    marginBottom: 4,
  },
  mealDesc: {
    fontSize: 12,
    color: COLORS.dark,
    lineHeight: 18,
    marginBottom: 10,
  },
  portionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 10,
  },
  portionBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.cream,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  portionText: {
    fontSize: 11,
    color: COLORS.forest,
    fontWeight: '700',
    marginLeft: 4,
  },
  calorieBadge: {
    backgroundColor: COLORS.orangeLight,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#F9CCA5',
  },
  calorieText: {
    fontSize: 11,
    color: COLORS.orangeHover,
    fontWeight: '800',
  },
  clinicalNoteBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: COLORS.mint,
    padding: 8,
    borderRadius: 8,
    marginBottom: 12,
  },
  clinicalNoteText: {
    fontSize: 11,
    color: COLORS.forestDark,
    lineHeight: 15,
    marginLeft: 6,
    flex: 1,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  checkBtn: {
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
  checkBtnDone: {
    backgroundColor: COLORS.forest,
    borderColor: COLORS.forest,
  },
  checkBtnText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.forest,
    marginLeft: 6,
  },
  checkBtnTextDone: {
    color: COLORS.white,
  },
  photoLogBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
  },
  photoLogText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.forest,
    marginLeft: 6,
  },
  swapBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.orangeLight,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#F9CCA5',
  },
  swapBtnText: {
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
  modalContent: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '80%',
    padding: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.forest,
  },
  modalSubtitle: {
    fontSize: 11,
    color: COLORS.muted,
    marginTop: 2,
  },
  closeModalBtn: {
    padding: 4,
  },
  modalBody: {
    marginBottom: 20,
  },
  swapOptionCard: {
    backgroundColor: COLORS.cream,
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
  },
  selectedSwapCard: {
    borderColor: COLORS.forest,
    backgroundColor: COLORS.mintSubtle,
  },
  swapOptionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  swapOptionName: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.forest,
    flex: 1,
  },
  swapOptionDesc: {
    fontSize: 12,
    color: COLORS.dark,
    lineHeight: 16,
    marginBottom: 8,
  },
  swapOptionMacro: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.orangeHover,
    marginBottom: 6,
  },
  approvedTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    padding: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
  },
  approvedText: {
    fontSize: 10,
    color: COLORS.forestDark,
    marginLeft: 6,
    fontWeight: '600',
  },
});
