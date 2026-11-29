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
  useWindowDimensions,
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
  const { width } = useWindowDimensions();
  const isDesktop = width >= 860;

  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState<NutritionistDashboardData>(DEFAULT_NUTRITIONIST_DASHBOARD);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'review_needed' | 'critical' | 'compliant'>('all');
  const [activeTab, setActiveTab] = useState<'overview' | 'patients' | 'reviews' | 'analytics'>('overview');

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
      setReviewRemark(unreviewed.dietitianRemark || 'Optimal portion and macros. Greens and protein on target.');
      setNextGuidance('For dinner: Vegetable Dalia Khichdi with low salt.');
    } else {
      setSelectedPlate(null);
    }
  };

  const handleSubmitReview = async () => {
    if (!selectedPatient || !selectedPlate) return;
    if (!reviewRemark.trim()) {
      Alert.alert('Empty Feedback', 'Please select or type a clinical remark.');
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
      Alert.alert('Feedback Sent', `Your review is now live in ${selectedPatient.name}'s app.`);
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
      Alert.alert('Missing Name', 'Please enter patient name.');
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
      clinicalPrescriptionNotes: `${newCondition} assigned at ${newCalories} kcal.`,
    });

    Alert.alert('Patient Enrolled', `${created.name} is now on Daily Drop Care.`);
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
        <Text style={styles.loadingText}>Loading Clinical Dashboard...</Text>
      </View>
    );
  }

  const quickRemarkChips = [
    'Optimal portion & macros',
    'Increase green leafy fiber',
    'Cooking oil sheen is optimal',
    'High protein meal balance',
    'Sufficient hydration noted',
  ];

  return (
    <View style={styles.container}>
      {/* 1. Top Navbar Header */}
      <View style={styles.topNavbar}>
        {/* Left: Brand Logo Wordmark + Portal Badge */}
        <View style={styles.navLeft}>
          <View style={styles.brandWordmarkCol}>
            <Text style={styles.navBrandText}>Daily<Text style={styles.navBrandOrange}> Drop</Text></Text>
          </View>
          <View style={styles.portalTagPill}>
            <View style={styles.onlineDot} />
            <Text style={styles.portalTagText}>CLINICAL PORTAL</Text>
          </View>
        </View>

        {/* Center: Active Patient Case Selector */}
        <View style={styles.navCenter}>
          <View style={styles.caseSelectorPill}>
            <Text style={styles.caseSelectorText}>Case: Priya Sharma (Month 2 of 6)</Text>
          </View>
        </View>

        {/* Right: Actions & Profile */}
        <View style={styles.navRight}>
          <TouchableOpacity
            style={styles.onboardNavBtn}
            onPress={() => setOnboardModalVisible(true)}
            activeOpacity={0.8}
          >
            <Text style={styles.onboardNavBtnText}>+ Onboard Patient</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.switchAppNavBtn}
            onPress={onSwitchToPatientApp}
            activeOpacity={0.8}
          >
            <Text style={styles.switchAppNavBtnText}>Patient App View</Text>
          </TouchableOpacity>

          {/* Clinician Profile */}
          <View style={styles.clinicianPill}>
            <View style={styles.clinicianAvatar}>
              <Text style={styles.clinicianAvatarText}>S</Text>
            </View>
            <View style={styles.clinicianInfoCol}>
              <Text style={styles.clinicianName}>Dr. Shalini (Clinical RD)</Text>
              <Text style={styles.clinicianRole}>Lead Clinical Nutritionist</Text>
            </View>
          </View>

          <TouchableOpacity style={styles.logoutNavBtn} onPress={onLogout} activeOpacity={0.7}>
            <Text style={styles.logoutNavBtnText}>Sign Out</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* 2. Main Body: Sidebar (on Desktop) + Content Canvas */}
      <View style={styles.mainBodyRow}>
        {/* Left Sidebar (Visible on Desktop / Tablets) */}
        {isDesktop && (
          <View style={styles.sidebar}>
            <Text style={styles.sidebarSectionHeading}>CLINICAL NAVIGATION</Text>

            <TouchableOpacity
              style={[styles.sidebarItem, activeTab === 'overview' && styles.sidebarItemActive]}
              onPress={() => setActiveTab('overview')}
            >
              <Text style={[styles.sidebarItemText, activeTab === 'overview' && styles.sidebarItemTextActive]}>
                Analytics & Graphs
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.sidebarItem, activeTab === 'patients' && styles.sidebarItemActive]}
              onPress={() => setActiveTab('patients')}
            >
              <Text style={[styles.sidebarItemText, activeTab === 'patients' && styles.sidebarItemTextActive]}>
                Patient Roster
              </Text>
              <View style={styles.sidebarBadge}>
                <Text style={styles.sidebarBadgeText}>{dashboardData.patients.length}</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.sidebarItem, activeTab === 'reviews' && styles.sidebarItemActive]}
              onPress={() => setActiveTab('reviews')}
            >
              <Text style={[styles.sidebarItemText, activeTab === 'reviews' && styles.sidebarItemTextActive]}>
                Plate Reviews
              </Text>
              {reviewNeededCount > 0 && (
                <View style={[styles.sidebarBadge, { backgroundColor: COLORS.orange }]}>
                  <Text style={[styles.sidebarBadgeText, { color: COLORS.white }]}>{reviewNeededCount}</Text>
                </View>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.sidebarItem, activeTab === 'analytics' && styles.sidebarItemActive]}
              onPress={() => setActiveTab('analytics')}
            >
              <Text style={[styles.sidebarItemText, activeTab === 'analytics' && styles.sidebarItemTextActive]}>
                Diets & Protocols
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Content Canvas */}
        <ScrollView style={styles.contentCanvas} contentContainerStyle={styles.canvasScrollContent}>
          {/* Hero Greeting Bar */}
          <View style={styles.heroCard}>
            <View style={styles.heroLeft}>
              <View style={styles.hubBadge}>
                <Text style={styles.hubBadgeText}>DAILY DROP CLINICAL PRACTICE HUB</Text>
              </View>
              <Text style={styles.heroTitle}>Welcome, Dr. Shalini (Clinical RD)</Text>
              <Text style={styles.heroSub}>
                Live patient adherence monitoring, clinical plate reviews & macro adjustments.
              </Text>
            </View>

            <View style={styles.shiftBadge}>
              <Text style={styles.shiftBadgeText}>Shift: 10:00 AM – 07:00 PM</Text>
            </View>
          </View>

          {/* 4 Clean Metric Cards (Short text, big numbers, clean status) */}
          <View style={styles.kpiRow}>
            {/* Active Patients */}
            <View style={styles.kpiCard}>
              <Text style={styles.kpiLabel}>ACTIVE PATIENTS</Text>
              <Text style={styles.kpiValue}>{dashboardData.nutritionist.totalActivePatients}</Text>
              <Text style={[styles.kpiSub, { color: '#059669' }]}>+3 enrolled this week</Text>
            </View>

            {/* Meal Photos Logged */}
            <View style={[styles.kpiCard, reviewNeededCount > 0 && styles.kpiCardAlert]}>
              <Text style={[styles.kpiLabel, reviewNeededCount > 0 && { color: COLORS.orangeHover }]}>
                PLATES TO REVIEW
              </Text>
              <Text style={[styles.kpiValue, reviewNeededCount > 0 && { color: COLORS.orangeHover }]}>
                {reviewNeededCount}
              </Text>
              <Text style={[styles.kpiSub, { color: COLORS.orange }]}>Awaiting clinical feedback</Text>
            </View>

            {/* Avg. Adherence */}
            <View style={styles.kpiCard}>
              <Text style={styles.kpiLabel}>AVG. ADHERENCE</Text>
              <Text style={styles.kpiValue}>{dashboardData.nutritionist.todayAdherenceRate}%</Text>
              <Text style={[styles.kpiSub, { color: '#059669' }]}>Above 85% target</Text>
            </View>

            {/* Consultation Mode */}
            <View style={styles.kpiCard}>
              <Text style={styles.kpiLabel}>CONSULTATION STATUS</Text>
              <Text style={[styles.kpiValue, { fontSize: 20, marginTop: 4 }]}>Active Online</Text>
              <Text style={styles.kpiSub}>Daily Drop Certified</Text>
            </View>
          </View>

          {/* CLINICAL ANALYTICS & VISUAL CHARTS */}
          <Text style={styles.sectionTitle}>Clinical Adherence & Biometric Analytics</Text>

          {/* Graph 1: 7-Day Patient Compliance Bar Chart */}
          <View style={styles.graphCard}>
            <View style={styles.graphHeader}>
              <View>
                <Text style={styles.graphTitle}>7-Day Patient Meal Adherence Rate</Text>
                <Text style={styles.graphSubtitle}>Percentage of prescribed clinical meals logged and consumed on schedule</Text>
              </View>
              <View style={styles.graphBadge}>
                <Text style={styles.graphBadgeText}>Cohort Avg: 89.6%</Text>
              </View>
            </View>

            {/* Benchmark Target Reference Line & Big Bars */}
            <View style={styles.chartWrapper}>
              <View style={styles.benchmarkLine}>
                <View style={styles.benchmarkDashed} />
                <Text style={styles.benchmarkLabel}>85% Target Adherence</Text>
              </View>

              <View style={styles.barChartRow}>
                {dashboardData.weeklyCompliance.map((item) => {
                  const isPeak = item.rate >= 92;
                  return (
                    <View key={item.day} style={styles.barCol}>
                      <Text style={styles.barRateLabel}>{item.rate}%</Text>
                      <View style={styles.barTrack}>
                        <View
                          style={[
                            styles.barFill,
                            {
                              height: `${item.rate}%`,
                              backgroundColor: isPeak ? '#1E3A24' : '#2D6A4F',
                            },
                          ]}
                        />
                      </View>
                      <Text style={[styles.barDayText, isPeak && styles.barDayTextPeak]}>{item.day}</Text>
                      <Text style={styles.barMealCountText}>{item.mealsLogged} meals</Text>
                    </View>
                  );
                })}
              </View>
            </View>
          </View>

          {/* Graph 2 & 3: Protocol Case Mix + Fasting Glucose Trends */}
          <View style={styles.dualChartsRow}>
            {/* Protocol Distribution Horizontal Bars */}
            <View style={[styles.graphCard, { flex: 1 }]}>
              <View style={styles.graphHeader}>
                <View>
                  <Text style={styles.graphTitle}>Active Protocol Distribution</Text>
                  <Text style={styles.graphSubtitle}>Enrolled patient cohorts across medical programs</Text>
                </View>
              </View>

              <View style={styles.protocolList}>
                {dashboardData.conditionDistribution.map((item) => (
                  <View key={item.condition} style={styles.protocolItem}>
                    <View style={styles.protocolTopRow}>
                      <Text style={styles.protocolName}>{item.condition}</Text>
                      <Text style={styles.protocolPct}>{item.percentage}% ({item.patientCount} patients)</Text>
                    </View>
                    <View style={styles.protocolTrack}>
                      <View
                        style={[
                          styles.protocolFill,
                          { width: `${item.percentage}%`, backgroundColor: item.color },
                        ]}
                      />
                    </View>
                  </View>
                ))}
              </View>
            </View>

            {/* 6-Week Fasting Glucose Curve */}
            <View style={[styles.graphCard, { flex: 1 }]}>
              <View style={styles.graphHeader}>
                <View>
                  <Text style={styles.graphTitle}>6-Week Fasting Blood Glucose Trend</Text>
                  <Text style={styles.graphSubtitle}>Average glycemic reduction across enrolled cohort</Text>
                </View>
                <View style={[styles.graphBadge, { backgroundColor: '#ECFDF5' }]}>
                  <Text style={[styles.graphBadgeText, { color: '#059669' }]}>-34 mg/dL Target Reached</Text>
                </View>
              </View>

              <View style={styles.glucoseChartWrapper}>
                <View style={styles.glucoseTargetLine}>
                  <View style={styles.glucoseTargetDashed} />
                  <Text style={styles.glucoseTargetLabel}>110 mg/dL Normal Target</Text>
                </View>

                <View style={styles.glucoseChartRow}>
                  {dashboardData.glucoseTrends.map((g, idx) => {
                    const normalizedHeight = Math.min(100, Math.max(30, Math.round(((g.avgGlucose - 80) / 70) * 100)));
                    const isTarget = g.avgGlucose <= 110;
                    const deltaLabel = idx === 0 ? 'Baseline' : `-${142 - g.avgGlucose}`;

                    return (
                      <View key={g.week} style={styles.glucoseCol}>
                        <Text style={[styles.glucoseValueText, isTarget && styles.glucoseTargetValueText]}>
                          {g.avgGlucose}
                        </Text>
                        <Text style={styles.glucoseUnitText}>mg/dL</Text>
                        <View style={styles.glucoseBarTrack}>
                          <View
                            style={[
                              styles.glucoseBarFill,
                              {
                                height: `${normalizedHeight}%`,
                                backgroundColor: isTarget ? '#059669' : idx < 2 ? '#EA580C' : '#D97706',
                              },
                            ]}
                          />
                        </View>
                        <Text style={styles.glucoseWeekText}>{g.week}</Text>
                        <View style={[styles.glucoseDeltaBadge, isTarget && styles.glucoseDeltaBadgeTarget]}>
                          <Text style={[styles.glucoseDeltaText, isTarget && styles.glucoseDeltaTextTarget]}>
                            {deltaLabel}
                          </Text>
                        </View>
                      </View>
                    );
                  })}
                </View>
              </View>
            </View>
          </View>

          {/* LIVE PATIENT ROSTER COMMAND CENTER */}
          <View style={styles.rosterHeaderRow}>
            <View>
              <Text style={styles.sectionTitle}>Active Patient Roster & Plate Logs</Text>
              <Text style={styles.sectionSubtitle}>
                Real-time tracking of patient meals, glycemic vitals & verified food plates
              </Text>
            </View>
          </View>

          {/* Search & Filter Pills */}
          <View style={styles.controlsRow}>
            <View style={styles.searchBox}>
              <Ionicons name="search" size={16} color={COLORS.muted} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search patient name or protocol..."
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

            <View style={styles.filterPillsRow}>
              {[
                { id: 'all', label: `All (${dashboardData.patients.length})` },
                { id: 'review_needed', label: `Review Needed (${reviewNeededCount})` },
                { id: 'critical', label: `Attention (${criticalCount})` },
                { id: 'compliant', label: 'Compliant' },
              ].map((f) => {
                const active = statusFilter === f.id;
                return (
                  <TouchableOpacity
                    key={f.id}
                    style={[styles.filterPill, active && styles.filterPillActive]}
                    onPress={() => setStatusFilter(f.id as any)}
                  >
                    <Text style={[styles.filterPillText, active && styles.filterPillTextActive]}>
                      {f.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Patients Grid */}
          <View style={styles.patientGrid}>
            {filteredPatients.map((patient) => {
              const hasUnreviewedPlates = patient.todayPlates.some((pl) => !pl.reviewed);
              const isCritical = patient.status === 'critical';

              return (
                <View
                  key={patient.id}
                  style={[
                    styles.patientCard,
                    isCritical && styles.patientCardCritical,
                    hasUnreviewedPlates && styles.patientCardAlert,
                  ]}
                >
                  <View style={styles.patientTop}>
                    <View style={styles.patientAvatarCircle}>
                      <Text style={styles.patientAvatarInitials}>
                        {patient.name
                          .split(' ')
                          .map((n) => n[0])
                          .join('')}
                      </Text>
                    </View>

                    <View style={{ flex: 1, marginLeft: 10 }}>
                      <Text style={styles.patientCardName}>{patient.name}</Text>
                      <Text style={styles.patientCardCondition}>{patient.condition}</Text>
                      <Text style={styles.patientCardMeta}>
                        {patient.age} yrs • {patient.gender} • {patient.planDuration}
                      </Text>
                    </View>

                    <View
                      style={[
                        styles.statusPill,
                        isCritical
                          ? styles.statusPillCritical
                          : hasUnreviewedPlates
                          ? styles.statusPillReview
                          : styles.statusPillCompliant,
                      ]}
                    >
                      <Text
                        style={[
                          styles.statusPillText,
                          isCritical
                            ? styles.statusPillTextCritical
                            : hasUnreviewedPlates
                            ? styles.statusPillTextReview
                            : styles.statusPillTextCompliant,
                        ]}
                      >
                        {isCritical ? 'Attention Needed' : hasUnreviewedPlates ? 'Review Needed' : 'Compliant'}
                      </Text>
                    </View>
                  </View>

                  {/* Meals Progress Bar */}
                  <View style={styles.patientProgressSection}>
                    <View style={styles.progressLabelRow}>
                      <Text style={styles.progressLabel}>Today's Meals Logged</Text>
                      <Text style={styles.progressFraction}>
                        {patient.mealsCompleted} of {patient.totalMeals} Meals ({patient.complianceRate}%)
                      </Text>
                    </View>
                    <View style={styles.progressBarTrack}>
                      <View
                        style={[
                          styles.progressBarFill,
                          {
                            width: `${(patient.mealsCompleted / patient.totalMeals) * 100}%`,
                            backgroundColor: isCritical
                              ? COLORS.urgent
                              : patient.mealsCompleted === patient.totalMeals
                              ? '#059669'
                              : COLORS.forest,
                          },
                        ]}
                      />
                    </View>
                  </View>

                  {/* Vitals Summary Strip */}
                  <View style={styles.vitalsStrip}>
                    {patient.vitals?.fastingGlucoseMgDl && (
                      <View style={styles.vitalItem}>
                        <Text style={styles.vitalLabel}>Fasting Glucose</Text>
                        <Text style={[styles.vitalVal, patient.vitals.fastingGlucoseMgDl > 130 && { color: COLORS.urgent }]}>
                          {patient.vitals.fastingGlucoseMgDl} mg/dL
                        </Text>
                      </View>
                    )}
                    {patient.vitals?.currentWeightKg && (
                      <View style={styles.vitalItem}>
                        <Text style={styles.vitalLabel}>Weight</Text>
                        <Text style={styles.vitalVal}>{patient.vitals.currentWeightKg} kg</Text>
                      </View>
                    )}
                    <View style={styles.vitalItem}>
                      <Text style={styles.vitalLabel}>Last Logged</Text>
                      <Text style={styles.vitalVal}>{patient.lastLoggedAt}</Text>
                    </View>
                  </View>

                  {/* Action Bar */}
                  <View style={styles.patientActionRow}>
                    {patient.todayPlates.length > 0 ? (
                      <TouchableOpacity
                        style={styles.reviewPlateBtn}
                        onPress={() => handleOpenReview(patient)}
                        activeOpacity={0.8}
                      >
                        <Ionicons name="camera-outline" size={14} color={COLORS.white} />
                        <Text style={styles.reviewPlateBtnText}>Review Uploaded Plate</Text>
                      </TouchableOpacity>
                    ) : (
                      <TouchableOpacity
                        style={styles.viewPlanBtn}
                        onPress={() => handleOpenReview(patient)}
                        activeOpacity={0.8}
                      >
                        <Ionicons name="nutrition-outline" size={14} color={COLORS.forest} />
                        <Text style={styles.viewPlanBtnText}>Prescribe Meal</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              );
            })}
          </View>
        </ScrollView>
      </View>

      {/* 3. Interactive Plate Review Modal Drawer */}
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
              <>
                <View style={styles.modalHeader}>
                  <View>
                    <Text style={styles.modalPatientName}>
                      {selectedPatient.name} • {selectedPlate?.slotTitle || "Today's Plate"}
                    </Text>
                    <Text style={styles.modalCondition}>{selectedPatient.condition}</Text>
                  </View>
                  <TouchableOpacity onPress={() => setSelectedPatient(null)}>
                    <Ionicons name="close-circle" size={26} color={COLORS.muted} />
                  </TouchableOpacity>
                </View>

                <ScrollView showsVerticalScrollIndicator={false}>
                  {/* Plate Image */}
                  {selectedPlate?.imageUri ? (
                    <Image source={{ uri: selectedPlate.imageUri }} style={styles.plateImagePreview} />
                  ) : (
                    <View style={styles.placeholderPlate}>
                      <Ionicons name="restaurant" size={36} color={COLORS.muted} />
                      <Text style={styles.placeholderPlateText}>No photo submitted for this meal yet</Text>
                    </View>
                  )}

                  {/* Dish & Nutritional Details */}
                  <View style={styles.plateDetailsCard}>
                    <Text style={styles.plateDishName}>
                      {selectedPlate?.foodName || 'Prescribed Clinical Meal'}
                    </Text>

                    <View style={styles.plateChipsRow}>
                      <View style={styles.plateChip}>
                        <Text style={styles.plateChipText}>
                          Portion: {selectedPlate?.consumedPercentage || 100}%
                        </Text>
                      </View>
                      <View style={styles.plateChip}>
                        <Text style={styles.plateChipText}>
                          Oil: {selectedPlate?.cookingOil || 'Mustard'}
                        </Text>
                      </View>
                      <View style={styles.plateChip}>
                        <Text style={styles.plateChipText}>
                          Salt: {selectedPlate?.saltLevel || 'Low'}
                        </Text>
                      </View>
                    </View>

                    {selectedPlate?.patientNote ? (
                      <View style={styles.patientNoteBox}>
                        <Text style={styles.patientNoteLabel}>Patient Note</Text>
                        <Text style={styles.patientNoteText}>{selectedPlate.patientNote}</Text>
                      </View>
                    ) : null}
                  </View>

                  {/* Quick Remark Emojis */}
                  <Text style={styles.inputSectionHeading}>CLINICAL FEEDBACK OPTIONS</Text>
                  <View style={styles.quickChipsRow}>
                    {quickRemarkChips.map((chip) => (
                      <TouchableOpacity
                        key={chip}
                        style={styles.quickChipBtn}
                        onPress={() => setReviewRemark(chip)}
                      >
                        <Text style={styles.quickChipText}>{chip}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  {/* Clinical Remarks Input */}
                  <TextInput
                    style={styles.remarkInput}
                    placeholder="Type clinical review for patient..."
                    placeholderTextColor={COLORS.subtle}
                    value={reviewRemark}
                    onChangeText={setReviewRemark}
                    multiline
                  />

                  {/* Next Meal Guidance */}
                  <Text style={[styles.inputSectionHeading, { marginTop: 14 }]}>
                    NEXT MEAL PRESCRIPTION
                  </Text>
                  <TextInput
                    style={styles.guidanceInput}
                    placeholder="e.g. Dinner: Vegetable Dalia Khichdi with low salt."
                    placeholderTextColor={COLORS.subtle}
                    value={nextGuidance}
                    onChangeText={setNextGuidance}
                  />

                  <TouchableOpacity
                    style={[styles.submitReviewBtn, submittingReview && { opacity: 0.7 }]}
                    onPress={handleSubmitReview}
                    disabled={submittingReview}
                    activeOpacity={0.85}
                  >
                    {submittingReview ? (
                      <ActivityIndicator color={COLORS.white} size="small" />
                    ) : (
                      <>
                        <Ionicons name="paper-plane-outline" size={16} color={COLORS.white} style={{ marginRight: 6 }} />
                        <Text style={styles.submitReviewBtnText}>Send Feedback to Patient App</Text>
                      </>
                    )}
                  </TouchableOpacity>
                </ScrollView>
              </>
            )}
          </View>
        </View>
      </Modal>

      {/* 4. Onboard New Patient Modal */}
      <Modal
        visible={onboardModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setOnboardModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalDragHandle} />

            <View style={styles.modalHeader}>
              <Text style={styles.modalPatientName}>Onboard New Patient</Text>
              <TouchableOpacity onPress={() => setOnboardModalVisible(false)}>
                <Ionicons name="close-circle" size={26} color={COLORS.muted} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.inputSectionHeading}>PATIENT FULL NAME</Text>
              <TextInput
                style={styles.textInput}
                placeholder="e.g. Rohan Mehra"
                placeholderTextColor={COLORS.subtle}
                value={newName}
                onChangeText={setNewName}
              />

              <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.inputSectionHeading}>AGE</Text>
                  <TextInput
                    style={styles.textInput}
                    placeholder="34"
                    placeholderTextColor={COLORS.subtle}
                    keyboardType="numeric"
                    value={newAge}
                    onChangeText={setNewAge}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.inputSectionHeading}>GENDER</Text>
                  <TextInput
                    style={styles.textInput}
                    placeholder="Female / Male"
                    placeholderTextColor={COLORS.subtle}
                    value={newGender}
                    onChangeText={setNewGender}
                  />
                </View>
              </View>

              <Text style={[styles.inputSectionHeading, { marginTop: 12 }]}>CLINICAL PROTOCOL</Text>
              <TextInput
                style={styles.textInput}
                placeholder="e.g. Diabetic Glycemic Protocol"
                placeholderTextColor={COLORS.subtle}
                value={newCondition}
                onChangeText={setNewCondition}
              />

              <Text style={[styles.inputSectionHeading, { marginTop: 12 }]}>DAILY CALORIE TARGET</Text>
              <TextInput
                style={styles.textInput}
                placeholder="1450"
                placeholderTextColor={COLORS.subtle}
                keyboardType="numeric"
                value={newCalories}
                onChangeText={setNewCalories}
              />

              <TouchableOpacity
                style={[styles.submitReviewBtn, { marginTop: 20 }]}
                onPress={handleOnboardSubmit}
                activeOpacity={0.85}
              >
                <Text style={styles.submitReviewBtnText}>Enroll Patient in Care</Text>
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
    backgroundColor: '#F7F9F6',
  },
  centerContainer: {
    flex: 1,
    backgroundColor: '#F7F9F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: COLORS.forest,
    fontWeight: '700',
  },

  // 1. Top Navbar
  topNavbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 3,
  },
  navLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  brandWordmarkCol: {
    justifyContent: 'center',
  },
  navBrandText: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.forest,
    letterSpacing: -0.5,
  },
  navBrandOrange: {
    color: '#ED8533',
  },
  navBrandLogo: {
    width: 130,
    height: 34,
  },
  portalTagPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EBF5EE',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    marginLeft: 10,
  },
  onlineDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#16A34A',
    marginRight: 6,
  },
  portalTagText: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.forest,
    letterSpacing: 0.6,
  },
  navCenter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  caseSelectorPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  caseSelectorText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#111827',
    marginLeft: 6,
  },
  navRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  onboardNavBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ED8533',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 14,
  },
  onboardNavBtnText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#FFFFFF',
    marginLeft: 4,
  },
  switchAppNavBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EBF5EE',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#C3E0CC',
  },
  switchAppNavBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.forest,
    marginLeft: 4,
  },
  clinicianPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 14,
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  clinicianAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.forest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clinicianAvatarText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  clinicianInfoCol: {
    marginLeft: 8,
  },
  clinicianName: {
    fontSize: 12,
    fontWeight: '800',
    color: '#111827',
  },
  clinicianRole: {
    fontSize: 9,
    color: '#6B7280',
  },
  logoutNavBtn: {
    padding: 4,
  },
  logoutNavBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: '#F3F4F6',
  },

  // 2. Main Body: Sidebar + Canvas
  mainBodyRow: {
    flex: 1,
    flexDirection: 'row',
  },
  sidebar: {
    width: 220,
    backgroundColor: '#FFFFFF',
    borderRightWidth: 1,
    borderRightColor: '#E5E7EB',
    paddingVertical: 20,
    paddingHorizontal: 12,
  },
  sidebarSectionHeading: {
    fontSize: 10,
    fontWeight: '800',
    color: '#9CA3AF',
    letterSpacing: 0.8,
    marginBottom: 12,
    paddingHorizontal: 8,
  },
  sidebarItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 10,
    marginBottom: 4,
  },
  sidebarItemActive: {
    backgroundColor: COLORS.forest,
  },
  sidebarItemText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#374151',
    marginLeft: 8,
    flex: 1,
  },
  sidebarItemTextActive: {
    color: '#FFFFFF',
  },
  sidebarBadge: {
    backgroundColor: '#E5E7EB',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  sidebarBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#374151',
  },

  contentCanvas: {
    flex: 1,
  },
  canvasScrollContent: {
    padding: 20,
    paddingBottom: 40,
  },

  // Hero Card
  heroCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 18,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  heroLeft: {
    flex: 1,
  },
  hubBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#EBF5EE',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginBottom: 6,
  },
  hubBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.forest,
  },
  heroTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#111827',
  },
  heroSub: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 3,
  },
  heroOnboardBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ED8533',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
  },
  heroOnboardBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#FFFFFF',
    marginLeft: 6,
  },
  shiftBadge: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  shiftBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#4B5563',
  },

  // KPI Row
  kpiRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  kpiCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  kpiCardAlert: {
    borderColor: '#FDBA74',
    backgroundColor: '#FFFBF5',
  },
  kpiHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  kpiLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#6B7280',
    letterSpacing: 0.6,
  },
  kpiIconWrap: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  kpiValue: {
    fontSize: 26,
    fontWeight: '800',
    color: '#111827',
  },
  kpiSub: {
    fontSize: 11,
    color: '#6B7280',
    marginTop: 4,
    fontWeight: '500',
  },

  // Graphs Section
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 4,
  },
  sectionSubtitle: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 14,
  },
  graphCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  graphHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  graphTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#111827',
  },
  graphSubtitle: {
    fontSize: 11,
    color: '#6B7280',
    marginTop: 2,
  },
  graphBadge: {
    backgroundColor: '#EBF5EE',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  graphBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.forest,
  },

  // Bar Chart Container & Benchmark Line
  chartWrapper: {
    position: 'relative',
    marginTop: 8,
  },
  benchmarkLine: {
    position: 'absolute',
    top: '18%',
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 1,
    pointerEvents: 'none',
  },
  benchmarkDashed: {
    flex: 1,
    height: 1,
    backgroundColor: '#CBD5E1',
    borderStyle: 'dashed',
    borderWidth: 1,
    borderColor: '#94A3B8',
  },
  benchmarkLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#64748B',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginLeft: 8,
  },
  barChartRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 200,
    paddingTop: 16,
  },
  barCol: {
    flex: 1,
    alignItems: 'center',
    height: '100%',
    justifyContent: 'flex-end',
    maxWidth: 80,
  },
  barRateLabel: {
    fontSize: 12,
    fontWeight: '800',
    color: '#1E3A24',
    marginBottom: 6,
  },
  barTrack: {
    width: 36,
    flex: 1,
    backgroundColor: '#F1F5F9',
    borderRadius: 8,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barFill: {
    width: '100%',
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
  },
  barDayText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#334155',
    marginTop: 8,
  },
  barDayTextPeak: {
    color: '#1E3A24',
    fontWeight: '800',
  },
  barMealCountText: {
    fontSize: 10,
    color: '#64748B',
    marginTop: 2,
  },

  // Dual Charts
  dualChartsRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 20,
  },
  protocolList: {
    gap: 14,
    marginTop: 8,
  },
  protocolItem: {},
  protocolTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  protocolName: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
  },
  protocolPct: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
  },
  protocolTrack: {
    height: 10,
    backgroundColor: '#F1F5F9',
    borderRadius: 5,
    overflow: 'hidden',
  },
  protocolFill: {
    height: '100%',
    borderRadius: 5,
  },

  // Fasting Glucose Stepped Trend Chart
  glucoseChartWrapper: {
    position: 'relative',
    marginTop: 8,
  },
  glucoseTargetLine: {
    position: 'absolute',
    top: '46%',
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 1,
    pointerEvents: 'none',
  },
  glucoseTargetDashed: {
    flex: 1,
    height: 1,
    backgroundColor: '#A7F3D0',
    borderStyle: 'dashed',
    borderWidth: 1,
    borderColor: '#6EE7B7',
  },
  glucoseTargetLabel: {
    fontSize: 9,
    fontWeight: '700',
    color: '#059669',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#A7F3D0',
    marginLeft: 6,
  },
  glucoseChartRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 190,
    paddingTop: 16,
  },
  glucoseCol: {
    alignItems: 'center',
    height: '100%',
    justifyContent: 'flex-end',
    flex: 1,
    maxWidth: 70,
  },
  glucoseValueText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0F172A',
  },
  glucoseUnitText: {
    fontSize: 9,
    color: '#64748B',
    marginBottom: 4,
  },
  glucoseTargetValueText: {
    color: '#059669',
    fontWeight: '800',
  },
  glucoseBarTrack: {
    width: 28,
    flex: 1,
    backgroundColor: '#F1F5F9',
    borderRadius: 6,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  glucoseBarFill: {
    width: '100%',
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
  },
  glucoseWeekText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#334155',
    marginTop: 6,
  },
  glucoseDeltaBadge: {
    marginTop: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: '#F1F5F9',
  },
  glucoseDeltaBadgeTarget: {
    backgroundColor: '#ECFDF5',
  },
  glucoseDeltaText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#64748B',
  },
  glucoseDeltaTextTarget: {
    color: '#059669',
  },

  // Patient Roster Controls
  rosterHeaderRow: {
    marginTop: 8,
    marginBottom: 12,
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
    gap: 12,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 40,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: '#111827',
    marginLeft: 8,
  },
  filterPillsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  filterPill: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  filterPillActive: {
    backgroundColor: COLORS.forest,
    borderColor: COLORS.forest,
  },
  filterPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#4B5563',
  },
  filterPillTextActive: {
    color: '#FFFFFF',
  },

  // Patient Cards
  patientGrid: {
    gap: 12,
  },
  patientCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  patientCardCritical: {
    borderColor: '#FECACA',
    backgroundColor: '#FEF2F2',
  },
  patientCardAlert: {
    borderColor: '#FED7AA',
    backgroundColor: '#FFFBF5',
  },
  patientTop: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  patientAvatarCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.forest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  patientAvatarInitials: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  patientCardName: {
    fontSize: 15,
    fontWeight: '800',
    color: '#111827',
  },
  patientCardCondition: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.forest,
    marginTop: 1,
  },
  patientCardMeta: {
    fontSize: 11,
    color: '#6B7280',
    marginTop: 2,
  },
  statusPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  statusPillCompliant: {
    backgroundColor: '#F0FDF4',
  },
  statusPillReview: {
    backgroundColor: '#FFF4EB',
  },
  statusPillCritical: {
    backgroundColor: '#FEF2F2',
  },
  statusPillText: {
    fontSize: 11,
    fontWeight: '800',
  },
  statusPillTextCompliant: {
    color: '#16A34A',
  },
  statusPillTextReview: {
    color: '#EA580C',
  },
  statusPillTextCritical: {
    color: '#DC2626',
  },

  // Progress Section
  patientProgressSection: {
    marginTop: 12,
  },
  progressLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  progressLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#4B5563',
  },
  progressFraction: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.forest,
  },
  progressBarTrack: {
    height: 7,
    backgroundColor: '#F3F4F6',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 4,
  },

  // Vitals Strip
  vitalsStrip: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#F9FAFB',
    borderRadius: 10,
    padding: 10,
    marginTop: 12,
  },
  vitalItem: {},
  vitalLabel: {
    fontSize: 10,
    color: '#6B7280',
  },
  vitalVal: {
    fontSize: 12,
    fontWeight: '800',
    color: '#111827',
    marginTop: 1,
  },

  // Action Row
  patientActionRow: {
    marginTop: 12,
  },
  reviewPlateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ED8533',
    paddingVertical: 10,
    borderRadius: 12,
  },
  reviewPlateBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#FFFFFF',
    marginLeft: 6,
  },
  viewPlanBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EBF5EE',
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#C3E0CC',
  },
  viewPlanBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.forest,
    marginLeft: 6,
  },

  // Modal Sheet
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    maxHeight: '90%',
  },
  modalDragHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#D1D5DB',
    alignSelf: 'center',
    marginBottom: 16,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  modalPatientName: {
    fontSize: 18,
    fontWeight: '800',
    color: '#111827',
  },
  modalCondition: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  plateImagePreview: {
    width: '100%',
    height: 220,
    borderRadius: 16,
    marginBottom: 14,
  },
  placeholderPlate: {
    width: '100%',
    height: 140,
    backgroundColor: '#F3F4F6',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  placeholderPlateText: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 6,
  },
  plateDetailsCard: {
    backgroundColor: '#F9FAFB',
    borderRadius: 14,
    padding: 14,
    marginBottom: 16,
  },
  plateDishName: {
    fontSize: 15,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 8,
  },
  plateChipsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  plateChip: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  plateChipText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#374151',
  },
  patientNoteBox: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  patientNoteLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#6B7280',
  },
  patientNoteText: {
    fontSize: 12,
    color: '#1F2937',
    marginTop: 2,
  },
  inputSectionHeading: {
    fontSize: 10,
    fontWeight: '800',
    color: '#6B7280',
    letterSpacing: 0.8,
    marginBottom: 6,
  },
  quickChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 10,
  },
  quickChipBtn: {
    backgroundColor: '#EBF5EE',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#C3E0CC',
  },
  quickChipText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.forest,
  },
  remarkInput: {
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    padding: 12,
    fontSize: 13,
    color: '#111827',
    minHeight: 70,
    textAlignVertical: 'top',
  },
  guidanceInput: {
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    padding: 12,
    fontSize: 13,
    color: '#111827',
    height: 44,
  },
  submitReviewBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ED8533',
    height: 48,
    borderRadius: 14,
    marginTop: 16,
  },
  submitReviewBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  textInput: {
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    padding: 12,
    fontSize: 13,
    color: '#111827',
  },
});
