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

  const handleClearCache = async () => {
    Alert.alert(
      'Clear Offline Cache',
      'This will clear locally stored offline drafts while preserving your account settings. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear Cache',
          style: 'destructive',
          onPress: async () => {
            await storage.savePlateDiary([]);
            Alert.alert('Cache Cleared', 'Local offline plate logs have been reset.');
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

  return (
    <View style={styles.container}>
      <Header title="Clinical Profile" subtitle="Patient Health & Security Vault" />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Patient Hero Card */}
        <View style={styles.heroCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarInitials}>PS</Text>
          </View>
          <View style={styles.heroInfo}>
            <View style={styles.idBadge}>
              <Text style={styles.idText}>PATIENT #{profile.id.toUpperCase()}</Text>
            </View>
            <Text style={styles.patientName}>{profile.name}</Text>
            <Text style={styles.demographics}>
              {profile.age} yrs • {profile.gender} • {profile.cuisinePreference}
            </Text>
          </View>
        </View>

        {/* Clinical Condition & Protocol */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionHeader}>ACTIVE CLINICAL CARE PROTOCOL</Text>

          <View style={styles.conditionRow}>
            <View style={styles.conditionTag}>
              <Ionicons name="medical" size={14} color={COLORS.forest} />
              <Text style={styles.conditionText}>{profile.targetCondition}</Text>
            </View>
            <View style={[styles.conditionTag, { backgroundColor: COLORS.orangeLight, borderColor: '#F9CCA5' }]}>
              <Ionicons name="nutrition" size={14} color={COLORS.orange} />
              <Text style={[styles.conditionText, { color: COLORS.orangeHover }]}>6-Month Plan</Text>
            </View>
          </View>

          <View style={styles.dietitianRefBox}>
            <Ionicons name="person-circle" size={24} color={COLORS.forest} />
            <View style={{ marginLeft: 8, flex: 1 }}>
              <Text style={styles.refName}>{profile.assignedDietitian.name}</Text>
              <Text style={styles.refTitle}>{profile.assignedDietitian.qualification}</Text>
            </View>
          </View>
        </View>

        {/* Patient Vitals Card */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionHeader}>LATEST RECORDED VITALS</Text>
          <View style={styles.vitalsGrid}>
            <View style={styles.vitalItem}>
              <Text style={styles.vitalLabel}>FASTING GLUCOSE</Text>
              <Text style={styles.vitalVal}>108 mg/dL</Text>
              <Text style={styles.vitalStatus}>Controlled (Pre-meal)</Text>
            </View>
            <View style={[styles.vitalItem, { borderLeftWidth: 1, borderRightWidth: 1, borderColor: COLORS.mintBorder }]}>
              <Text style={styles.vitalLabel}>BLOOD PRESSURE</Text>
              <Text style={styles.vitalVal}>118 / 76</Text>
              <Text style={styles.vitalStatus}>Optimal mmHg</Text>
            </View>
            <View style={styles.vitalItem}>
              <Text style={styles.vitalLabel}>BODY WEIGHT</Text>
              <Text style={styles.vitalVal}>64.2 kg</Text>
              <Text style={styles.vitalStatus}>Goal: 60.0 kg</Text>
            </View>
          </View>
        </View>

        {/* App Security & Privacy Settings */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionHeader}>DATA SECURITY & PRIVACY CONTROLS</Text>

          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <Ionicons name="finger-print" size={20} color={COLORS.forest} />
              <View style={{ marginLeft: 10 }}>
                <Text style={styles.settingTitle}>Biometric / PIN Screen Lock</Text>
                <Text style={styles.settingSubtitle}>Require FaceID or fingerprint upon reopening</Text>
              </View>
            </View>
            <Switch
              value={biometricEnabled}
              onValueChange={handleToggleBiometrics}
              trackColor={{ false: COLORS.border, true: COLORS.forestLight }}
              thumbColor={biometricEnabled ? COLORS.forest : '#F4F3F4'}
            />
          </View>

          <TouchableOpacity style={styles.settingRow} onPress={handleClearCache}>
            <View style={styles.settingLeft}>
              <Ionicons name="trash-bin-outline" size={20} color={COLORS.muted} />
              <View style={{ marginLeft: 10 }}>
                <Text style={styles.settingTitle}>Clear Offline Plate Cache</Text>
                <Text style={styles.settingSubtitle}>Free up device storage</Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={18} color={COLORS.subtle} />
          </TouchableOpacity>
        </View>

        <SecurityBadge
          label="Strict HIPAA & Clinical Encryption Standard"
          sublabel="All communications with Daily Drop nutritionists are end-to-end encrypted with zero third-party telemetry."
        />

        {/* Sign Out Button */}
        <TouchableOpacity
          style={styles.logoutBtn}
          onPress={handleLogoutPress}
          activeOpacity={0.8}
        >
          <Ionicons name="log-out-outline" size={20} color={COLORS.urgent} />
          <Text style={styles.logoutText}>Sign Out Securely</Text>
        </TouchableOpacity>

        <Text style={styles.versionText}>
          Daily Drop Nutrition Mobile App • v1.0.0 (Production Build)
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
    paddingBottom: 30,
  },
  heroCard: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 3,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.forest,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  avatarInitials: {
    fontSize: 20,
    fontWeight: '900',
    color: COLORS.white,
  },
  heroInfo: {
    flex: 1,
  },
  idBadge: {
    backgroundColor: COLORS.mint,
    alignSelf: 'flex-start',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    marginBottom: 4,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
  },
  idText: {
    fontSize: 9,
    fontWeight: '800',
    color: COLORS.forest,
  },
  patientName: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.forest,
  },
  demographics: {
    fontSize: 11,
    color: COLORS.muted,
    marginTop: 2,
  },
  sectionCard: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
  },
  sectionHeader: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.muted,
    letterSpacing: 0.8,
    marginBottom: 12,
  },
  conditionRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  conditionTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.mintSubtle,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
  },
  conditionText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.forest,
    marginLeft: 6,
  },
  dietitianRefBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.cream,
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
  },
  refName: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.forest,
  },
  refTitle: {
    fontSize: 10,
    color: COLORS.muted,
  },
  vitalsGrid: {
    flexDirection: 'row',
    backgroundColor: COLORS.mintSubtle,
    borderRadius: 12,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
  },
  vitalItem: {
    flex: 1,
    alignItems: 'center',
  },
  vitalLabel: {
    fontSize: 8,
    fontWeight: '800',
    color: COLORS.muted,
    marginBottom: 2,
  },
  vitalVal: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.forest,
  },
  vitalStatus: {
    fontSize: 8,
    color: COLORS.forestLight,
    marginTop: 2,
    fontWeight: '600',
  },
  settingRow: {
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
  settingTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.dark,
  },
  settingSubtitle: {
    fontSize: 10,
    color: COLORS.muted,
    marginTop: 1,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.urgentBg,
    borderRadius: 14,
    height: 48,
    borderWidth: 1,
    borderColor: COLORS.urgentBorder,
    marginTop: 8,
    marginBottom: 16,
  },
  logoutText: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.urgent,
    marginLeft: 8,
  },
  versionText: {
    fontSize: 10,
    color: COLORS.subtle,
    textAlign: 'center',
  },
});
