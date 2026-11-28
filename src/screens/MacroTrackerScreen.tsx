import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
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
        {/* Hero Calorie Balance Card */}
        <View style={styles.calorieBalanceCard}>
          <View style={styles.balanceTop}>
            <View>
              <Text style={styles.balanceTag}>DAILY CALORIE TARGET</Text>
              <Text style={styles.balanceBigNumber}>
                {loggedCalories} <Text style={styles.balanceTotal}>/ {currentCalories} kcal</Text>
              </Text>
              <Text style={styles.balanceRemaining}>
                {currentCalories - loggedCalories} kcal remaining for dinner & snacks
              </Text>
            </View>

            <View style={styles.donutGauge}>
              <Text style={styles.donutGaugeText}>{caloriePct}%</Text>
              <Text style={styles.donutGaugeSub}>Used</Text>
            </View>
          </View>

          {/* Calorie Progress Bar */}
          <View style={styles.calTrackBg}>
            <View style={[styles.calTrackFill, { width: `${caloriePct}%` }]} />
          </View>
        </View>

        {/* Dynamic Protein Target Tuner (20g vs 25g) */}
        <View style={styles.sectionCard}>
          <View style={styles.cardHeaderRow}>
            <View>
              <Text style={styles.cardTitle}>TARGET PROTEIN / MEAL</Text>
              <Text style={styles.cardSubtitle}>
                Calibrated to trigger muscle protein synthesis & stabilize glucose.
              </Text>
            </View>
            <View style={styles.presetBadge}>
              <Text style={styles.presetBadgeText}>{proteinPerMeal}g Mode</Text>
            </View>
          </View>

          <View style={styles.tunerOptionRow}>
            <TouchableOpacity
              style={[styles.tunerCard, proteinPerMeal === 20 && styles.tunerCardActive]}
              onPress={() => handleToggleProteinTarget(20)}
              activeOpacity={0.8}
            >
              <View style={styles.tunerCardHeader}>
                <Text style={[styles.tunerTitle, proteinPerMeal === 20 && styles.tunerTitleActive]}>
                  20g Standard
                </Text>
                {proteinPerMeal === 20 && (
                  <Ionicons name="checkmark-circle" size={18} color={COLORS.white} />
                )}
              </View>
              <Text style={[styles.tunerDesc, proteinPerMeal === 20 && styles.tunerDescActive]}>
                Clinical baseline for diabetes & moderate sedentary days. Daily: 75g.
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.tunerCard, proteinPerMeal === 25 && styles.tunerCardActive]}
              onPress={() => handleToggleProteinTarget(25)}
              activeOpacity={0.8}
            >
              <View style={styles.tunerCardHeader}>
                <Text style={[styles.tunerTitle, proteinPerMeal === 25 && styles.tunerTitleActive]}>
                  25g Athletic
                </Text>
                {proteinPerMeal === 25 && (
                  <Ionicons name="checkmark-circle" size={18} color={COLORS.white} />
                )}
              </View>
              <Text style={[styles.tunerDesc, proteinPerMeal === 25 && styles.tunerDescActive]}>
                Elevated leucine spike for brisk walking or resistance days. Daily: 95g.
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Portion Scaling Multiplier */}
        <View style={styles.sectionCard}>
          <View style={styles.cardHeaderRow}>
            <View>
              <Text style={styles.cardTitle}>PORTION SCALING SLIDER</Text>
              <Text style={styles.cardSubtitle}>
                Scale all prescribed meals dynamically to adjust satiety and calories:
              </Text>
            </View>
            <Text style={styles.multiplierBadge}>{portionScale.toFixed(2)}x</Text>
          </View>

          <View style={styles.scaleButtonsRow}>
            {[
              { scale: 0.8, label: '0.8x Lighter', sub: '-20% Cal' },
              { scale: 1.0, label: '1.0x Prescribed', sub: 'Standard' },
              { scale: 1.2, label: '1.2x Generous', sub: '+20% Cal' },
              { scale: 1.5, label: '1.5x Athletic', sub: 'High Fuel' },
            ].map((item) => {
              const active = portionScale === item.scale;
              return (
                <TouchableOpacity
                  key={item.scale}
                  style={[styles.scalePill, active && styles.scalePillActive]}
                  onPress={() => setPortionScale(item.scale)}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.scalePillTitle, active && styles.scalePillTitleActive]}>
                    {item.label}
                  </Text>
                  <Text style={[styles.scalePillSub, active && styles.scalePillSubActive]}>
                    {item.sub}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Live Macro Breakdown Gauges */}
        <View style={styles.sectionCard}>
          <Text style={styles.cardTitle}>LIVE MACRONUTRIENT ALLOCATION</Text>

          {/* Protein Bar */}
          <View style={styles.macroTrackItem}>
            <View style={styles.macroTrackTop}>
              <View style={styles.macroLabelWithIcon}>
                <Ionicons name="fitness" size={16} color={COLORS.orange} />
                <Text style={styles.macroNameText}>Protein</Text>
              </View>
              <Text style={[styles.macroProgressNumbers, { color: COLORS.orangeHover }]}>
                {loggedProtein}g / {currentProteinGrams}g ({proteinPct}%)
              </Text>
            </View>
            <View style={styles.macroBarBg}>
              <View style={[styles.macroBarFill, { width: `${proteinPct}%`, backgroundColor: COLORS.orange }]} />
            </View>
          </View>

          {/* Carbs Bar */}
          <View style={styles.macroTrackItem}>
            <View style={styles.macroTrackTop}>
              <View style={styles.macroLabelWithIcon}>
                <Ionicons name="nutrition" size={16} color="#D97706" />
                <Text style={styles.macroNameText}>Carbohydrates (Low GI)</Text>
              </View>
              <Text style={styles.macroProgressNumbers}>
                {loggedCarbs}g / {currentCarbsGrams}g ({carbsPct}%)
              </Text>
            </View>
            <View style={styles.macroBarBg}>
              <View style={[styles.macroBarFill, { width: `${carbsPct}%`, backgroundColor: '#F59E0B' }]} />
            </View>
          </View>

          {/* Healthy Fats Bar */}
          <View style={styles.macroTrackItem}>
            <View style={styles.macroTrackTop}>
              <View style={styles.macroLabelWithIcon}>
                <Ionicons name="leaf" size={16} color={COLORS.forest} />
                <Text style={styles.macroNameText}>Healthy Fats (MUFA)</Text>
              </View>
              <Text style={styles.macroProgressNumbers}>
                {loggedFats}g / {currentFatsGrams}g ({fatsPct}%)
              </Text>
            </View>
            <View style={styles.macroBarBg}>
              <View style={[styles.macroBarFill, { width: `${fatsPct}%`, backgroundColor: COLORS.forestLight }]} />
            </View>
          </View>

          {/* Dietary Fiber */}
          <View style={styles.fiberBox}>
            <Ionicons name="shield-checkmark" size={16} color="#059669" />
            <View style={{ marginLeft: 8, flex: 1 }}>
              <Text style={styles.fiberTitle}>Prebiotic Dietary Fiber: {currentFiberGrams}g Target</Text>
              <Text style={styles.fiberSub}>
                15g soluble fiber from methi seeds, jowar bran, and lentils acts as an active glucose absorption buffer.
              </Text>
            </View>
          </View>
        </View>

        {/* Interactive Hydration Tracker */}
        <View style={styles.sectionCard}>
          <View style={styles.cardHeaderRow}>
            <View>
              <Text style={styles.cardTitle}>HYDRATION TRACKER</Text>
              <Text style={styles.cardSubtitle}>
                Goal: 8 glasses (2,000 ml) • Keeps metabolic rate and kidneys primed
              </Text>
            </View>
            <View style={styles.waterBadge}>
              <Ionicons name="water" size={16} color={COLORS.blue} />
              <Text style={styles.waterBadgeText}>{waterGlasses * 250} / 2000 ml</Text>
            </View>
          </View>

          {/* 8 Clickable Glass Icons */}
          <View style={styles.glassContainer}>
            {Array.from({ length: 8 }).map((_, idx) => {
              const isFilled = idx < waterGlasses;
              return (
                <TouchableOpacity
                  key={idx}
                  style={[styles.glassTouch, isFilled && styles.glassTouchFilled]}
                  onPress={() => handleUpdateWater(idx + 1 === waterGlasses ? -1 : 1)}
                  activeOpacity={0.7}
                >
                  <Ionicons
                    name={isFilled ? 'water' : 'water-outline'}
                    size={22}
                    color={isFilled ? COLORS.blue : COLORS.subtle}
                  />
                  <Text style={[styles.glassNumber, isFilled && styles.glassNumberFilled]}>
                    #{idx + 1}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.waterQuickBar}>
            <TouchableOpacity
              style={styles.waterQuickBtn}
              onPress={() => handleUpdateWater(1)}
              activeOpacity={0.8}
            >
              <Ionicons name="add" size={18} color={COLORS.blue} />
              <Text style={styles.waterQuickText}>+1 Glass (250ml)</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.waterQuickBtn, { backgroundColor: '#DBEAFE' }]}
              onPress={() => handleUpdateWater(2)}
              activeOpacity={0.8}
            >
              <Ionicons name="flash" size={16} color={COLORS.blue} />
              <Text style={styles.waterQuickText}>+2 Glasses (500ml)</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.waterRemoveBtn}
              onPress={() => handleUpdateWater(-1)}
              disabled={waterGlasses === 0}
            >
              <Text style={styles.waterRemoveText}>- Remove</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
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
  calorieBalanceCard: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  balanceTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  balanceTag: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.muted,
    letterSpacing: 0.8,
    marginBottom: 2,
  },
  balanceBigNumber: {
    fontSize: 26,
    fontWeight: '900',
    color: COLORS.forest,
  },
  balanceTotal: {
    fontSize: 14,
    color: COLORS.muted,
    fontWeight: '600',
  },
  balanceRemaining: {
    fontSize: 11,
    color: COLORS.orangeHover,
    fontWeight: '700',
    marginTop: 2,
  },
  donutGauge: {
    width: 66,
    height: 66,
    borderRadius: 33,
    backgroundColor: COLORS.mintSubtle,
    borderWidth: 3,
    borderColor: COLORS.forest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  donutGaugeText: {
    fontSize: 16,
    fontWeight: '900',
    color: COLORS.forest,
  },
  donutGaugeSub: {
    fontSize: 8,
    color: COLORS.muted,
    fontWeight: '700',
  },
  calTrackBg: {
    height: 10,
    backgroundColor: COLORS.mintSubtle,
    borderRadius: 5,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
  },
  calTrackFill: {
    height: '100%',
    backgroundColor: COLORS.forest,
    borderRadius: 5,
  },
  sectionCard: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 14,
  },
  cardTitle: {
    fontSize: 13,
    fontWeight: '900',
    color: COLORS.forest,
    letterSpacing: 0.5,
  },
  cardSubtitle: {
    fontSize: 11,
    color: COLORS.muted,
    marginTop: 2,
    maxWidth: '85%',
    lineHeight: 15,
  },
  presetBadge: {
    backgroundColor: COLORS.orangeLight,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#F9CCA5',
  },
  presetBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.orangeHover,
  },
  tunerOptionRow: {
    flexDirection: 'row',
    gap: 10,
  },
  tunerCard: {
    flex: 1,
    backgroundColor: COLORS.cream,
    borderRadius: 14,
    padding: 12,
    borderWidth: 1.5,
    borderColor: COLORS.mintBorder,
  },
  tunerCardActive: {
    backgroundColor: COLORS.forest,
    borderColor: COLORS.forest,
  },
  tunerCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  tunerTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.forest,
  },
  tunerTitleActive: {
    color: COLORS.white,
  },
  tunerDesc: {
    fontSize: 10,
    color: COLORS.muted,
    lineHeight: 14,
  },
  tunerDescActive: {
    color: '#D1E7DD',
  },
  multiplierBadge: {
    fontSize: 14,
    fontWeight: '900',
    color: COLORS.orangeHover,
  },
  scaleButtonsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  scalePill: {
    flex: 1,
    backgroundColor: COLORS.cream,
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
  },
  scalePillActive: {
    backgroundColor: COLORS.mint,
    borderColor: COLORS.forest,
    borderWidth: 1.5,
  },
  scalePillTitle: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.forest,
  },
  scalePillTitleActive: {
    color: COLORS.forestDark,
  },
  scalePillSub: {
    fontSize: 9,
    color: COLORS.muted,
    marginTop: 2,
  },
  scalePillSubActive: {
    color: COLORS.forestLight,
    fontWeight: '700',
  },
  macroTrackItem: {
    marginBottom: 14,
  },
  macroTrackTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  macroLabelWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  macroNameText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.forest,
    marginLeft: 6,
  },
  macroProgressNumbers: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.forest,
  },
  macroBarBg: {
    height: 10,
    backgroundColor: COLORS.mintSubtle,
    borderRadius: 5,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
  },
  macroBarFill: {
    height: '100%',
    borderRadius: 5,
  },
  fiberBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#ECFDF5',
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: '#A7F3D0',
    marginTop: 4,
  },
  fiberTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: '#065F46',
  },
  fiberSub: {
    fontSize: 10,
    color: '#047857',
    marginTop: 2,
    lineHeight: 14,
  },
  waterBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.blueBg,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.blueBorder,
  },
  waterBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.blue,
    marginLeft: 4,
  },
  glassContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 14,
  },
  glassTouch: {
    width: 38,
    height: 52,
    borderRadius: 10,
    backgroundColor: COLORS.cream,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
  },
  glassTouchFilled: {
    backgroundColor: COLORS.blueBg,
    borderColor: COLORS.blueBorder,
  },
  glassNumber: {
    fontSize: 8,
    color: COLORS.muted,
    fontWeight: '700',
    marginTop: 2,
  },
  glassNumberFilled: {
    color: COLORS.blue,
    fontWeight: '800',
  },
  waterQuickBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  waterQuickBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.blueBg,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.blueBorder,
  },
  waterQuickText: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.blue,
    marginLeft: 4,
  },
  waterRemoveBtn: {
    padding: 8,
    marginLeft: 'auto',
  },
  waterRemoveText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.muted,
  },
});
