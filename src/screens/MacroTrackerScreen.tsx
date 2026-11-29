import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../theme/colors';
import { Header } from '../components/Header';
import { storage } from '../services/storage';

export const MacroTrackerScreen = ({ navigation }: any) => {
  // Protein Target Setting: 20g (Standard) vs 25g (Athletic)
  const [proteinPerMeal, setProteinPerMeal] = useState<number>(20);
  // Portion scaling factor: 0.8x, 1.0x, 1.2x, 1.5x
  const [portionScale, setPortionScale] = useState<number>(1.0);
  // Water tracker: 8 glasses daily goal
  const [waterGlasses, setWaterGlasses] = useState<number>(5);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    const target = await storage.getProteinTarget();
    setProteinPerMeal(target);
    const water = await storage.getWaterIntake();
    setWaterGlasses(water.glasses);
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

  // Dynamic Macro Computations based on protein per meal and portion scale
  const baseCalories = proteinPerMeal === 20 ? 1450 : 1620;
  const currentCalories = Math.round(baseCalories * portionScale);
  const targetProteinGrams = proteinPerMeal === 20 ? 75 : 95;
  const currentProteinGrams = Math.round(targetProteinGrams * portionScale);
  const currentCarbsGrams = Math.round(160 * portionScale);
  const currentFatsGrams = Math.round(40 * portionScale);
  const currentFiberGrams = Math.round(32 * portionScale);

  // Daily logged macros (based on 2 logged meals)
  const loggedCalories = 750;
  const loggedProtein = 42;
  const loggedCarbs = 80;
  const loggedFats = 21;

  const caloriePct = Math.min(100, Math.round((loggedCalories / currentCalories) * 100));
  const proteinPct = Math.min(100, Math.round((loggedProtein / currentProteinGrams) * 100));
  const carbsPct = Math.min(100, Math.round((loggedCarbs / currentCarbsGrams) * 100));
  const fatsPct = Math.min(100, Math.round((loggedFats / currentFatsGrams) * 100));

  return (
    <View style={styles.container}>
      <Header
        title="Macro & Protein Engine"
        subtitle="Dynamic Clinical Recalculator"
        onNotificationPress={() => navigation.navigate('Feedback')}
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Clean Hero Calorie Balance Card (No borders) */}
        <View style={styles.heroCard}>
          <View style={styles.heroTop}>
            <View>
              <Text style={styles.sectionOverline}>DAILY BUDGET</Text>
              <Text style={styles.heroNumber}>
                {loggedCalories} <Text style={styles.heroTotal}>/ {currentCalories} kcal</Text>
              </Text>
              <Text style={styles.heroRemaining}>
                {currentCalories - loggedCalories} kcal remaining today
              </Text>
            </View>

            <View style={styles.pctBadge}>
              <Text style={styles.pctBadgeText}>{caloriePct}%</Text>
              <Text style={styles.pctBadgeSub}>Logged</Text>
            </View>
          </View>

          {/* Smooth Calorie Bar */}
          <View style={styles.calTrackBg}>
            <View style={[styles.calTrackFill, { width: `${caloriePct}%` }]} />
          </View>
        </View>

        {/* Protein Target Segmented Control (Replaces 2 huge boxed cards) */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Protein per Meal Target</Text>
            <Text style={styles.cardSubtitle}>
              Calibrated to preserve muscle & optimize glucose stability
            </Text>
          </View>

          {/* iOS Style Smooth Segmented Tab */}
          <View style={styles.segmentedControl}>
            <TouchableOpacity
              style={[
                styles.segmentItem,
                proteinPerMeal === 20 && styles.segmentItemActive,
              ]}
              onPress={() => handleToggleProteinTarget(20)}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.segmentText,
                  proteinPerMeal === 20 && styles.segmentTextActive,
                ]}
              >
                20g Standard
              </Text>
              <Text
                style={[
                  styles.segmentSubText,
                  proteinPerMeal === 20 && styles.segmentSubTextActive,
                ]}
              >
                75g Daily Target
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.segmentItem,
                proteinPerMeal === 25 && styles.segmentItemActive,
              ]}
              onPress={() => handleToggleProteinTarget(25)}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.segmentText,
                  proteinPerMeal === 25 && styles.segmentTextActive,
                ]}
              >
                25g Athletic
              </Text>
              <Text
                style={[
                  styles.segmentSubText,
                  proteinPerMeal === 25 && styles.segmentSubTextActive,
                ]}
              >
                95g Daily Target
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Portion Scaling Control */}
        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <View>
              <Text style={styles.cardTitle}>Portion Scaling</Text>
              <Text style={styles.cardSubtitle}>
                Scale meal sizes dynamically based on daily appetite
              </Text>
            </View>
            <View style={styles.scaleMultiplierPill}>
              <Text style={styles.scaleMultiplierText}>{portionScale.toFixed(2)}x</Text>
            </View>
          </View>

          {/* Minimalist Horizontal Pill Strip */}
          <View style={styles.portionPillsRow}>
            {[
              { scale: 0.8, label: '0.8x Light' },
              { scale: 1.0, label: '1.0x Normal' },
              { scale: 1.2, label: '1.2x Generous' },
              { scale: 1.5, label: '1.5x Athletic' },
            ].map((item) => {
              const active = portionScale === item.scale;
              return (
                <TouchableOpacity
                  key={item.scale}
                  style={[styles.portionPill, active && styles.portionPillActive]}
                  onPress={() => setPortionScale(item.scale)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.portionPillText, active && styles.portionPillTextActive]}>
                    {item.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Live Macronutrient Allocation */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Live Macro Breakdown</Text>

          {/* Protein Bar */}
          <View style={styles.macroItemRow}>
            <View style={styles.macroItemHeader}>
              <Text style={styles.macroName}>Protein</Text>
              <Text style={[styles.macroAmount, { color: COLORS.orange }]}>
                {loggedProtein}g / {currentProteinGrams}g ({proteinPct}%)
              </Text>
            </View>
            <View style={styles.macroBarBg}>
              <View style={[styles.macroBarFill, { width: `${proteinPct}%`, backgroundColor: COLORS.orange }]} />
            </View>
          </View>

          {/* Carbs Bar */}
          <View style={styles.macroItemRow}>
            <View style={styles.macroItemHeader}>
              <Text style={styles.macroName}>Carbohydrates (Low GI)</Text>
              <Text style={styles.macroAmount}>
                {loggedCarbs}g / {currentCarbsGrams}g ({carbsPct}%)
              </Text>
            </View>
            <View style={styles.macroBarBg}>
              <View style={[styles.macroBarFill, { width: `${carbsPct}%`, backgroundColor: '#F59E0B' }]} />
            </View>
          </View>

          {/* Healthy Fats Bar */}
          <View style={styles.macroItemRow}>
            <View style={styles.macroItemHeader}>
              <Text style={styles.macroName}>Healthy Fats (MUFA / Seeds)</Text>
              <Text style={styles.macroAmount}>
                {loggedFats}g / {currentFatsGrams}g ({fatsPct}%)
              </Text>
            </View>
            <View style={styles.macroBarBg}>
              <View style={[styles.macroBarFill, { width: `${fatsPct}%`, backgroundColor: COLORS.forestLight }]} />
            </View>
          </View>

          {/* Dietary Fiber note - soft callout */}
          <View style={styles.fiberCallout}>
            <Ionicons name="leaf" size={14} color="#059669" />
            <Text style={styles.fiberText}>
              Prebiotic Fiber Target: <Text style={{ fontWeight: '700' }}>{currentFiberGrams}g</Text> from methi, jowar & greens.
            </Text>
          </View>
        </View>

        {/* Hydration Tracker - Clean & Intuitive */}
        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <View>
              <Text style={styles.cardTitle}>Daily Hydration</Text>
              <Text style={styles.cardSubtitle}>
                Goal: 8 glasses (2,000 ml)
              </Text>
            </View>
            <View style={styles.waterVolumePill}>
              <Ionicons name="water" size={14} color={COLORS.blue} />
              <Text style={styles.waterVolumeText}>{waterGlasses * 250} ml</Text>
            </View>
          </View>

          {/* 8 Clean Water Droplet Icons - Not rigid bordered boxes! */}
          <View style={styles.dropletsRow}>
            {Array.from({ length: 8 }).map((_, idx) => {
              const isFilled = idx < waterGlasses;
              return (
                <TouchableOpacity
                  key={idx}
                  style={styles.dropletTouch}
                  onPress={() => handleUpdateWater(idx + 1 === waterGlasses ? -1 : 1)}
                  activeOpacity={0.7}
                >
                  <Ionicons
                    name={isFilled ? 'water' : 'water-outline'}
                    size={28}
                    color={isFilled ? COLORS.blue : '#D1D5DB'}
                  />
                  <Text style={[styles.dropletLabel, isFilled && styles.dropletLabelFilled]}>
                    #{idx + 1}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Quick Add Pills */}
          <View style={styles.waterActionsRow}>
            <TouchableOpacity
              style={styles.waterAddBtn}
              onPress={() => handleUpdateWater(1)}
              activeOpacity={0.8}
            >
              <Ionicons name="add" size={16} color={COLORS.blue} />
              <Text style={styles.waterAddBtnText}>+1 Glass (250ml)</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.waterAddBtn, { backgroundColor: '#E0EEFF' }]}
              onPress={() => handleUpdateWater(2)}
              activeOpacity={0.8}
            >
              <Ionicons name="flash" size={14} color={COLORS.blue} />
              <Text style={styles.waterAddBtnText}>+2 Glasses</Text>
            </TouchableOpacity>

            {waterGlasses > 0 && (
              <TouchableOpacity
                style={styles.waterMinusBtn}
                onPress={() => handleUpdateWater(-1)}
                activeOpacity={0.7}
              >
                <Text style={styles.waterMinusBtnText}>Undo</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </ScrollView>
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

  // Hero Card
  heroCard: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 18,
    marginBottom: 16,
    shadowColor: '#1A3020',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  heroTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  sectionOverline: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.muted,
    letterSpacing: 0.8,
    marginBottom: 2,
  },
  heroNumber: {
    fontSize: 24,
    fontWeight: '900',
    color: COLORS.forest,
  },
  heroTotal: {
    fontSize: 13,
    color: COLORS.muted,
    fontWeight: '600',
  },
  heroRemaining: {
    fontSize: 11,
    color: COLORS.orangeHover,
    fontWeight: '700',
    marginTop: 2,
  },
  pctBadge: {
    backgroundColor: '#EBF5EE',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 14,
    alignItems: 'center',
  },
  pctBadgeText: {
    fontSize: 16,
    fontWeight: '900',
    color: COLORS.forest,
  },
  pctBadgeSub: {
    fontSize: 9,
    color: COLORS.muted,
    fontWeight: '700',
  },
  calTrackBg: {
    height: 8,
    backgroundColor: '#EEF4EF',
    borderRadius: 4,
    overflow: 'hidden',
  },
  calTrackFill: {
    height: '100%',
    backgroundColor: COLORS.forest,
    borderRadius: 4,
  },

  // Standard Card - Clean, Soft Shadow, No Hard Borders
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 16,
    marginBottom: 14,
    shadowColor: '#1A3020',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  cardHeader: {
    marginBottom: 12,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.forest,
  },
  cardSubtitle: {
    fontSize: 11,
    color: COLORS.muted,
    marginTop: 2,
  },

  // Segmented Control
  segmentedControl: {
    flexDirection: 'row',
    backgroundColor: '#F0F4F0',
    borderRadius: 12,
    padding: 3,
  },
  segmentItem: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 10,
  },
  segmentItemActive: {
    backgroundColor: COLORS.white,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  segmentText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.muted,
  },
  segmentTextActive: {
    color: COLORS.forest,
    fontWeight: '800',
  },
  segmentSubText: {
    fontSize: 10,
    color: COLORS.subtle,
    marginTop: 2,
  },
  segmentSubTextActive: {
    color: COLORS.orangeHover,
    fontWeight: '600',
  },

  // Portion Scaling Pill Selector
  scaleMultiplierPill: {
    backgroundColor: '#FFF4EB',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  scaleMultiplierText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.orangeHover,
  },
  portionPillsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  portionPill: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 10,
    backgroundColor: '#F0F4F0',
    alignItems: 'center',
  },
  portionPillActive: {
    backgroundColor: COLORS.forest,
  },
  portionPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.muted,
  },
  portionPillTextActive: {
    color: COLORS.white,
  },

  // Live Macros
  macroItemRow: {
    marginTop: 12,
  },
  macroItemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  macroName: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.forest,
  },
  macroAmount: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.muted,
  },
  macroBarBg: {
    height: 7,
    backgroundColor: '#EEF4EF',
    borderRadius: 4,
    overflow: 'hidden',
  },
  macroBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  fiberCallout: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0FDF4',
    padding: 10,
    borderRadius: 10,
    marginTop: 14,
  },
  fiberText: {
    fontSize: 11,
    color: '#065F46',
    marginLeft: 6,
    flex: 1,
  },

  // Hydration
  waterVolumePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  waterVolumeText: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.blue,
    marginLeft: 4,
  },
  dropletsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
  },
  dropletTouch: {
    alignItems: 'center',
  },
  dropletLabel: {
    fontSize: 9,
    fontWeight: '600',
    color: COLORS.subtle,
    marginTop: 3,
  },
  dropletLabelFilled: {
    color: COLORS.blue,
    fontWeight: '700',
  },
  waterActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 10,
  },
  waterAddBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
  },
  waterAddBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.blue,
    marginLeft: 4,
  },
  waterMinusBtn: {
    paddingVertical: 8,
    paddingHorizontal: 10,
    marginLeft: 'auto',
  },
  waterMinusBtnText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.subtle,
  },
});
