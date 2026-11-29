import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../theme/colors';
import { Header } from '../components/Header';
import { storage } from '../services/storage';
import { DEFAULT_PATIENT } from '../services/api';
import { SecurityBadge } from '../components/SecurityBadge';

export const ProfileScreen = ({
  onLogout,
  onSwitchToNutritionist,
}: {
  onLogout: () => void;
  onSwitchToNutritionist?: () => void;
}) => {
  const [biometricEnabled, setBiometricEnabled] = useState(false);
  const [profile, setProfile] = useState(DEFAULT_PATIENT);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    const isBio = await storage.isBiometricLockEnabled();
    setBiometricEnabled(isBio);
    const cachedProfile = await storage.getProfile();
    if (cachedProfile) setProfile(cachedProfile);
  };

  const handleToggleBiometrics = async (val: boolean) => {
    setBiometricEnabled(val);
    await storage.setBiometricLockEnabled(val);
  };

  const handleBookConsultation = () => {
    Alert.alert(
      'Schedule Consultation',
      `Would you like to book a 30-minute 1-on-1 video clinical review with ${profile.assignedDietitian.name}? Available slot: Tomorrow at 11:30 AM.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm Booking',
          onPress: () =>
            Alert.alert(
              'Consultation Confirmed! 📅',
              `Your appointment with ${profile.assignedDietitian.name} is scheduled. A meeting link has been sent to your registered email.`
            ),
        },
      ]
    );
  };

  const handleClearCache = async () => {
    Alert.alert(
      'Clear Offline Cache',
      'This will free up local storage by clearing cached meal pictures while keeping your clinical history safe.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear Cache',
          style: 'destructive',
          onPress: async () => {
            await storage.savePlateDiary([]);
            Alert.alert('Cache Cleared', 'Local offline plate photos have been safely purged.');
          },
        },
      ]
    );
  };

  const handleLogoutPress = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to securely log out of Daily Drop Nutrition?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: onLogout,
        },
      ]
    );
  };

  const weightProgress = Math.round(
    ((profile.vitals.startingWeightKg - profile.vitals.currentWeightKg) /
      (profile.vitals.startingWeightKg - profile.vitals.targetWeightKg)) *
      100
  );

  return (
    <View style={styles.container}>
      <Header title="Clinical Profile" subtitle="Patient Health & Security Vault" />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Digital Clinical Passport Card - Clean, premium, borderless */}
        <View style={styles.healthCard}>
          <View style={styles.cardHeader}>
            <View>
              <Text style={styles.cardOrg}>DAILY DROP CARE NETWORK</Text>
              <Text style={styles.cardTitle}>Clinical Nutrition Passport</Text>
            </View>
            <View style={styles.qrBadge}>
              <Ionicons name="qr-code-outline" size={22} color={COLORS.forest} />
            </View>
          </View>

          <View style={styles.cardMiddle}>
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarText}>PS</Text>
            </View>
            <View style={styles.cardPatientDetails}>
              <Text style={styles.patientFullName}>{profile.name}</Text>
              <Text style={styles.patientMeta}>
                {profile.age} yrs • {profile.gender} • Blood: {profile.bloodGroup}
              </Text>
              <View style={styles.idChip}>
                <Text style={styles.idChipText}>ID: #{profile.id.toUpperCase()}</Text>
              </View>
            </View>
          </View>

          <View style={styles.cardBottomRow}>
            <View>
              <Text style={styles.cardBottomLabel}>Active Protocol</Text>
              <Text style={styles.cardBottomValue}>{profile.targetCondition}</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={styles.cardBottomLabel}>Duration</Text>
              <Text style={styles.cardBottomValue}>{profile.planDuration}</Text>
            </View>
          </View>
        </View>

        {/* Clinical Health Vitals */}
        <View style={styles.card}>
          <Text style={styles.cardHeading}>Latest Recorded Vitals</Text>

          <View style={styles.vitalsRow}>
            {/* Fasting Glucose */}
            <View style={styles.vitalItem}>
              <View style={styles.vitalIconRow}>
                <Ionicons name="water-outline" size={15} color={COLORS.orange} />
                <View style={styles.vitalDot} />
              </View>
              <Text style={styles.vitalValue}>{profile.vitals.fastingGlucoseMgDl}</Text>
              <Text style={styles.vitalUnit}>mg/dL Fasting</Text>
              <Text style={styles.vitalStatus}>{profile.vitals.glucoseStatus}</Text>
            </View>

            {/* Blood Pressure */}
            <View style={styles.vitalItem}>
              <View style={styles.vitalIconRow}>
                <Ionicons name="heart-outline" size={15} color={COLORS.urgent} />
                <View style={[styles.vitalDot, { backgroundColor: '#10B981' }]} />
              </View>
              <Text style={styles.vitalValue}>118/76</Text>
              <Text style={styles.vitalUnit}>mmHg Resting</Text>
              <Text style={styles.vitalStatus}>Optimal</Text>
            </View>

            {/* Weight Goal */}
            <View style={styles.vitalItem}>
              <View style={styles.vitalIconRow}>
                <Ionicons name="scale-outline" size={15} color={COLORS.forest} />
                <View style={[styles.vitalDot, { backgroundColor: COLORS.forest }]} />
              </View>
              <Text style={styles.vitalValue}>{profile.vitals.currentWeightKg}</Text>
              <Text style={styles.vitalUnit}>kg (Goal: 60kg)</Text>
              <Text style={styles.vitalStatus}>-2.6 kg Lost</Text>
            </View>
          </View>

          {/* Weight Progress Bar */}
          <View style={styles.weightSection}>
            <View style={styles.weightProgressTop}>
              <Text style={styles.weightProgressTitle}>6-Month Weight Milestone</Text>
              <Text style={styles.weightProgressPct}>{weightProgress}% Reached</Text>
            </View>
            <View style={styles.weightTrackBg}>
              <View style={[styles.weightTrackFill, { width: `${weightProgress}%` }]} />
            </View>
            <View style={styles.weightLabels}>
              <Text style={styles.weightLabelText}>{profile.vitals.startingWeightKg} kg Start</Text>
              <Text style={[styles.weightLabelText, { color: COLORS.forest, fontWeight: '700' }]}>
                {profile.vitals.currentWeightKg} kg Current
              </Text>
              <Text style={styles.weightLabelText}>{profile.vitals.targetWeightKg} kg Goal</Text>
            </View>
          </View>
        </View>

        {/* Assigned Clinical Nutritionist */}
        <View style={styles.card}>
          <Text style={styles.cardHeading}>Assigned Nutritionist</Text>

          <View style={styles.dietitianBox}>
            <View style={styles.rdAvatarCircle}>
              <Ionicons name="medkit" size={18} color={COLORS.white} />
            </View>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.rdName}>{profile.assignedDietitian.name}</Text>
              <Text style={styles.rdTitle}>{profile.assignedDietitian.qualification}</Text>
              <Text style={styles.rdHours}>{profile.assignedDietitian.consultationHours}</Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.bookConsultBtn}
            onPress={handleBookConsultation}
            activeOpacity={0.85}
          >
            <Ionicons name="videocam-outline" size={16} color={COLORS.white} />
            <Text style={styles.bookConsultText}>Book 1-on-1 Video Consultation</Text>
          </TouchableOpacity>
        </View>

        {/* Nutritionist & Clinical Portal Switcher */}
        {onSwitchToNutritionist ? (
          <View style={styles.portalCard}>
            <View style={styles.portalHeaderRow}>
              <View style={styles.portalIconCircle}>
                <Ionicons name="stats-chart" size={18} color={COLORS.white} />
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.portalTitle}>Clinical Nutritionist Portal 🩺</Text>
                <Text style={styles.portalSubtitle}>
                  Monitor all active patients, review live plates & view analytical compliance charts
                </Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.portalSwitchBtn}
              onPress={onSwitchToNutritionist}
              activeOpacity={0.85}
            >
              <Ionicons name="medkit-outline" size={16} color={COLORS.white} />
              <Text style={styles.portalSwitchBtnText}>Open Nutritionist Dashboard</Text>
              <Ionicons name="arrow-forward" size={16} color={COLORS.white} />
            </TouchableOpacity>
          </View>
        ) : null}

        {/* Privacy & App Controls */}
        <View style={styles.card}>
          <Text style={styles.cardHeading}>Privacy & Security Controls</Text>

          <View style={styles.settingItem}>
            <View style={styles.settingLeft}>
              <Ionicons name="finger-print" size={20} color={COLORS.forest} />
              <View style={{ marginLeft: 12 }}>
                <Text style={styles.settingMainText}>Biometric / PIN Screen Lock</Text>
                <Text style={styles.settingSubText}>Require FaceID or fingerprint upon opening</Text>
              </View>
            </View>
            <Switch
              value={biometricEnabled}
              onValueChange={handleToggleBiometrics}
              trackColor={{ false: '#E5E7EB', true: COLORS.forestLight }}
              thumbColor={biometricEnabled ? COLORS.forest : '#F4F3F4'}
            />
          </View>

          <TouchableOpacity style={styles.settingItem} onPress={handleClearCache}>
            <View style={styles.settingLeft}>
              <Ionicons name="trash-outline" size={20} color={COLORS.muted} />
              <View style={{ marginLeft: 12 }}>
                <Text style={styles.settingMainText}>Clear Local Plate Photos</Text>
                <Text style={styles.settingSubText}>Free up local storage on device</Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={16} color={COLORS.subtle} />
          </TouchableOpacity>
        </View>

        <SecurityBadge
          label="HIPAA Compliant & End-to-End Encrypted"
          sublabel="All vitals and food images are protected with 256-bit AES encryption. No health data is sold or shared."
        />

        {/* Sign Out Button */}
        <TouchableOpacity
          style={styles.signOutBtn}
          onPress={handleLogoutPress}
          activeOpacity={0.85}
        >
          <Ionicons name="log-out-outline" size={18} color={COLORS.urgent} />
          <Text style={styles.signOutText}>Sign Out Securely</Text>
        </TouchableOpacity>

        <Text style={styles.appFooter}>
          Daily Drop Nutrition • Part of the Daily Drop Care Network • v1.0.0
        </Text>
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

  healthCard: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 18,
    marginBottom: 16,
    shadowColor: '#1A3020',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 12,
    marginBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F4F0',
  },
  cardOrg: {
    fontSize: 9,
    fontWeight: '800',
    color: COLORS.forestLight,
    letterSpacing: 0.8,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.forest,
  },
  qrBadge: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#F0F5F1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardMiddle: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  avatarCircle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: COLORS.forest,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  avatarText: {
    color: COLORS.white,
    fontSize: 20,
    fontWeight: '800',
  },
  cardPatientDetails: {
    flex: 1,
  },
  patientFullName: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.forest,
  },
  patientMeta: {
    fontSize: 11,
    color: COLORS.muted,
    marginTop: 2,
    marginBottom: 4,
  },
  idChip: {
    backgroundColor: '#EBF5EE',
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  idChipText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.forest,
  },
  cardBottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#F6FAF7',
    borderRadius: 12,
    padding: 12,
  },
  cardBottomLabel: {
    fontSize: 9,
    fontWeight: '700',
    color: COLORS.muted,
  },
  cardBottomValue: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.forest,
    marginTop: 2,
  },

  card: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#1A3020',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  cardHeading: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.forest,
    marginBottom: 12,
  },

  vitalsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  vitalItem: {
    flex: 1,
    backgroundColor: '#F7FAF7',
    borderRadius: 12,
    padding: 10,
    alignItems: 'center',
  },
  vitalIconRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    alignItems: 'center',
    marginBottom: 6,
  },
  vitalDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#10B981',
  },
  vitalValue: {
    fontSize: 17,
    fontWeight: '900',
    color: COLORS.forest,
  },
  vitalUnit: {
    fontSize: 9,
    color: COLORS.muted,
    marginTop: 1,
    fontWeight: '600',
  },
  vitalStatus: {
    fontSize: 9,
    fontWeight: '700',
    color: COLORS.forestLight,
    marginTop: 3,
  },

  weightSection: {
    backgroundColor: '#F7FAF7',
    borderRadius: 12,
    padding: 12,
  },
  weightProgressTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  weightProgressTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.forest,
  },
  weightProgressPct: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.orangeHover,
  },
  weightTrackBg: {
    height: 7,
    backgroundColor: '#E5EBE6',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 6,
  },
  weightTrackFill: {
    height: '100%',
    backgroundColor: COLORS.forest,
    borderRadius: 4,
  },
  weightLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  weightLabelText: {
    fontSize: 9,
    color: COLORS.muted,
  },

  dietitianBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F7FAF7',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  rdAvatarCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.forest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rdName: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.forest,
  },
  rdTitle: {
    fontSize: 11,
    color: COLORS.muted,
    marginTop: 1,
  },
  rdHours: {
    fontSize: 9,
    color: COLORS.subtle,
    marginTop: 2,
  },
  bookConsultBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.forest,
    borderRadius: 12,
    height: 44,
  },
  bookConsultText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '700',
    marginLeft: 6,
  },

  portalCard: {
    backgroundColor: '#0F2617',
    borderRadius: 18,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#0F2617',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 4,
  },
  portalHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  portalIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  portalTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  portalSubtitle: {
    fontSize: 10,
    color: '#A7D4B2',
    lineHeight: 14,
    marginTop: 2,
  },
  portalSwitchBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.forest,
    borderRadius: 12,
    height: 44,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
  },
  portalSwitchBtnText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '800',
    marginHorizontal: 8,
  },

  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F4F0',
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingMainText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.dark,
  },
  settingSubText: {
    fontSize: 10,
    color: COLORS.muted,
    marginTop: 1,
  },

  signOutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FEF2F2',
    borderRadius: 14,
    height: 48,
    marginTop: 6,
    marginBottom: 16,
  },
  signOutText: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.urgent,
    marginLeft: 6,
  },
  appFooter: {
    fontSize: 10,
    color: COLORS.subtle,
    textAlign: 'center',
    lineHeight: 15,
  },
});
