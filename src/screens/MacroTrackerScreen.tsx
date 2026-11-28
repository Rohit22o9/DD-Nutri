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
  // Portion scaling factor: 0.8x, 1.0x, 1.2x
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

  // Daily logged macros (simulated based on 2 meals logged today)
  const loggedCalories = 750;
  const loggedProtein = 42;
  const loggedCarbs = 80;
  const loggedFats = 21;

  const caloriePct = Math.min(100, Math.round((loggedCalories / currentCalories) * 100));
  const proteinPct = Math.min(100, Math.round((loggedProtein / currentProteinGrams) * 100));

  return (
    <View style={styles.container}>
      <Header
        title="Macro & Protein Engine"
        subtitle="Dynamic Clinical Recalculator"
        onNotificationPress={() => navigation.navigate('Feedback')}
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Dynamic Protein Target Tuner */}
        <View style={styles.tunerCard}>
          <View style={styles.tunerHeader}>
            <View>
              <Text style={styles.tunerTitle}>Target Protein / Meal</Text>
              <Text style={styles.tunerSubtitle}>
                Calibrated to lean muscle synthesis & satiety threshold
              </Text>
            </View>
            <View style={styles.activeTag}>
              <Text style={styles.activeTagText}>{proteinPerMeal}g / meal</Text>
            </View>
          </View>

          <View style={styles.toggleRow}>
            <TouchableOpacity
              style={[styles.toggleBtn, proteinPerMeal === 20 && styles.toggleBtnActive]}
              onPress={() => handleToggleProteinTarget(20)}
              activeOpacity={0.8}
            >
              <Text style={[styles.toggleBtnTitle, proteinPerMeal === 20 && styles.toggleBtnTitleActive]}>
                20g Standard
              </Text>
              <Text style={[styles.toggleBtnSub, proteinPerMeal === 20 && styles.toggleBtnSubActive]}>
                Clinical baseline for glucose control & sedentary/moderate days
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.toggleBtn, proteinPerMeal === 25 && styles.toggleBtnActive]}
              onPress={() => handleToggleProteinTarget(25)}
              activeOpacity={0.8}
            >
              <Text style={[styles.toggleBtnTitle, proteinPerMeal === 25 && styles.toggleBtnTitleActive]}>
                25g Athletic
              </Text>
              <Text style={[styles.toggleBtnSub, proteinPerMeal === 25 && styles.toggleBtnSubActive]}>
                Elevated leucine spike for active days & resistance training
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Portion Scale Multiplier */}
        <View style={styles.portionCard}>
          <View style={styles.portionHeader}>
            <Text style={styles.portionTitle}>Portion Scaling Multiplier</Text>
            <Text style={styles.portionValue}>{portionScale.toFixed(1)}x</Text>
          </View>
          <Text style={styles.portionSubtitle}>
            Adjust to preview macro and calorie changes across all Daily Drop prescribed meals:
          </Text>

          <View style={styles.scaleRow}>
            {[0.8, 1.0, 1.2].map((scale) => {
              const active = portionScale === scale;
              const labels: Record<string, string> = {
                '0.8': '0.8x (Lighter)',
                '1.0': '1.0x (Prescribed)',
                '1.2': '1.2x (Generous)',
              };
              return (
                <TouchableOpacity
                  key={scale}
                  style={[styles.scaleBtn, active && styles.scaleBtnActive]}
                  onPress={() => setPortionScale(scale)}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.scaleBtnText, active && styles.scaleBtnTextActive]}>
                    {labels[scale.toString()]}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Daily Macros Gauges */}
        <View style={styles.macroCard}>
          <Text style={styles.sectionTitle}>TODAY'S CLINICAL MACRO BREAKDOWN</Text>

          {/* Calorie Progress */}
          <View style={styles.gaugeItem}>
            <View style={styles.gaugeTop}>
              <Text style={styles.gaugeLabel}>CALORIE BUDGET</Text>
              <Text style={styles.gaugeNumbers}>
                {loggedCalories} / {currentCalories} kcal ({caloriePct}%)
              </Text>
            </View>
            <View style={styles.progressBarBg}>
              <View style={[styles.progressBarFill, { width: `${caloriePct}%`, backgroundColor: COLORS.forest }]} />
            </View>
          </View>

          {/* Protein Progress */}
          <View style={styles.gaugeItem}>
            <View style={styles.gaugeTop}>
              <Text style={styles.gaugeLabel}>PROTEIN (DAILY TOTAL)</Text>
              <Text style={[styles.gaugeNumbers, { color: COLORS.orangeHover }]}>
                {loggedProtein}g / {currentProteinGrams}g ({proteinPct}%)
              </Text>
            </View>
            <View style={styles.progressBarBg}>
              <View style={[styles.progressBarFill, { width: `${proteinPct}%`, backgroundColor: COLORS.orange }]} />
            </View>
          </View>

          {/* 3-Column Macro Grid */}
          <View style={styles.gridRow}>
            <View style={styles.gridCol}>
              <Text style={styles.gridLabel}>CARBOHYDRATES</Text>
              <Text style={styles.gridVal}>{currentCarbsGrams}g</Text>
              <Text style={styles.gridSub}>Complex / Low GI</Text>
            </View>
            <View style={[styles.gridCol, { borderLeftWidth: 1, borderRightWidth: 1, borderColor: COLORS.mintBorder }]}>
              <Text style={styles.gridLabel}>HEALTHY FATS</Text>
              <Text style={styles.gridVal}>{currentFatsGrams}g</Text>
              <Text style={styles.gridSub}>MUFA & Seeds</Text>
            </View>
            <View style={styles.gridCol}>
              <Text style={styles.gridLabel}>DIETARY FIBER</Text>
              <Text style={[styles.gridVal, { color: COLORS.forestLight }]}>{currentFiberGrams}g</Text>
              <Text style={styles.gridSub}>Soluble (Prebiotic)</Text>
            </View>
          </View>
        </View>

        {/* Hydration Tracker */}
        <View style={styles.waterCard}>
          <View style={styles.waterHeader}>
            <View>
              <Text style={styles.waterTitle}>Hydration Tracker</Text>
              <Text style={styles.waterSubtitle}>
                Goal: 8 glasses (2,000 ml) • Keeps metabolic rate optimal
              </Text>
            </View>
            <View style={styles.waterCountBadge}>
              <Ionicons name="water" size={16} color={COLORS.blue} />
              <Text style={styles.waterCountText}>{waterGlasses} / 8</Text>
            </View>
          </View>

          {/* 8 Glass Indicators */}
          <View style={styles.glassRow}>
            {Array.from({ length: 8 }).map((_, idx) => {
              const isFilled = idx < waterGlasses;
              return (
                <TouchableOpacity
                  key={idx}
                  style={[styles.glassIcon, isFilled && styles.glassIconFilled]}
                  onPress={() => handleUpdateWater(idx + 1 === waterGlasses ? -1 : 1)}
                  activeOpacity={0.7}
                >
                  <Ionicons
                    name={isFilled ? 'water' : 'water-outline'}
                    size={20}
                    color={isFilled ? COLORS.blue : COLORS.subtle}
                  />
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.waterActions}>
            <TouchableOpacity
              style={styles.waterBtn}
              onPress={() => handleUpdateWater(1)}
              activeOpacity={0.8}
            >
              <Ionicons name="add-circle-outline" size={18} color={COLORS.blue} />
              <Text style={styles.waterBtnText}>Log 1 Glass (250ml)</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.waterResetBtn}
              onPress={() => handleUpdateWater(-1)}
              disabled={waterGlasses === 0}
            >
              <Text style={styles.waterResetText}>- Remove</Text>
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
    paddingBottom: 30,
  },
  tunerCard: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 3,
  },
  tunerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 14,
  },
  tunerTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.forest,
  },
  tunerSubtitle: {
    fontSize: 11,
    color: COLORS.muted,
    marginTop: 2,
    maxWidth: '80%',
  },
  activeTag: {
    backgroundColor: COLORS.orangeLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#F9CCA5',
  },
  activeTagText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.orangeHover,
  },
  toggleRow: {
    flexDirection: 'row',
    gap: 10,
  },
  toggleBtn: {
    flex: 1,
    backgroundColor: COLORS.cream,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1.5,
    borderColor: COLORS.mintBorder,
  },
  toggleBtnActive: {
    backgroundColor: COLORS.forest,
    borderColor: COLORS.forest,
  },
  toggleBtnTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.forest,
    marginBottom: 4,
  },
  toggleBtnTitleActive: {
    color: COLORS.white,
  },
  toggleBtnSub: {
    fontSize: 10,
    color: COLORS.muted,
    lineHeight: 14,
  },
  toggleBtnSubActive: {
    color: '#D1E7DD',
  },
  portionCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
  },
  portionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 2,
  },
  portionTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.forest,
  },
  portionValue: {
    fontSize: 14,
    fontWeight: '900',
    color: COLORS.orangeHover,
  },
  portionSubtitle: {
    fontSize: 11,
    color: COLORS.muted,
    marginBottom: 10,
  },
  scaleRow: {
    flexDirection: 'row',
    gap: 8,
  },
  scaleBtn: {
    flex: 1,
    backgroundColor: COLORS.cream,
    paddingVertical: 8,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
  },
  scaleBtnActive: {
    backgroundColor: COLORS.mint,
    borderColor: COLORS.forest,
  },
  scaleBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.forest,
  },
  scaleBtnTextActive: {
    fontWeight: '800',
  },
  macroCard: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.muted,
    letterSpacing: 0.8,
    marginBottom: 14,
  },
  gaugeItem: {
    marginBottom: 14,
  },
  gaugeTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  gaugeLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.forest,
  },
  gaugeNumbers: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.forest,
  },
  progressBarBg: {
    height: 10,
    backgroundColor: COLORS.mintSubtle,
    borderRadius: 5,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 5,
  },
  gridRow: {
    flexDirection: 'row',
    backgroundColor: COLORS.mintSubtle,
    borderRadius: 12,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
    marginTop: 6,
  },
  gridCol: {
    flex: 1,
    alignItems: 'center',
  },
  gridLabel: {
    fontSize: 9,
    fontWeight: '800',
    color: COLORS.muted,
    marginBottom: 2,
  },
  gridVal: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.forest,
  },
  gridSub: {
    fontSize: 9,
    color: COLORS.muted,
    marginTop: 2,
  },
  waterCard: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
  },
  waterHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 14,
  },
  waterTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.forest,
  },
  waterSubtitle: {
    fontSize: 11,
    color: COLORS.muted,
    marginTop: 2,
  },
  waterCountBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.blueBg,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.blueBorder,
  },
  waterCountText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.blue,
    marginLeft: 4,
  },
  glassRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
    paddingHorizontal: 8,
  },
  glassIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.cream,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
  },
  glassIconFilled: {
    backgroundColor: COLORS.blueBg,
    borderColor: COLORS.blueBorder,
  },
  waterActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  waterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.blueBg,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.blueBorder,
  },
  waterBtnText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.blue,
    marginLeft: 6,
  },
  waterResetBtn: {
    padding: 8,
  },
  waterResetText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.muted,
  },
});
