import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  TextInput,
  Modal,
  Alert,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../theme/colors';
import { ManagedPatient, NutritionistDashboardData, PlateDiaryEntry } from '../types';
import { mobileNutritionApi, DEFAULT_NUTRITIONIST_DASHBOARD } from '../services/api';

interface NutritionistDashboardProps {
  onSwitchToPatientApp: () => void;
  onLogout: () => void;
}

export const NutritionistDashboardScreen: React.FC<NutritionistDashboardProps> = ({
  onSwitchToPatientApp,
  onLogout,
}) => {
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState<NutritionistDashboardData>(DEFAULT_NUTRITIONIST_DASHBOARD);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'review_needed' | 'critical' | 'compliant'>('all');

  // Selected Patient for Plate Review Drawer
  const [selectedPatient, setSelectedPatient] = useState<ManagedPatient | null>(null);
  const [selectedPlate, setSelectedPlate] = useState<PlateDiaryEntry | null>(null);
  const [reviewRemark, setReviewRemark] = useState('');
  const [nextGuidance, setNextGuidance] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  // New Patient Onboarding Modal
  const [onboardModalVisible, setOnboardModalVisible] = useState(false);
  const [newName, setNewName] = useState('');
  const [newAge, setNewAge] = useState('');
  const [newGender, setNewGender] = useState('Female');
  const [newCondition, setNewCondition] = useState('Diabetic Glycemic Protocol');
  const [newCalories, setNewCalories] = useState('1450');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const data = await mobileNutritionApi.getNutritionistDashboardData();
      setDashboardData(data);
    } catch {
      setDashboardData(DEFAULT_NUTRITIONIST_DASHBOARD);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenReview = (patient: ManagedPatient) => {
    setSelectedPatient(patient);
    if (patient.todayPlates.length > 0) {
      const unreviewed = patient.todayPlates.find((p) => !p.reviewed) || patient.todayPlates[0];
      setSelectedPlate(unreviewed);
      setReviewRemark(unreviewed.dietitianRemark || 'Excellent plate balance! Oil and protein look on target.');
      setNextGuidance('For dinner, have Vegetable Dalia Khichdi with low salt.');
    } else {
      setSelectedPlate(null);
    }
  };

  const handleSubmitReview = async () => {
    if (!selectedPatient || !selectedPlate) return;
    if (!reviewRemark.trim()) {
      Alert.alert('Empty Review', 'Please enter a clinical remark for the patient.');
      return;
    }

    setSubmittingReview(true);
    try {
      await mobileNutritionApi.reviewPatientPlate(
        selectedPatient.id,
        selectedPlate.id,
        reviewRemark.trim(),
        nextGuidance.trim()
      );
      Alert.alert('Review Sent! 🩺', `Your clinical feedback has been sent to ${selectedPatient.name}'s app.`);
      setSelectedPatient(null);
      setSelectedPlate(null);
      loadData();
    } catch {
      Alert.alert('Error', 'Unable to submit review right now.');
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleOnboardSubmit = async () => {
    if (!newName.trim()) {
      Alert.alert('Missing Name', 'Please enter patient full name.');
      return;
    }

    const created = await mobileNutritionApi.onboardNewPatient({
      name: newName.trim(),
      age: parseInt(newAge) || 30,
      gender: newGender,
      condition: newCondition,
      vitals: {
        fastingGlucoseMgDl: 110,
        glucoseStatus: 'Optimal',
        bloodPressure: '120/80 mmHg',
        currentWeightKg: 65,
        targetWeightKg: 60,
      },
      clinicalPrescriptionNotes: `Custom ${newCondition} plan assigned at ${newCalories} kcal.`,
    });

    Alert.alert('Patient Onboarded! 🎉', `${created.name} is now enrolled in Daily Drop Care.`);
    setOnboardModalVisible(false);
    setNewName('');
    setNewAge('');
    loadData();
  };

  // Filtered Patients
  const filteredPatients = dashboardData.patients.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.condition.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const criticalCount = dashboardData.patients.filter((p) => p.status === 'critical').length;
  const reviewNeededCount = dashboardData.patients.filter(
    (p) => p.status === 'review_needed' || p.todayPlates.some((pl) => !pl.reviewed)
  ).length;

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={COLORS.forest} />
        <Text style={styles.loadingText}>Loading Nutritionist Portal...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Top Clinical Header */}
      <View style={styles.topHeader}>
        <View style={styles.topHeaderLeft}>
          <Image
            source={require('../../assets/daily_drop_logo.png')}
            style={styles.brandLogo}
            resizeMode="contain"
          />
          <View style={styles.portalTagPill}>
            <View style={styles.onlineDot} />
            <Text style={styles.portalTagText}>DIETITIAN PORTAL</Text>
          </View>
        </View>

        <View style={styles.topHeaderRight}>
          <TouchableOpacity
            style={styles.switchAppBtn}
            onPress={onSwitchToPatientApp}
            activeOpacity={0.8}
          >
            <Ionicons name="phone-portrait-outline" size={14} color={COLORS.forest} />
            <Text style={styles.switchAppBtnText}>Patient App View</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.logoutBtn} onPress={onLogout} activeOpacity={0.7}>
            <Ionicons name="log-out-outline" size={18} color={COLORS.muted} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Dietitian Bio Hero Bar */}
        <View style={styles.dietitianHeroCard}>
          <View style={styles.dietitianHeroRow}>
            <View style={styles.dietitianAvatarCircle}>
              <Text style={styles.dietitianAvatarInitials}>AG</Text>
            </View>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.dietitianGreeting}>Welcome back, Dt. Ananya 🌿</Text>
              <Text style={styles.dietitianRole}>Senior Clinical Nutritionist • Lead Dietitian</Text>
              <Text style={styles.dietitianDutyHours}>Active Shift: 10:00 AM – 07:00 PM • 28 Patients Active</Text>
            </View>

            <TouchableOpacity
              style={styles.onboardBtn}
              onPress={() => setOnboardModalVisible(true)}
              activeOpacity={0.85}
            >
              <Ionicons name="person-add" size={14} color={COLORS.white} />
              <Text style={styles.onboardBtnText}>+ Onboard</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* 4 Dynamic Metric KPI Cards */}
        <View style={styles.kpiGrid}>
          {/* Total Patients */}
          <View style={styles.kpiCard}>
            <View style={styles.kpiTop}>
              <Text style={styles.kpiLabel}>ACTIVE PATIENTS</Text>
              <View style={[styles.kpiIconWrap, { backgroundColor: '#EBF5EE' }]}>
                <Ionicons name="people" size={16} color={COLORS.forest} />
              </View>
            </View>
            <Text style={styles.kpiValue}>{dashboardData.nutritionist.totalActivePatients}</Text>
            <Text style={styles.kpiSub}>+3 enrolled this week</Text>
          </View>

          {/* Pending Reviews */}
          <View style={[styles.kpiCard, reviewNeededCount > 0 && styles.kpiCardAlert]}>
            <View style={styles.kpiTop}>
              <Text style={[styles.kpiLabel, reviewNeededCount > 0 && { color: COLORS.orangeHover }]}>
                PENDING PLATES
              </Text>
              <View style={[styles.kpiIconWrap, { backgroundColor: '#FFF4EB' }]}>
                <Ionicons name="camera" size={16} color={COLORS.orange} />
              </View>
            </View>
            <Text style={[styles.kpiValue, reviewNeededCount > 0 && { color: COLORS.orangeHover }]}>
              {reviewNeededCount}
            </Text>
            <Text style={styles.kpiSub}>Needs clinical feedback</Text>
          </View>

          {/* Adherence Rate */}
          <View style={styles.kpiCard}>
            <View style={styles.kpiTop}>
              <Text style={styles.kpiLabel}>TODAY ADHERENCE</Text>
              <View style={[styles.kpiIconWrap, { backgroundColor: '#F0FDF4' }]}>
                <Ionicons name="checkmark-done-circle" size={16} color="#059669" />
              </View>
            </View>
            <Text style={styles.kpiValue}>{dashboardData.nutritionist.todayAdherenceRate}%</Text>
            <Text style={styles.kpiSub}>On-track with diet plans</Text>
          </View>

          {/* Critical Alerts */}
          <View style={[styles.kpiCard, criticalCount > 0 && styles.kpiCardCritical]}>
            <View style={styles.kpiTop}>
              <Text style={[styles.kpiLabel, criticalCount > 0 && { color: COLORS.urgent }]}>
                CRITICAL ALERTS
              </Text>
              <View style={[styles.kpiIconWrap, { backgroundColor: '#FEF2F2' }]}>
                <Ionicons name="alert-circle" size={16} color={COLORS.urgent} />
              </View>
            </View>
            <Text style={[styles.kpiValue, criticalCount > 0 && { color: COLORS.urgent }]}>
              {criticalCount}
            </Text>
            <Text style={styles.kpiSub}>High glucose / missed meals</Text>
          </View>
        </View>

        {/* Analytical Graphs & Charts Section */}
        <Text style={styles.sectionHeading}>Clinical Analytics & Adherence Trends 📊</Text>

        {/* Graph 1: Weekly Patient Meal Compliance Bar Chart */}
        <View style={styles.chartCard}>
          <View style={styles.chartHeader}>
            <View>
              <Text style={styles.chartTitle}>7-Day Patient Compliance Rate</Text>
              <Text style={styles.chartSubtitle}>% of prescribed meals logged across all patients</Text>
            </View>
            <View style={styles.chartBadge}>
              <Text style={styles.chartBadgeText}>Avg: 89.6%</Text>
            </View>
          </View>

          {/* Bar Columns Container */}
          <View style={styles.barChartContainer}>
            {dashboardData.weeklyCompliance.map((item) => {
              const isPeak = item.rate >= 92;
              return (
                <View key={item.day} style={styles.barColWrapper}>
                  <Text style={styles.barValueText}>{item.rate}%</Text>
                  <View style={styles.barTrack}>
                    <View
                      style={[
                        styles.barFill,
                        {
                          height: `${item.rate}%`,
                          backgroundColor: isPeak ? COLORS.forest : '#8EBD9D',
                        },
                      ]}
                    />
                  </View>
                  <Text style={[styles.barDayLabel, isPeak && styles.barDayLabelPeak]}>{item.day}</Text>
                  <Text style={styles.barSubLabel}>{item.mealsLogged}m</Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* Graph 2: Case Mix & Glycemic Curve (2 Columns) */}
        <View style={styles.dualGraphRow}>
          {/* Clinical Protocol Distribution */}
          <View style={[styles.chartCard, { flex: 1, marginRight: 8 }]}>
            <Text style={styles.chartTitle}>Protocol Case Mix</Text>
            <Text style={styles.chartSubtitle}>Enrolled conditions</Text>

            <View style={styles.caseMixContainer}>
              {dashboardData.conditionDistribution.map((c) => (
                <View key={c.condition} style={styles.caseMixItem}>
                  <View style={styles.caseMixTop}>
                    <Text style={styles.caseMixName}>{c.condition}</Text>
                    <Text style={styles.caseMixPct}>{c.percentage}%</Text>
                  </View>
                  <View style={styles.caseMixTrack}>
                    <View
                      style={[
                        styles.caseMixFill,
                        { width: `${c.percentage}%`, backgroundColor: c.color },
                      ]}
                    />
                  </View>
                </View>
              ))}
            </View>
          </View>

          {/* Fasting Glucose 6-Week Reversal Curve */}
          <View style={[styles.chartCard, { flex: 1, marginLeft: 8 }]}>
            <Text style={styles.chartTitle}>Fasting Glucose Curve</Text>
            <Text style={styles.chartSubtitle}>Avg. mg/dL reduction (6-Wks)</Text>

            <View style={styles.glucoseCurveContainer}>
              {dashboardData.glucoseTrends.map((g) => {
                const heightPct = Math.round(((g.avgGlucose - 90) / 70) * 100);
                const isOptimal = g.avgGlucose <= 110;
                return (
                  <View key={g.week} style={styles.glucosePointCol}>
                    <Text style={[styles.glucoseValueText, isOptimal && { color: '#059669', fontWeight: '800' }]}>
                      {g.avgGlucose}
                    </Text>
                    <View style={styles.glucoseLineBarTrack}>
                      <View
                        style={[
                          styles.glucoseLineBarFill,
                          {
                            height: `${heightPct}%`,
                            backgroundColor: isOptimal ? '#059669' : COLORS.orange,
                          },
                        ]}
                      />
                    </View>
                    <Text style={styles.glucoseWeekLabel}>{g.week}</Text>
                  </View>
                );
              })}
            </View>
          </View>
        </View>

        {/* Live Patient Monitoring Roster */}
        <View style={styles.rosterSectionHeader}>
          <View>
            <Text style={styles.sectionHeading}>Live Patient Roster & Meals Monitor 👥</Text>
            <Text style={styles.rosterSubtitle}>
              Real-time monitoring of daily meals, glycemic response & uploaded plates
            </Text>
          </View>
        </View>

        {/* Search & Filter Controls */}
        <View style={styles.filterRow}>
          {/* Search Box */}
          <View style={styles.searchBar}>
            <Ionicons name="search" size={16} color={COLORS.muted} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search by patient name or condition..."
              placeholderTextColor={COLORS.subtle}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {searchQuery ? (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <Ionicons name="close-circle" size={16} color={COLORS.muted} />
              </TouchableOpacity>
            ) : null}
          </View>

          {/* Filter Pills */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterPillsScroll}>
            {[
              { id: 'all', label: `All (${dashboardData.patients.length})` },
              { id: 'review_needed', label: `Needs Review (${reviewNeededCount})` },
              { id: 'critical', label: `Critical (${criticalCount})` },
              { id: 'compliant', label: 'Compliant' },
            ].map((f) => {
              const active = statusFilter === f.id;
              return (
                <TouchableOpacity
                  key={f.id}
                  style={[styles.filterPill, active && styles.filterPillActive]}
                  onPress={() => setStatusFilter(f.id as any)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.filterPillText, active && styles.filterPillTextActive]}>
                    {f.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Patient Cards List */}
        {filteredPatients.map((patient) => {
          const hasUnreviewedPlates = patient.todayPlates.some((pl) => !pl.reviewed);
          const isCritical = patient.status === 'critical';

          return (
            <View
              key={patient.id}
              style={[
                styles.patientCard,
                isCritical && styles.patientCardCriticalBorder,
                hasUnreviewedPlates && styles.patientCardReviewBorder,
              ]}
            >
              {/* Top Row: Avatar + Name + Status Pill */}
              <View style={styles.patientTopRow}>
                <View style={styles.patientAvatar}>
                  <Text style={styles.patientAvatarText}>
                    {patient.name
                      .split(' ')
                      .map((n) => n[0])
                      .join('')}
                  </Text>
                </View>

                <View style={{ flex: 1, marginLeft: 12 }}>
                  <View style={styles.patientNameLine}>
                    <Text style={styles.patientName}>{patient.name}</Text>
                    <Text style={styles.patientMeta}>
                      {patient.age}y • {patient.gender} • Blood: {patient.bloodGroup}
                    </Text>
                  </View>
                  <Text style={styles.patientCondition}>{patient.condition}</Text>
                </View>

                {/* Status Badge */}
                {isCritical ? (
                  <View style={styles.criticalBadge}>
                    <Ionicons name="warning" size={12} color={COLORS.urgent} />
                    <Text style={styles.criticalBadgeText}>Alert</Text>
                  </View>
                ) : hasUnreviewedPlates ? (
                  <View style={styles.reviewBadge}>
                    <Ionicons name="time" size={12} color={COLORS.orangeHover} />
                    <Text style={styles.reviewBadgeText}>Plate Ready</Text>
                  </View>
                ) : (
                  <View style={styles.compliantBadge}>
                    <Ionicons name="checkmark-circle" size={12} color="#059669" />
                    <Text style={styles.compliantBadgeText}>Compliant</Text>
                  </View>
                )}
              </View>

              {/* Progress & Vitals Metric Row */}
              <View style={styles.patientMetricsRow}>
                {/* Meals Completed */}
                <View style={styles.metricItem}>
                  <Text style={styles.metricLabel}>MEALS LOGGED</Text>
                  <Text style={styles.metricVal}>
                    {patient.mealsCompleted} / {patient.totalMeals}
                  </Text>
                  {/* Slim progress bar */}
                  <View style={styles.metricTrack}>
                    <View
                      style={[
                        styles.metricFill,
                        { width: `${(patient.mealsCompleted / patient.totalMeals) * 100}%` },
                      ]}
                    />
                  </View>
                </View>

                {/* Vitals: Glucose or BP */}
                <View style={styles.metricItem}>
                  <Text style={styles.metricLabel}>
                    {patient.vitals.fastingGlucoseMgDl ? 'FASTING GLUCOSE' : 'BLOOD PRESSURE'}
                  </Text>
                  <Text
                    style={[
                      styles.metricVal,
                      patient.vitals.glucoseStatus === 'Elevated' && { color: COLORS.urgent },
                    ]}
                  >
                    {patient.vitals.fastingGlucoseMgDl
                      ? `${patient.vitals.fastingGlucoseMgDl} mg/dL`
                      : patient.vitals.bloodPressure || 'Normal'}
                  </Text>
                  <Text style={styles.metricSub}>
                    {patient.vitals.glucoseStatus || 'Resting normal'}
                  </Text>
                </View>

                {/* Current Weight */}
                <View style={styles.metricItem}>
                  <Text style={styles.metricLabel}>WEIGHT PROGRESS</Text>
                  <Text style={styles.metricVal}>{patient.vitals.currentWeightKg} kg</Text>
                  <Text style={styles.metricSub}>Goal: {patient.vitals.targetWeightKg} kg</Text>
                </View>
              </View>

              {/* Prescribed clinical note preview if present */}
              {patient.clinicalPrescriptionNotes ? (
                <View style={styles.prescriptionNoteSnippet}>
                  <Ionicons name="document-text-outline" size={13} color={COLORS.forestLight} />
                  <Text style={styles.prescriptionSnippetText} numberOfLines={1}>
                    Rx: {patient.clinicalPrescriptionNotes}
                  </Text>
                </View>
              ) : null}

              {/* Action Buttons Row */}
              <View style={styles.patientActionsRow}>
                <TouchableOpacity
                  style={[
                    styles.reviewPlatesBtn,
                    hasUnreviewedPlates && styles.reviewPlatesBtnActive,
                  ]}
                  onPress={() => handleOpenReview(patient)}
                  activeOpacity={0.8}
                >
                  <Ionicons
                    name="camera"
                    size={14}
                    color={hasUnreviewedPlates ? COLORS.white : COLORS.forest}
                  />
                  <Text
                    style={[
                      styles.reviewPlatesBtnText,
                      hasUnreviewedPlates && styles.reviewPlatesBtnTextActive,
                    ]}
                  >
                    {hasUnreviewedPlates
                      ? `Review Uploaded Plates (${patient.todayPlates.filter((p) => !p.reviewed).length})`
                      : 'View Patient Plates & Diet'}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.chatActionBtn}
                  onPress={() => handleOpenReview(patient)}
                  activeOpacity={0.7}
                >
                  <Ionicons name="chatbubbles-outline" size={16} color={COLORS.forest} />
                </TouchableOpacity>
              </View>
            </View>
          );
        })}
      </ScrollView>

      {/* Interactive Plate Review & Clinical Prescription Modal */}
      <Modal
        visible={!!selectedPatient}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setSelectedPatient(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalDragHandle} />

            {selectedPatient && (
              <ScrollView showsVerticalScrollIndicator={false}>
                {/* Header */}
                <View style={styles.modalHeaderRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.modalPatientName}>{selectedPatient.name}</Text>
                    <Text style={styles.modalPatientSub}>
                      {selectedPatient.condition} • {selectedPatient.planDuration}
                    </Text>
                  </View>
                  <TouchableOpacity onPress={() => setSelectedPatient(null)} style={styles.modalCloseBtn}>
                    <Ionicons name="close" size={22} color={COLORS.forest} />
                  </TouchableOpacity>
                </View>

                {/* Uploaded Meal Plate Display */}
                {selectedPlate ? (
                  <View style={styles.plateReviewCard}>
                    <Text style={styles.plateReviewCardTitle}>
                      TODAY'S UPLOADED PLATE: {selectedPlate.slotTitle.toUpperCase()}
                    </Text>
                    <Text style={styles.plateFoodName}>{selectedPlate.foodName}</Text>

                    {selectedPlate.imageUri ? (
                      <Image source={{ uri: selectedPlate.imageUri }} style={styles.modalPlateImage} />
                    ) : null}

                    {/* Meta stats */}
                    <View style={styles.modalPlateMetaRow}>
                      <View style={styles.modalPlatePill}>
                        <Text style={styles.modalPlatePillLabel}>Portion Eaten</Text>
                        <Text style={styles.modalPlatePillVal}>{selectedPlate.consumedPercentage}%</Text>
                      </View>
                      <View style={styles.modalPlatePill}>
                        <Text style={styles.modalPlatePillLabel}>Cooking Oil</Text>
                        <Text style={styles.modalPlatePillVal}>{selectedPlate.cookingOil}</Text>
                      </View>
                      <View style={styles.modalPlatePill}>
                        <Text style={styles.modalPlatePillLabel}>Salt Level</Text>
                        <Text style={styles.modalPlatePillVal}>{selectedPlate.saltLevel}</Text>
                      </View>
                    </View>

                    {/* Patient's own note */}
                    {selectedPlate.patientNote ? (
                      <View style={styles.patientNoteCallout}>
                        <Text style={styles.patientNoteCalloutTitle}>Patient Note:</Text>
                        <Text style={styles.patientNoteCalloutText}>"{selectedPlate.patientNote}"</Text>
                      </View>
                    ) : null}
                  </View>
                ) : (
                  <View style={styles.noPlatesBox}>
                    <Ionicons name="images-outline" size={32} color={COLORS.subtle} />
                    <Text style={styles.noPlatesTitle}>No Plate Photos Uploaded Yet Today</Text>
                    <Text style={styles.noPlatesSub}>
                      Patient has logged meals checkoffs. You can still send clinical guidance below.
                    </Text>
                  </View>
                )}

                {/* Dietitian Clinical Remark & Prescription Input */}
                <Text style={styles.reviewInputHeading}>Clinical Feedback for Patient ✍️</Text>
                <TextInput
                  style={styles.reviewTextInput}
                  value={reviewRemark}
                  onChangeText={setReviewRemark}
                  placeholder="Enter clinical observations, oil adjustments, or praise..."
                  placeholderTextColor={COLORS.subtle}
                  multiline
                  numberOfLines={3}
                />

                <Text style={styles.reviewInputHeading}>Next Meal Clinical Prescription 🥗</Text>
                <TextInput
                  style={styles.reviewTextInput}
                  value={nextGuidance}
                  onChangeText={setNextGuidance}
                  placeholder="e.g., Stick to Vegetable Dalia Khichdi with low salt before 8 PM..."
                  placeholderTextColor={COLORS.subtle}
                  multiline
                  numberOfLines={2}
                />

                {/* Quick Presets */}
                <View style={styles.quickPresetRow}>
                  {[
                    '✅ Plate Approved (100% compliant)',
                    '🥗 Increase green veggie ratio',
                    '💧 Drink warm jeera water',
                    '🧂 Restrict salt tonight',
                  ].map((preset, idx) => (
                    <TouchableOpacity
                      key={idx}
                      style={styles.presetChip}
                      onPress={() => setReviewRemark(preset)}
                    >
                      <Text style={styles.presetChipText}>{preset}</Text>
                    </TouchableOpacity>
                  ))}
                </View>

                {/* Submit Feedback Button */}
                <TouchableOpacity
                  style={[styles.modalSubmitBtn, submittingReview && styles.modalSubmitBtnDisabled]}
                  onPress={handleSubmitReview}
                  disabled={submittingReview}
                  activeOpacity={0.85}
                >
                  {submittingReview ? (
                    <ActivityIndicator color={COLORS.white} size="small" />
                  ) : (
                    <View style={styles.modalSubmitRow}>
                      <Ionicons name="checkmark-done" size={18} color={COLORS.white} />
                      <Text style={styles.modalSubmitBtnText}>Send Clinical Feedback to Patient App 🚀</Text>
                    </View>
                  )}
                </TouchableOpacity>
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>

      {/* Onboard New Patient Modal */}
      <Modal
        visible={onboardModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setOnboardModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalDragHandle} />

            <View style={styles.modalHeaderRow}>
              <View>
                <Text style={styles.modalPatientName}>Onboard New Patient 📋</Text>
                <Text style={styles.modalPatientSub}>Daily Drop Clinical Nutrition Network</Text>
              </View>
              <TouchableOpacity onPress={() => setOnboardModalVisible(false)} style={styles.modalCloseBtn}>
                <Ionicons name="close" size={22} color={COLORS.forest} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.formFieldLabel}>PATIENT FULL NAME</Text>
              <TextInput
                style={styles.formInput}
                placeholder="e.g. Ramesh Kulkarni"
                placeholderTextColor={COLORS.subtle}
                value={newName}
                onChangeText={setNewName}
              />

              <View style={{ flexDirection: 'row', gap: 10 }}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.formFieldLabel}>AGE</Text>
                  <TextInput
                    style={styles.formInput}
                    placeholder="e.g. 42"
                    placeholderTextColor={COLORS.subtle}
                    keyboardType="number-pad"
                    value={newAge}
                    onChangeText={setNewAge}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.formFieldLabel}>GENDER</Text>
                  <View style={styles.genderRow}>
                    {['Female', 'Male'].map((g) => (
                      <TouchableOpacity
                        key={g}
                        style={[styles.genderChip, newGender === g && styles.genderChipActive]}
                        onPress={() => setNewGender(g)}
                      >
                        <Text style={[styles.genderChipText, newGender === g && styles.genderChipTextActive]}>
                          {g}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              </View>

              <Text style={styles.formFieldLabel}>CLINICAL CONDITION / PROTOCOL</Text>
              <View style={styles.conditionSelectorRow}>
                {[
                  'Diabetic Glycemic Protocol',
                  'Weight Loss & High Protein',
                  'PCOS & Hormonal Care',
                  'Cardio-Protective Protocol',
                ].map((c) => (
                  <TouchableOpacity
                    key={c}
                    style={[styles.conditionChip, newCondition === c && styles.conditionChipActive]}
                    onPress={() => setNewCondition(c)}
                  >
                    <Text style={[styles.conditionChipText, newCondition === c && styles.conditionChipTextActive]}>
                      {c}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.formFieldLabel}>DAILY CALORIE BUDGET</Text>
              <TextInput
                style={styles.formInput}
                placeholder="1450 kcal"
                placeholderTextColor={COLORS.subtle}
                keyboardType="number-pad"
                value={newCalories}
                onChangeText={setNewCalories}
              />

              <TouchableOpacity
                style={styles.modalSubmitBtn}
                onPress={handleOnboardSubmit}
                activeOpacity={0.85}
              >
                <Text style={styles.modalSubmitBtnText}>Enroll Patient in Care 🚀</Text>
              </TouchableOpacity>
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
    backgroundColor: '#F3F6F3',
  },
  centerContainer: {
    flex: 1,
    backgroundColor: '#F3F6F3',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    fontSize: 13,
    color: COLORS.forest,
    fontWeight: '700',
    marginTop: 10,
  },

  // Top Header
  topHeader: {
    backgroundColor: COLORS.white,
    paddingTop: Platform.OS === 'android' ? 36 : 14,
    paddingBottom: 12,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 3,
  },
  topHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  brandLogo: {
    width: 124,
    height: 30,
  },
  portalTagPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    marginLeft: 8,
  },
  onlineDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#10B981',
    marginRight: 4,
  },
  portalTagText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#065F46',
    letterSpacing: 0.5,
  },
  topHeaderRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  switchAppBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EBF5EE',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 10,
  },
  switchAppBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.forest,
    marginLeft: 4,
  },
  logoutBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },

  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },

  // Dietitian Hero Card
  dietitianHeroCard: {
    backgroundColor: COLORS.white,
    borderRadius: 22,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#1A3020',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  dietitianHeroRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dietitianAvatarCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#264329',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dietitianAvatarInitials: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: '800',
  },
  dietitianGreeting: {
    fontSize: 16,
    fontWeight: '800',
    color: '#1B3B22',
  },
  dietitianRole: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 1,
  },
  dietitianDutyHours: {
    fontSize: 10,
    color: '#059669',
    fontWeight: '600',
    marginTop: 2,
  },
  onboardBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#264329',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  onboardBtnText: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: '700',
    marginLeft: 4,
  },

  // KPI Grid
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 18,
  },
  kpiCard: {
    width: '48.5%',
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 14,
    shadowColor: '#1A3020',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  kpiCardAlert: {
    backgroundColor: '#FFFAF5',
  },
  kpiCardCritical: {
    backgroundColor: '#FEF8F8',
  },
  kpiTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  kpiLabel: {
    fontSize: 9,
    fontWeight: '800',
    color: '#6B7280',
    letterSpacing: 0.6,
  },
  kpiIconWrap: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  kpiValue: {
    fontSize: 22,
    fontWeight: '900',
    color: '#1B3B22',
  },
  kpiSub: {
    fontSize: 10,
    color: '#6B7280',
    marginTop: 2,
    fontWeight: '500',
  },

  sectionHeading: {
    fontSize: 16,
    fontWeight: '800',
    color: '#1B3B22',
    marginBottom: 10,
  },

  // Chart Cards
  chartCard: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 16,
    marginBottom: 14,
    shadowColor: '#1A3020',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  chartTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#1B3B22',
  },
  chartSubtitle: {
    fontSize: 11,
    color: '#6B7280',
    marginTop: 1,
  },
  chartBadge: {
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  chartBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#065F46',
  },

  // Weekly Bar Chart
  barChartContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 130,
    paddingTop: 10,
    paddingBottom: 4,
  },
  barColWrapper: {
    alignItems: 'center',
    flex: 1,
  },
  barValueText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#6B7280',
    marginBottom: 4,
  },
  barTrack: {
    width: 22,
    height: 80,
    backgroundColor: '#EDF2EE',
    borderRadius: 6,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barFill: {
    width: '100%',
    borderRadius: 6,
  },
  barDayLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: '#6B7280',
    marginTop: 6,
  },
  barDayLabelPeak: {
    color: '#1B3B22',
    fontWeight: '800',
  },
  barSubLabel: {
    fontSize: 8,
    color: '#9CA3AF',
    marginTop: 1,
  },

  // Dual Row
  dualGraphRow: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  caseMixContainer: {
    marginTop: 10,
  },
  caseMixItem: {
    marginBottom: 9,
  },
  caseMixTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 3,
  },
  caseMixName: {
    fontSize: 10,
    fontWeight: '700',
    color: '#374151',
  },
  caseMixPct: {
    fontSize: 10,
    fontWeight: '800',
    color: '#1B3B22',
  },
  caseMixTrack: {
    height: 6,
    backgroundColor: '#EDF2EE',
    borderRadius: 3,
    overflow: 'hidden',
  },
  caseMixFill: {
    height: '100%',
    borderRadius: 3,
  },

  // Glucose Curve
  glucoseCurveContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 95,
    marginTop: 10,
  },
  glucosePointCol: {
    alignItems: 'center',
    flex: 1,
  },
  glucoseValueText: {
    fontSize: 9,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 2,
  },
  glucoseLineBarTrack: {
    width: 14,
    height: 60,
    backgroundColor: '#EDF2EE',
    borderRadius: 4,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  glucoseLineBarFill: {
    width: '100%',
    borderRadius: 4,
  },
  glucoseWeekLabel: {
    fontSize: 9,
    color: '#6B7280',
    marginTop: 4,
    fontWeight: '600',
  },

  // Roster
  rosterSectionHeader: {
    marginTop: 10,
    marginBottom: 6,
  },
  rosterSubtitle: {
    fontSize: 11,
    color: '#6B7280',
    marginTop: 1,
  },
  filterRow: {
    marginBottom: 12,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 14,
    paddingHorizontal: 12,
    height: 42,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  searchInput: {
    flex: 1,
    fontSize: 12,
    color: '#111827',
    marginLeft: 8,
  },
  filterPillsScroll: {
    flexDirection: 'row',
  },
  filterPill: {
    backgroundColor: '#EDF2EE',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    marginRight: 6,
  },
  filterPillActive: {
    backgroundColor: '#264329',
  },
  filterPillText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#4B5563',
  },
  filterPillTextActive: {
    color: COLORS.white,
    fontWeight: '700',
  },

  // Patient Card
  patientCard: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#1A3020',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  patientCardCriticalBorder: {
    borderLeftWidth: 4,
    borderLeftColor: COLORS.urgent,
  },
  patientCardReviewBorder: {
    borderLeftWidth: 4,
    borderLeftColor: COLORS.orange,
  },
  patientTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  patientAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#E8F5E9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  patientAvatarText: {
    color: '#264329',
    fontSize: 14,
    fontWeight: '800',
  },
  patientNameLine: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  patientName: {
    fontSize: 14,
    fontWeight: '800',
    color: '#1B3B22',
  },
  patientMeta: {
    fontSize: 11,
    color: '#6B7280',
  },
  patientCondition: {
    fontSize: 11,
    color: COLORS.orangeHover,
    fontWeight: '600',
    marginTop: 2,
  },
  criticalBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF2F2',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  criticalBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.urgent,
    marginLeft: 3,
  },
  reviewBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF4EB',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  reviewBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.orangeHover,
    marginLeft: 3,
  },
  compliantBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  compliantBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#059669',
    marginLeft: 3,
  },

  patientMetricsRow: {
    flexDirection: 'row',
    backgroundColor: '#F7FAF7',
    borderRadius: 14,
    padding: 10,
    marginBottom: 10,
  },
  metricItem: {
    flex: 1,
    alignItems: 'center',
  },
  metricLabel: {
    fontSize: 8,
    fontWeight: '800',
    color: '#6B7280',
    letterSpacing: 0.5,
  },
  metricVal: {
    fontSize: 13,
    fontWeight: '800',
    color: '#1B3B22',
    marginTop: 2,
  },
  metricSub: {
    fontSize: 9,
    color: '#9CA3AF',
    marginTop: 1,
  },
  metricTrack: {
    width: '70%',
    height: 4,
    backgroundColor: '#E5E7EB',
    borderRadius: 2,
    overflow: 'hidden',
    marginTop: 4,
  },
  metricFill: {
    height: '100%',
    backgroundColor: '#264329',
    borderRadius: 2,
  },
  prescriptionNoteSnippet: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EDF2EE',
    padding: 7,
    borderRadius: 8,
    marginBottom: 10,
  },
  prescriptionSnippetText: {
    fontSize: 10,
    color: '#374151',
    marginLeft: 5,
    flex: 1,
  },
  patientActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  reviewPlatesBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EBF5EE',
    paddingVertical: 9,
    borderRadius: 12,
  },
  reviewPlatesBtnActive: {
    backgroundColor: '#264329',
  },
  reviewPlatesBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.forest,
    marginLeft: 5,
  },
  reviewPlatesBtnTextActive: {
    color: COLORS.white,
  },
  chatActionBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#EDF2EE',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Modal Sheet
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 36,
    maxHeight: '90%',
  },
  modalDragHandle: {
    width: 38,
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
    borderBottomColor: '#F3F4F6',
  },
  modalPatientName: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1B3B22',
  },
  modalPatientSub: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  modalCloseBtn: {
    padding: 4,
  },

  // Plate Review Box
  plateReviewCard: {
    backgroundColor: '#F9FAF9',
    borderRadius: 16,
    padding: 12,
    marginBottom: 14,
  },
  plateReviewCardTitle: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.orangeHover,
    letterSpacing: 0.6,
  },
  plateFoodName: {
    fontSize: 14,
    fontWeight: '800',
    color: '#1B3B22',
    marginTop: 2,
    marginBottom: 8,
  },
  modalPlateImage: {
    width: '100%',
    height: 180,
    borderRadius: 14,
    marginBottom: 10,
  },
  modalPlateMetaRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 8,
  },
  modalPlatePill: {
    flex: 1,
    backgroundColor: COLORS.white,
    padding: 6,
    borderRadius: 8,
    alignItems: 'center',
  },
  modalPlatePillLabel: {
    fontSize: 8,
    color: '#6B7280',
    fontWeight: '600',
  },
  modalPlatePillVal: {
    fontSize: 11,
    fontWeight: '800',
    color: '#1B3B22',
    marginTop: 1,
  },
  patientNoteCallout: {
    backgroundColor: '#EDF2EE',
    padding: 8,
    borderRadius: 8,
  },
  patientNoteCalloutTitle: {
    fontSize: 9,
    fontWeight: '700',
    color: '#065F46',
  },
  patientNoteCalloutText: {
    fontSize: 11,
    color: '#1B3B22',
    fontStyle: 'italic',
    marginTop: 2,
  },

  noPlatesBox: {
    padding: 24,
    alignItems: 'center',
    backgroundColor: '#F9FAF9',
    borderRadius: 16,
    marginBottom: 14,
  },
  noPlatesTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#374151',
    marginTop: 8,
  },
  noPlatesSub: {
    fontSize: 11,
    color: '#6B7280',
    textAlign: 'center',
    marginTop: 2,
  },

  reviewInputHeading: {
    fontSize: 12,
    fontWeight: '800',
    color: '#1B3B22',
    marginTop: 8,
    marginBottom: 6,
  },
  reviewTextInput: {
    backgroundColor: '#F5F7F5',
    borderRadius: 12,
    padding: 12,
    fontSize: 12,
    color: '#111827',
    textAlignVertical: 'top',
    marginBottom: 10,
  },
  quickPresetRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 14,
  },
  presetChip: {
    backgroundColor: '#EDF2EE',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  presetChipText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#065F46',
  },

  modalSubmitBtn: {
    backgroundColor: '#264329',
    borderRadius: 14,
    paddingVertical: 13,
    alignItems: 'center',
    marginTop: 8,
    shadowColor: '#264329',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  modalSubmitBtnDisabled: {
    opacity: 0.6,
  },
  modalSubmitRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  modalSubmitBtnText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '800',
    marginLeft: 6,
  },

  // Onboard Form
  formFieldLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#6B7280',
    letterSpacing: 0.5,
    marginTop: 10,
    marginBottom: 5,
  },
  formInput: {
    backgroundColor: '#F5F7F5',
    borderRadius: 12,
    padding: 12,
    fontSize: 13,
    color: '#111827',
  },
  genderRow: {
    flexDirection: 'row',
    gap: 6,
  },
  genderChip: {
    flex: 1,
    backgroundColor: '#F5F7F5',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  genderChipActive: {
    backgroundColor: '#264329',
  },
  genderChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#4B5563',
  },
  genderChipTextActive: {
    color: COLORS.white,
  },
  conditionSelectorRow: {
    gap: 6,
  },
  conditionChip: {
    backgroundColor: '#F5F7F5',
    padding: 10,
    borderRadius: 10,
  },
  conditionChipActive: {
    backgroundColor: '#E8F5E9',
    borderWidth: 1.5,
    borderColor: '#264329',
  },
  conditionChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
  },
  conditionChipTextActive: {
    color: '#264329',
    fontWeight: '800',
  },
});
