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

export const ProfileScreen = ({ onLogout }: { onLogout: () => void }) => {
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
        {/* Digital Clinical Health Card */}
        <View style={styles.healthCard}>
          <View style={styles.cardHeader}>
            <View>
              <Text style={styles.cardOrg}>DAILY DROP CARE NETWORK</Text>
              <Text style={styles.cardTitle}>CLINICAL NUTRITION PASSPORT</Text>
            </View>
            <View style={styles.qrBadge}>
              <Ionicons name="qr-code-outline" size={24} color={COLORS.forest} />
            </View>
          </View>

          <View style={styles.cardMiddle}>
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarText}>PS</Text>
            </View>
            <View style={styles.cardPatientDetails}>
              <Text style={styles.patientFullName}>{profile.name}</Text>
              <Text style={styles.patientMeta}>
                {profile.age} yrs • {profile.gender} • Blood Group: {profile.bloodGroup}
              </Text>
              <View style={styles.idChip}>
                <Text style={styles.idChipText}>ID: #{profile.id.toUpperCase()}</Text>
              </View>
            </View>
          </View>

          <View style={styles.cardBottomRow}>
            <View>
              <Text style={styles.cardBottomLabel}>ACTIVE PROTOCOL</Text>
              <Text style={styles.cardBottomValue}>{profile.targetCondition}</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={styles.cardBottomLabel}>CARE DURATION</Text>
              <Text style={styles.cardBottomValue}>{profile.planDuration}</Text>
            </View>
          </View>
        </View>

        {/* Clinical Vitals & Weight Loss Tracker */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>LATEST RECORDED HEALTH VITALS</Text>

          <View style={styles.vitalsRow}>
            {/* Fasting Glucose */}
            <View style={styles.vitalCard}>
              <View style={styles.vitalIconTop}>
                <Ionicons name="water-outline" size={16} color={COLORS.orange} />
                <View style={styles.vitalStatusDot} />
              </View>
              <Text style={styles.vitalValue}>{profile.vitals.fastingGlucoseMgDl}</Text>
              <Text style={styles.vitalUnit}>mg/dL (Fasting)</Text>
              <Text style={styles.vitalStatus}>{profile.vitals.glucoseStatus}</Text>
            </View>

            {/* Blood Pressure */}
            <View style={styles.vitalCard}>
              <View style={styles.vitalIconTop}>
                <Ionicons name="heart-outline" size={16} color={COLORS.urgent} />
                <View style={[styles.vitalStatusDot, { backgroundColor: '#10B981' }]} />
              </View>
              <Text style={styles.vitalValue}>118/76</Text>
              <Text style={styles.vitalUnit}>mmHg (Resting)</Text>
              <Text style={styles.vitalStatus}>Normal</Text>
            </View>

            {/* Weight Goal */}
            <View style={styles.vitalCard}>
              <View style={styles.vitalIconTop}>
                <Ionicons name="scale-outline" size={16} color={COLORS.forest} />
                <View style={[styles.vitalStatusDot, { backgroundColor: COLORS.forest }]} />
              </View>
              <Text style={styles.vitalValue}>{profile.vitals.currentWeightKg}</Text>
              <Text style={styles.vitalUnit}>kg (Target: 60kg)</Text>
              <Text style={styles.vitalStatus}>-2.6 kg Lost</Text>
            </View>
          </View>

          {/* Weight Progress Bar */}
          <View style={styles.weightProgressCard}>
            <View style={styles.weightProgressTop}>
              <Text style={styles.weightProgressTitle}>6-Month Weight Milestone</Text>
              <Text style={styles.weightProgressPct}>{weightProgress}% Reached</Text>
            </View>
            <View style={styles.weightTrackBg}>
              <View style={[styles.weightTrackFill, { width: `${weightProgress}%` }]} />
            </View>
            <View style={styles.weightLabels}>
              <Text style={styles.weightLabelText}>{profile.vitals.startingWeightKg} kg Start</Text>
              <Text style={[styles.weightLabelText, { color: COLORS.forest, fontWeight: '800' }]}>
                {profile.vitals.currentWeightKg} kg Current
              </Text>
              <Text style={styles.weightLabelText}>{profile.vitals.targetWeightKg} kg Goal</Text>
            </View>
          </View>
        </View>

        {/* Assigned Clinical Nutritionist & Direct Booking */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>ASSIGNED CLINICAL DIETITIAN</Text>

          <View style={styles.dietitianBox}>
            <View style={styles.rdAvatarCircle}>
              <Ionicons name="medkit" size={20} color={COLORS.white} />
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
            <Ionicons name="calendar-outline" size={18} color={COLORS.white} />
            <Text style={styles.bookConsultText}>Book 1-on-1 Clinical Video Review</Text>
          </TouchableOpacity>
        </View>

        {/* Security & Privacy Hub */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>PRIVACY & DATA PROTECTION CONTROLS</Text>

          <View style={styles.settingItem}>
            <View style={styles.settingLeft}>
              <Ionicons name="finger-print" size={22} color={COLORS.forest} />
              <View style={{ marginLeft: 12 }}>
                <Text style={styles.settingMainText}>Biometric / PIN Screen Lock</Text>
                <Text style={styles.settingSubText}>Require FaceID or fingerprint upon opening</Text>
              </View>
            </View>
            <Switch
              value={biometricEnabled}
              onValueChange={handleToggleBiometrics}
              trackColor={{ false: COLORS.border, true: COLORS.forestLight }}
              thumbColor={biometricEnabled ? COLORS.forest : '#F4F3F4'}
            />
          </View>

          <TouchableOpacity style={styles.settingItem} onPress={handleClearCache}>
            <View style={styles.settingLeft}>
              <Ionicons name="trash-outline" size={22} color={COLORS.muted} />
              <View style={{ marginLeft: 12 }}>
                <Text style={styles.settingMainText}>Clear Offline Plate Photos</Text>
                <Text style={styles.settingSubText}>Free up local storage on device</Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={18} color={COLORS.subtle} />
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
          <Ionicons name="log-out-outline" size={20} color={COLORS.urgent} />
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
    backgroundColor: COLORS.cream,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 36,
  },
  healthCard: {
    backgroundColor: COLORS.white,
    borderRadius: 22,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1.5,
    borderColor: COLORS.mintBorder,
    shadowColor: COLORS.forest,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 4,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.mintBorder,
    paddingBottom: 10,
    marginBottom: 14,
  },
  cardOrg: {
    fontSize: 9,
    fontWeight: '800',
    color: COLORS.forestLight,
    letterSpacing: 0.8,
  },
  cardTitle: {
    fontSize: 13,
    fontWeight: '900',
    color: COLORS.forest,
    letterSpacing: 0.5,
  },
  qrBadge: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: COLORS.mintSubtle,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
  },
  cardMiddle: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  avatarCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.forest,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  avatarText: {
    color: COLORS.white,
    fontSize: 22,
    fontWeight: '900',
  },
  cardPatientDetails: {
    flex: 1,
  },
  patientFullName: {
    fontSize: 18,
    fontWeight: '900',
    color: COLORS.forest,
  },
  patientMeta: {
    fontSize: 11,
    color: COLORS.muted,
    marginTop: 2,
    marginBottom: 4,
  },
  idChip: {
    backgroundColor: COLORS.mint,
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  idChipText: {
    fontSize: 9,
    fontWeight: '800',
    color: COLORS.forest,
  },
  cardBottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: COLORS.mintSubtle,
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
  },
  cardBottomLabel: {
    fontSize: 8,
    fontWeight: '800',
    color: COLORS.muted,
    letterSpacing: 0.6,
  },
  cardBottomValue: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.forest,
    marginTop: 2,
  },
  sectionContainer: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '900',
    color: COLORS.muted,
    letterSpacing: 0.8,
    marginBottom: 12,
  },
  vitalsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  vitalCard: {
    flex: 1,
    backgroundColor: COLORS.cream,
    borderRadius: 14,
    padding: 10,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
    alignItems: 'center',
  },
  vitalIconTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    alignItems: 'center',
    marginBottom: 6,
  },
  vitalStatusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#10B981',
  },
  vitalValue: {
    fontSize: 18,
    fontWeight: '900',
    color: COLORS.forest,
  },
  vitalUnit: {
    fontSize: 8,
    color: COLORS.muted,
    marginTop: 1,
    fontWeight: '600',
  },
  vitalStatus: {
    fontSize: 9,
    fontWeight: '800',
    color: COLORS.forestLight,
    marginTop: 4,
  },
  weightProgressCard: {
    backgroundColor: COLORS.mintSubtle,
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
  },
  weightProgressTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  weightProgressTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.forest,
  },
  weightProgressPct: {
    fontSize: 11,
    fontWeight: '900',
    color: COLORS.orangeHover,
  },
  weightTrackBg: {
    height: 8,
    backgroundColor: COLORS.white,
    borderRadius: 4,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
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
    backgroundColor: COLORS.cream,
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
    marginBottom: 12,
  },
  rdAvatarCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.forest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rdName: {
    fontSize: 14,
    fontWeight: '900',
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
    borderRadius: 14,
    height: 46,
    shadowColor: COLORS.forest,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  bookConsultText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '800',
    marginLeft: 8,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.mintBorder,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingMainText: {
    fontSize: 13,
    fontWeight: '800',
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
    backgroundColor: COLORS.urgentBg,
    borderRadius: 14,
    height: 50,
    borderWidth: 1,
    borderColor: COLORS.urgentBorder,
    marginTop: 8,
    marginBottom: 16,
  },
  signOutText: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.urgent,
    marginLeft: 8,
  },
  appFooter: {
    fontSize: 10,
    color: COLORS.subtle,
    textAlign: 'center',
    lineHeight: 15,
  },
});
