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
      setReviewRemark(unreviewed.dietitianRemark || 'Excellent plate balance! Greens and protein on target 🌟');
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
      Alert.alert('Feedback Sent! 🩺', `Your review is now live in ${selectedPatient.name}'s app.`);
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

    Alert.alert('Patient Enrolled! 🎉', `${created.name} is now on Daily Drop Care.`);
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
    '🌟 Great balance!',
    '🥗 Add more greens',
    '🫒 Perfect light oil',
    '💪 Boost protein',
    '🥛 Hydrate more',
  ];

  return (
    <View style={styles.container}>
      {/* 1. Top Navbar Header */}
      <View style={styles.topNavbar}>
        {/* Left: Brand Logo + Portal Badge */}
        <View style={styles.navLeft}>
          <Image
            source={require('../../assets/daily_drop_logo.png')}
            style={styles.navBrandLogo}
            resizeMode="contain"
          />
          <View style={styles.portalTagPill}>
            <View style={styles.onlineDot} />
            <Text style={styles.portalTagText}>CLINICAL PORTAL 🩺</Text>
          </View>
        </View>

        {/* Center: Active Patient Case Selector */}
        <View style={styles.navCenter}>
          <View style={styles.caseSelectorPill}>
            <Ionicons name="person-circle-outline" size={16} color={COLORS.forest} />
            <Text style={styles.caseSelectorText}>Case: Priya Sharma (6M) 🌿</Text>
            <Ionicons name="chevron-down" size={14} color={COLORS.muted} style={{ marginLeft: 4 }} />
          </View>
        </View>

        {/* Right: Actions & Profile */}
        <View style={styles.navRight}>
          <TouchableOpacity
            style={styles.onboardNavBtn}
            onPress={() => setOnboardModalVisible(true)}
            activeOpacity={0.8}
          >
            <Ionicons name="person-add" size={14} color={COLORS.white} />
            <Text style={styles.onboardNavBtnText}>+ Onboard 🚀</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.switchAppNavBtn}
            onPress={onSwitchToPatientApp}
            activeOpacity={0.8}
          >
            <Ionicons name="phone-portrait-outline" size={14} color={COLORS.forest} />
            <Text style={styles.switchAppNavBtnText}>Patient App 📱</Text>
          </TouchableOpacity>

          {/* Clinician Profile */}
          <View style={styles.clinicianPill}>
            <View style={styles.clinicianAvatar}>
              <Text style={styles.clinicianAvatarText}>S</Text>
            </View>
            <View style={styles.clinicianInfoCol}>
              <Text style={styles.clinicianName}>Dr. Shalini (Clinical RD) 🩺</Text>
              <Text style={styles.clinicianRole}>Lead Clinical Nutritionist</Text>
            </View>
          </View>

          <TouchableOpacity style={styles.logoutNavBtn} onPress={onLogout} activeOpacity={0.7}>
            <Ionicons name="log-out-outline" size={18} color={COLORS.muted} />
          </TouchableOpacity>
        </View>
      </View>

      {/* 2. Main Body: Sidebar (on Desktop) + Content Canvas */}
      <View style={styles.mainBodyRow}>
        {/* Left Sidebar (Visible on Desktop / Tablets) */}
        {isDesktop && (
          <View style={styles.sidebar}>
            <Text style={styles.sidebarSectionHeading}>NUTRITIONIST SERVICES</Text>

            <TouchableOpacity
              style={[styles.sidebarItem, activeTab === 'overview' && styles.sidebarItemActive]}
              onPress={() => setActiveTab('overview')}
            >
              <Ionicons
                name="stats-chart"
                size={16}
                color={activeTab === 'overview' ? COLORS.white : COLORS.forest}
              />
              <Text style={[styles.sidebarItemText, activeTab === 'overview' && styles.sidebarItemTextActive]}>
                Analytics & Graphs 📊
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.sidebarItem, activeTab === 'patients' && styles.sidebarItemActive]}
              onPress={() => setActiveTab('patients')}
            >
              <Ionicons
                name="people"
                size={16}
                color={activeTab === 'patients' ? COLORS.white : COLORS.forest}
              />
              <Text style={[styles.sidebarItemText, activeTab === 'patients' && styles.sidebarItemTextActive]}>
                Patient Roster 👥
              </Text>
              <View style={styles.sidebarBadge}>
                <Text style={styles.sidebarBadgeText}>{dashboardData.patients.length}</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.sidebarItem, activeTab === 'reviews' && styles.sidebarItemActive]}
              onPress={() => setActiveTab('reviews')}
            >
              <Ionicons
                name="camera"
                size={16}
                color={activeTab === 'reviews' ? COLORS.white : COLORS.forest}
              />
              <Text style={[styles.sidebarItemText, activeTab === 'reviews' && styles.sidebarItemTextActive]}>
                Plate Reviews 📸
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
              <Ionicons
                name="fitness"
                size={16}
                color={activeTab === 'analytics' ? COLORS.white : COLORS.forest}
              />
              <Text style={[styles.sidebarItemText, activeTab === 'analytics' && styles.sidebarItemTextActive]}>
                Diets & Macros 🥗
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
                <Text style={styles.hubBadgeText}>DAILY DROP CLINICAL PRACTICE HUB 🌿</Text>
              </View>
              <Text style={styles.heroTitle}>Welcome, Dr. Shalini (Clinical RD) 🩺</Text>
              <Text style={styles.heroSub}>
                Live patient adherence monitoring, clinical plate reviews & macro adjustments.
              </Text>
            </View>

            <TouchableOpacity
              style={styles.heroOnboardBtn}
              onPress={() => setOnboardModalVisible(true)}
              activeOpacity={0.85}
            >
              <Ionicons name="person-add" size={16} color={COLORS.white} />
              <Text style={styles.heroOnboardBtnText}>+ Onboard New Patient 🚀</Text>
            </TouchableOpacity>
          </View>

          {/* 4 Clean Metric Cards (Short text, big numbers, emojis!) */}
          <View style={styles.kpiRow}>
            {/* Active Patients */}
            <View style={styles.kpiCard}>
              <View style={styles.kpiHeader}>
                <Text style={styles.kpiLabel}>ACTIVE PATIENTS 👥</Text>
                <View style={[styles.kpiIconWrap, { backgroundColor: '#EBF5EE' }]}>
                  <Ionicons name="people" size={16} color={COLORS.forest} />
                </View>
              </View>
              <Text style={styles.kpiValue}>{dashboardData.nutritionist.totalActivePatients}</Text>
              <Text style={styles.kpiSub}>On Active Care 🟢</Text>
            </View>

            {/* Meal Photos Logged */}
            <View style={[styles.kpiCard, reviewNeededCount > 0 && styles.kpiCardAlert]}>
              <View style={styles.kpiHeader}>
                <Text style={[styles.kpiLabel, reviewNeededCount > 0 && { color: COLORS.orangeHover }]}>
                  PLATES LOGGED 📸
                </Text>
                <View style={[styles.kpiIconWrap, { backgroundColor: '#FFF4EB' }]}>
                  <Ionicons name="camera" size={16} color={COLORS.orange} />
                </View>
              </View>
              <Text style={[styles.kpiValue, reviewNeededCount > 0 && { color: COLORS.orangeHover }]}>
                {reviewNeededCount}
              </Text>
              <Text style={styles.kpiSub}>Verified by Clinical Team 🌟</Text>
            </View>

            {/* Avg. Adherence */}
            <View style={styles.kpiCard}>
              <View style={styles.kpiHeader}>
                <Text style={styles.kpiLabel}>AVG. ADHERENCE 🎯</Text>
                <View style={[styles.kpiIconWrap, { backgroundColor: '#F0FDF4' }]}>
                  <Ionicons name="pulse" size={16} color="#059669" />
                </View>
              </View>
              <Text style={styles.kpiValue}>{dashboardData.nutritionist.todayAdherenceRate}%</Text>
              <Text style={styles.kpiSub}>Target Met 🚀</Text>
            </View>

            {/* Consultation Mode */}
            <View style={styles.kpiCard}>
              <View style={styles.kpiHeader}>
                <Text style={styles.kpiLabel}>CONSULTATION 🩺</Text>
                <View style={[styles.kpiIconWrap, { backgroundColor: '#EBF5EE' }]}>
                  <Ionicons name="checkmark-circle" size={16} color={COLORS.forest} />
                </View>
              </View>
              <Text style={[styles.kpiValue, { fontSize: 18, marginTop: 4 }]}>Active Online</Text>
              <Text style={styles.kpiSub}>Certified Daily Drop Care ✅</Text>
            </View>
          </View>

          {/* VISUAL ANALYTICAL GRAPHS (The core visual element requested by user!) */}
          <Text style={styles.sectionTitle}>Interactive Analytics & Visual Charts 📊</Text>

          {/* Graph 1: 7-Day Patient Compliance Bar Chart */}
          <View style={styles.graphCard}>
            <View style={styles.graphHeader}>
              <View>
                <Text style={styles.graphTitle}>7-Day Patient Meal Compliance 📊</Text>
                <Text style={styles.graphSubtitle}>Daily percentage of prescribed meals eaten on time</Text>
              </View>
              <View style={styles.graphBadge}>
                <Text style={styles.graphBadgeText}>Avg: 89.6% 🚀</Text>
              </View>
            </View>

            {/* Big Visual Bars */}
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
                            backgroundColor: isPeak ? COLORS.forest : '#8EBD9D',
                          },
                        ]}
                      />
                    </View>
                    <Text style={[styles.barDayText, isPeak && styles.barDayTextPeak]}>{item.day}</Text>
                    <Text style={styles.barMealCountText}>{item.mealsLogged}m 🍽️</Text>
                  </View>
                );
              })}
            </View>
          </View>

          {/* Graph 2 & 3: Protocol Case Mix + Fasting Glucose Trends */}
          <View style={styles.dualChartsRow}>
            {/* Protocol Distribution Horizontal Bars */}
            <View style={[styles.graphCard, { flex: 1 }]}>
              <View style={styles.graphHeader}>
                <View>
                  <Text style={styles.graphTitle}>Clinical Protocol Case Mix 🥗</Text>
                  <Text style={styles.graphSubtitle}>Distribution across enrolled patient care plans</Text>
                </View>
              </View>

              <View style={styles.protocolList}>
                {dashboardData.conditionDistribution.map((item) => (
                  <View key={item.condition} style={styles.protocolItem}>
                    <View style={styles.protocolTopRow}>
                      <Text style={styles.protocolName}>{item.condition}</Text>
                      <Text style={styles.protocolPct}>{item.percentage}% ({item.patientCount} pts)</Text>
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
                  <Text style={styles.graphTitle}>6-Week Fasting Glucose Trend 📈</Text>
                  <Text style={styles.graphSubtitle}>Average blood sugar reduction across patient cohort</Text>
                </View>
                <View style={[styles.graphBadge, { backgroundColor: '#F0FDF4' }]}>
                  <Text style={[styles.graphBadgeText, { color: '#059669' }]}>-34 mg/dL 🎯</Text>
                </View>
              </View>

              <View style={styles.glucoseChartRow}>
                {dashboardData.glucoseTrends.map((g) => {
                  const heightPct = Math.round(((g.avgGlucose - 90) / 60) * 100);
                  const isTarget = g.avgGlucose <= 110;

                  return (
                    <View key={g.week} style={styles.glucoseCol}>
                      <Text style={[styles.glucoseValueText, isTarget && styles.glucoseTargetValueText]}>
                        {g.avgGlucose}
                      </Text>
                      <View style={styles.glucoseBarTrack}>
                        <View
                          style={[
                            styles.glucoseBarFill,
                            {
                              height: `${heightPct}%`,
                              backgroundColor: isTarget ? '#059669' : COLORS.orange,
                            },
                          ]}
                        />
                      </View>
                      <Text style={styles.glucoseWeekText}>{g.week}</Text>
                    </View>
                  );
                })}
              </View>
            </View>
          </View>

          {/* LIVE PATIENT ROSTER COMMAND CENTER */}
          <View style={styles.rosterHeaderRow}>
            <View>
              <Text style={styles.sectionTitle}>Live Patient Roster & Meals Monitor 👥</Text>
              <Text style={styles.sectionSubtitle}>
                Real-time tracking of patient meals, glycemic vitals & uploaded food plates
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
                { id: 'all', label: `All (${dashboardData.patients.length}) 👥` },
                { id: 'review_needed', label: `Review Needed (${reviewNeededCount}) 📸` },
                { id: 'critical', label: `Critical (${criticalCount}) ⚠️` },
                { id: 'compliant', label: 'Compliant 🟢' },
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
                      <Text style={styles.patientCardCondition}>{patient.condition} 🌿</Text>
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
                        {isCritical ? 'Critical 🔴' : hasUnreviewedPlates ? 'Review Needed 📸' : 'Compliant 🟢'}
                      </Text>
                    </View>
                  </View>

                  {/* Meals Progress Bar */}
                  <View style={styles.patientProgressSection}>
                    <View style={styles.progressLabelRow}>
                      <Text style={styles.progressLabel}>Today's Meals Logged 🍽️</Text>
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
                        <Text style={styles.vitalLabel}>Fasting Glucose 🩸</Text>
                        <Text style={[styles.vitalVal, patient.vitals.fastingGlucoseMgDl > 130 && { color: COLORS.urgent }]}>
                          {patient.vitals.fastingGlucoseMgDl} mg/dL
                        </Text>
                      </View>
                    )}
                    {patient.vitals?.currentWeightKg && (
                      <View style={styles.vitalItem}>
                        <Text style={styles.vitalLabel}>Weight ⚖️</Text>
                        <Text style={styles.vitalVal}>{patient.vitals.currentWeightKg} kg</Text>
                      </View>
                    )}
                    <View style={styles.vitalItem}>
                      <Text style={styles.vitalLabel}>Last Logged ⏰</Text>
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
                        <Ionicons name="camera" size={14} color={COLORS.white} />
                        <Text style={styles.reviewPlateBtnText}>Review Uploaded Plate 📸</Text>
                      </TouchableOpacity>
                    ) : (
                      <TouchableOpacity
                        style={styles.viewPlanBtn}
                        onPress={() => handleOpenReview(patient)}
                        activeOpacity={0.8}
                      >
                        <Ionicons name="nutrition" size={14} color={COLORS.forest} />
                        <Text style={styles.viewPlanBtnText}>Prescribe Meal 🥗</Text>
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
                      {selectedPatient.name} • {selectedPlate?.slotTitle || "Today's Plate"} 📸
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
                          Portion: {selectedPlate?.consumedPercentage || 100}% 😋
                        </Text>
                      </View>
                      <View style={styles.plateChip}>
                        <Text style={styles.plateChipText}>
                          Oil: {selectedPlate?.cookingOil || 'Mustard 🫒'}
                        </Text>
                      </View>
                      <View style={styles.plateChip}>
                        <Text style={styles.plateChipText}>
                          Salt: {selectedPlate?.saltLevel || 'Low 🧂'}
                        </Text>
                      </View>
                    </View>

                    {selectedPlate?.patientNote ? (
                      <View style={styles.patientNoteBox}>
                        <Text style={styles.patientNoteLabel}>Patient Note 📝</Text>
                        <Text style={styles.patientNoteText}>{selectedPlate.patientNote}</Text>
                      </View>
                    ) : null}
                  </View>

                  {/* Quick Remark Emojis */}
                  <Text style={styles.inputSectionHeading}>QUICK CLINICAL FEEDBACK 🌟</Text>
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
                    NEXT MEAL PRESCRIPTION 🥗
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
                        <Ionicons name="paper-plane" size={16} color={COLORS.white} style={{ marginRight: 6 }} />
                        <Text style={styles.submitReviewBtnText}>Send Feedback to Patient App 🚀</Text>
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
              <Text style={styles.modalPatientName}>Onboard New Patient 🚀</Text>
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
                <Text style={styles.submitReviewBtnText}>Enroll Patient in Care 🌿</Text>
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
    padding: 6,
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

  // Bar Chart
  barChartRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 180,
    paddingTop: 16,
  },
  barCol: {
    flex: 1,
    alignItems: 'center',
    height: '100%',
    justifyContent: 'flex-end',
  },
  barRateLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.forest,
    marginBottom: 6,
  },
  barTrack: {
    width: 26,
    flex: 1,
    backgroundColor: '#F3F4F6',
    borderRadius: 6,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barFill: {
    width: '100%',
    borderRadius: 6,
  },
  barDayText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#4B5563',
    marginTop: 8,
  },
  barDayTextPeak: {
    color: COLORS.forest,
    fontWeight: '800',
  },
  barMealCountText: {
    fontSize: 9,
    color: '#9CA3AF',
    marginTop: 2,
  },

  // Dual Charts
  dualChartsRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 20,
  },
  protocolList: {
    gap: 12,
  },
  protocolItem: {},
  protocolTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  protocolName: {
    fontSize: 12,
    fontWeight: '700',
    color: '#111827',
  },
  protocolPct: {
    fontSize: 12,
    fontWeight: '800',
    color: '#4B5563',
  },
  protocolTrack: {
    height: 8,
    backgroundColor: '#F3F4F6',
    borderRadius: 4,
    overflow: 'hidden',
  },
  protocolFill: {
    height: '100%',
    borderRadius: 4,
  },

  // Fasting Glucose Chart
  glucoseChartRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    height: 140,
    paddingTop: 12,
  },
  glucoseCol: {
    alignItems: 'center',
    height: '100%',
    justifyContent: 'flex-end',
    flex: 1,
  },
  glucoseValueText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#4B5563',
    marginBottom: 6,
  },
  glucoseTargetValueText: {
    color: '#059669',
    fontWeight: '800',
  },
  glucoseBarTrack: {
    width: 14,
    flex: 1,
    backgroundColor: '#F3F4F6',
    borderRadius: 4,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  glucoseBarFill: {
    width: '100%',
    borderRadius: 4,
  },
  glucoseWeekText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#6B7280',
    marginTop: 6,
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
