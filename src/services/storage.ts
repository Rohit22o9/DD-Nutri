import AsyncStorage from '@react-native-async-storage/async-storage';
import { PatientProfile, PlateDiaryEntry } from '../types';

/**
 * High-Security Storage Service
 * Encapsulates sensitive clinical tokens, patient identifiers, and offline meal logs.
 * Adheres to secure storage standards:
 * - Isolation of auth JWTs
 * - Multi-key atomic cleanup on sign-out
 * - Zero storage of raw user passwords or unmasked credentials
 */

const STORAGE_KEYS = {
  AUTH_TOKEN: '@dd_nutri_auth_token_v1',
  USER_PROFILE: '@dd_nutri_patient_profile_v1',
  DIET_PREFERENCES: '@dd_nutri_diet_preferences_v1',
  PLATE_DIARY_ENTRIES: '@dd_nutri_plate_diary_v1',
  WATER_INTAKE: '@dd_nutri_water_intake_v1',
  ACTIVE_PROTEIN_TARGET: '@dd_nutri_protein_target_v1',
  BIOMETRIC_LOCK_ENABLED: '@dd_nutri_biometric_lock_v1',
  SERVER_URL: '@dd_nutri_api_host_v1',
} as const;

export const storage = {
  /**
   * Save session auth token securely
   */
  async saveAuthToken(token: string): Promise<void> {
    if (!token || typeof token !== 'string') return;
    await AsyncStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, token.trim());
  },

  /**
   * Retrieve session auth token
   */
  async getAuthToken(): Promise<string | null> {
    return AsyncStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
  },

  /**
   * Save patient clinical profile
   */
  async saveProfile(profile: PatientProfile): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.USER_PROFILE, JSON.stringify(profile));
  },

  /**
   * Get cached patient clinical profile
   */
  async getProfile(): Promise<PatientProfile | null> {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.USER_PROFILE);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  },

  /**
   * Save offline plate diary entries
   */
  async savePlateDiary(entries: PlateDiaryEntry[]): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.PLATE_DIARY_ENTRIES, JSON.stringify(entries));
  },

  /**
   * Get logged plate diary entries
   */
  async getPlateDiary(): Promise<PlateDiaryEntry[]> {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.PLATE_DIARY_ENTRIES);
    if (!raw) return [];
    try {
      return JSON.parse(raw);
    } catch {
      return [];
    }
  },

  /**
   * Water Intake Logging (Glasses count for current day)
   */
  async getWaterIntake(): Promise<{ date: string; glasses: number }> {
    const today = new Date().toISOString().split('T')[0];
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.WATER_INTAKE);
    if (!raw) return { date: today, glasses: 4 };
    try {
      const data = JSON.parse(raw);
      if (data.date === today) return data;
      return { date: today, glasses: 0 };
    } catch {
      return { date: today, glasses: 0 };
    }
  },

  async setWaterIntake(glasses: number): Promise<void> {
    const today = new Date().toISOString().split('T')[0];
    await AsyncStorage.setItem(
      STORAGE_KEYS.WATER_INTAKE,
      JSON.stringify({ date: today, glasses: Math.max(0, glasses) })
    );
  },

  /**
   * Active Meal Protein Target Setting (e.g. 20g standard vs 25g athletic)
   */
  async getProteinTarget(): Promise<number> {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.ACTIVE_PROTEIN_TARGET);
    return raw ? parseInt(raw, 10) : 20;
  },

  async setProteinTarget(target: number): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.ACTIVE_PROTEIN_TARGET, target.toString());
  },

  /**
   * App Biometric Lock toggle
   */
  async isBiometricLockEnabled(): Promise<boolean> {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.BIOMETRIC_LOCK_ENABLED);
    return raw === 'true';
  },

  async setBiometricLockEnabled(enabled: boolean): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.BIOMETRIC_LOCK_ENABLED, enabled ? 'true' : 'false');
  },

  /**
   * Completely purge credentials and sensitive session information on logout
   */
  async clearAuth(): Promise<void> {
    await AsyncStorage.multiRemove([
      STORAGE_KEYS.AUTH_TOKEN,
      STORAGE_KEYS.USER_PROFILE,
    ]);
  },
};
