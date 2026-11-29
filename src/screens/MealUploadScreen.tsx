import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  TextInput,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { COLORS } from '../theme/colors';
import { Header } from '../components/Header';
import { MealSlotId, PlateDiaryEntry } from '../types';
import { mobileNutritionApi } from '../services/api';
import { storage } from '../services/storage';

export const MealUploadScreen = ({ route, navigation }: any) => {
  const preselectedSlot = route?.params?.preselectedSlot as MealSlotId | undefined;

  const [selectedSlot, setSelectedSlot] = useState<MealSlotId>(preselectedSlot || 'lunch');
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [portionConsumed, setPortionConsumed] = useState<number>(100);
  const [cookingOil, setCookingOil] = useState('Mustard Oil (1 tsp)');
  const [saltLevel, setSaltLevel] = useState<'Low' | 'Medium' | 'Standard'>('Low');
  const [patientNote, setPatientNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [diaryEntries, setDiaryEntries] = useState<PlateDiaryEntry[]>([]);

  useEffect(() => {
    loadDiary();
  }, []);

  const loadDiary = async () => {
    const entries = await storage.getPlateDiary();
    if (entries.length === 0) {
      const initialSeed: PlateDiaryEntry = {
        id: 'seed-breakfast-1',
        slotId: 'breakfast',
        slotTitle: 'Nourishing Breakfast',
        foodName: 'Moong Dal Cheela + Spinach Dip',
        imageUri: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=600&auto=format&fit=crop&q=80',
        consumedPercentage: 100,
        cookingOil: 'Mustard Oil (1 tsp)',
        saltLevel: 'Low',
        patientNote: 'Felt very energetic after breakfast. Finished both cheelas easily.',
        loggedAt: '09:12 AM',
        reviewed: true,
        dietitianRemark: 'Excellent plate composition! Keep this exact portion size.',
      };
      setDiaryEntries([initialSeed]);
      await storage.savePlateDiary([initialSeed]);
    } else {
      setDiaryEntries(entries);
    }
  };

  const handlePickFromGallery = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      setPhotoUri(result.assets[0].uri);
    }
  };

  const handleCaptureCamera = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Camera Access Required', 'Please enable camera permission in device settings to photograph your meal plate.');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      setPhotoUri(result.assets[0].uri);
    }
  };

  const handleUseDemoPhoto = () => {
    const demoPhotos = [
      'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=600&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600&auto=format&fit=crop&q=80',
    ];
    const picked = demoPhotos[Math.floor(Math.random() * demoPhotos.length)];
    setPhotoUri(picked);
  };

  const handleSubmitPlate = async () => {
    if (!photoUri) {
      Alert.alert('Plate Photo Required', 'Please snap or select a photo of your meal plate before submitting for dietitian clinical review.');
      return;
    }

    setSubmitting(true);
    try {
      const slotTitles: Record<MealSlotId, string> = {
        morning_elixir: 'Morning Elixir',
        breakfast: 'Nourishing Breakfast',
        lunch: 'Balanced Clinical Lunch',
        evening_snack: 'Afternoon Rejuvenation',
        dinner: 'Light Digestive Dinner',
      };

      await mobileNutritionApi.submitPlateLog({
        slotId: selectedSlot,
        slotTitle: slotTitles[selectedSlot],
        foodName: selectedSlot === 'lunch' ? 'Jowar Roti + Paneer Bhurji + Sprouts' : `${slotTitles[selectedSlot]} Plate`,
        imageUri: photoUri,
        consumedPercentage: portionConsumed,
        cookingOil,
        saltLevel,
        patientNote: patientNote.trim(),
      });

      Alert.alert(
        'Plate Logged Successfully! 🎉',
        'Your meal plate has been queued for Dt. Ananya Gupta. You will receive clinical feedback and next meal guidance.',
        [{ text: 'View Today Diet', onPress: () => navigation.navigate('TodayDiet') }]
      );

      setPhotoUri(null);
      setPatientNote('');
      loadDiary();
    } catch {
      Alert.alert('Submission Error', 'Failed to upload plate log. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const oilPresets = [
    'Mustard Oil (1 tsp)',
    'Olive Oil (1 tsp)',
    'Desi Ghee (0.5 tsp)',
    'No Oil / Air-Fried',
  ];

  return (
    <View style={styles.container}>
      <Header
        title="Log Plate Diary"
        subtitle="Clinical Photo Compliance & Review"
        onNotificationPress={() => navigation.navigate('Feedback')}
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Main Photo Capture Card - Clean, soft, no harsh borders */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View>
              <Text style={styles.cardTitle}>Photograph Your Plate</Text>
              <Text style={styles.cardSubtitle}>
                Dietitian verifies portions, vegetable ratios, and oil sheen
              </Text>
            </View>
          </View>

          {photoUri ? (
            <View style={styles.previewContainer}>
              <Image source={{ uri: photoUri }} style={styles.previewImage} />
              <View style={styles.previewOverlay}>
                <View style={styles.verifiedTag}>
                  <Ionicons name="checkmark-circle" size={14} color="#10B981" />
                  <Text style={styles.verifiedText}>Photo Ready</Text>
                </View>
                <TouchableOpacity
                  style={styles.retakeBtn}
                  onPress={() => setPhotoUri(null)}
                >
                  <Ionicons name="trash-outline" size={14} color={COLORS.white} />
                  <Text style={styles.retakeText}>Retake</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <View style={styles.cameraPlaceholder}>
              <Ionicons name="camera-outline" size={40} color={COLORS.forest} />
              <Text style={styles.cameraPromptText}>Take a clear photo from above</Text>
              <Text style={styles.cameraPromptSub}>Good lighting ensures accurate portion detection</Text>

              <View style={styles.photoActionsRow}>
                <TouchableOpacity
                  style={styles.cameraActionBtn}
                  onPress={handleCaptureCamera}
                  activeOpacity={0.8}
                >
                  <Ionicons name="camera" size={16} color={COLORS.white} />
                  <Text style={styles.cameraActionBtnText}>Take Photo</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.galleryActionBtn}
                  onPress={handlePickFromGallery}
                  activeOpacity={0.8}
                >
                  <Ionicons name="images-outline" size={16} color={COLORS.forest} />
                  <Text style={styles.galleryActionBtnText}>Upload</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.demoLinkBtn}
                  onPress={handleUseDemoPhoto}
                  activeOpacity={0.7}
                >
                  <Text style={styles.demoLinkText}>Demo Photo</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* Meal Slot Selector - Clean Horizontal Tabs */}
          <Text style={styles.fieldHeading}>Prescribed Meal</Text>
          <View style={styles.tabsRow}>
            {(['breakfast', 'lunch', 'evening_snack', 'dinner'] as MealSlotId[]).map((slot) => {
              const active = selectedSlot === slot;
              const labels: Record<string, string> = {
                breakfast: 'Breakfast',
                lunch: 'Lunch',
                evening_snack: 'Snack',
                dinner: 'Dinner',
              };
              return (
                <TouchableOpacity
                  key={slot}
                  style={[styles.tabItem, active && styles.tabItemActive]}
                  onPress={() => setSelectedSlot(slot)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.tabText, active && styles.tabTextActive]}>
                    {labels[slot]}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Portion Finished Selector - Clean Segmented Row */}
          <Text style={styles.fieldHeading}>Portion Finished</Text>
          <View style={styles.portionSegmentRow}>
            {[
              { pct: 100, label: '100% Finished' },
              { pct: 75, label: '75% Mostly' },
              { pct: 50, label: '50% Half' },
              { pct: 25, label: '25% Little' },
            ].map((p) => {
              const active = portionConsumed === p.pct;
              return (
                <TouchableOpacity
                  key={p.pct}
                  style={[styles.portionSegment, active && styles.portionSegmentActive]}
                  onPress={() => setPortionConsumed(p.pct)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.portionSegmentText, active && styles.portionSegmentTextActive]}>
                    {p.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Cooking Oil Used */}
          <Text style={styles.fieldHeading}>Cooking Oil Used</Text>
          <View style={styles.chipsRow}>
            {oilPresets.map((oil) => {
              const active = cookingOil === oil;
              return (
                <TouchableOpacity
                  key={oil}
                  style={[styles.chip, active && styles.chipActive]}
                  onPress={() => setCookingOil(oil)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>
                    {oil}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Salt Level */}
          <Text style={styles.fieldHeading}>Salt Level</Text>
          <View style={styles.chipsRow}>
            {(['Low', 'Medium', 'Standard'] as const).map((level) => {
              const active = saltLevel === level;
              return (
                <TouchableOpacity
                  key={level}
                  style={[styles.chip, active && styles.chipActive]}
                  onPress={() => setSaltLevel(level)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>
                    {level} Salt
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Patient Note */}
          <Text style={styles.fieldHeading}>Notes for Dietitian (Optional)</Text>
          <TextInput
            style={styles.noteInput}
            value={patientNote}
            onChangeText={setPatientNote}
            placeholder="e.g., Felt full quickly, mild spice level..."
            placeholderTextColor={COLORS.subtle}
            multiline
            numberOfLines={2}
          />

          {/* Submit Plate Log Button */}
          <TouchableOpacity
            style={[styles.submitBtn, submitting && styles.submitBtnDisabled]}
            onPress={handleSubmitPlate}
            disabled={submitting}
            activeOpacity={0.85}
          >
            {submitting ? (
              <ActivityIndicator color={COLORS.white} size="small" />
            ) : (
              <View style={styles.submitBtnContent}>
                <Ionicons name="cloud-upload-outline" size={18} color={COLORS.white} />
                <Text style={styles.submitBtnText}>Submit Plate for Clinical Review</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* Plate History Log Feed */}
        <View style={styles.historySection}>
          <Text style={styles.historyHeading}>Recent Plate Uploads</Text>

          {diaryEntries.map((entry) => (
            <View key={entry.id} style={styles.historyCard}>
              <View style={styles.historyHeader}>
                <View>
                  <Text style={styles.historySlotTitle}>{entry.slotTitle}</Text>
                  <Text style={styles.historyFoodName}>{entry.foodName}</Text>
                </View>
                <Text style={styles.historyTime}>{entry.loggedAt}</Text>
              </View>

              {entry.imageUri ? (
                <Image source={{ uri: entry.imageUri }} style={styles.historyImage} />
              ) : null}

              {/* Clean meta line */}
              <Text style={styles.historyMeta}>
                Finished: {entry.consumedPercentage}%  •  {entry.cookingOil}  •  {entry.saltLevel} Salt
              </Text>

              {entry.dietitianRemark && (
                <View style={styles.dietitianRemarkCard}>
                  <Ionicons name="chatbubble-ellipses" size={14} color="#059669" />
                  <View style={{ marginLeft: 6, flex: 1 }}>
                    <Text style={styles.dietitianRemarkTitle}>Dt. Ananya Gupta</Text>
                    <Text style={styles.dietitianRemarkText}>{entry.dietitianRemark}</Text>
                  </View>
                </View>
              )}
            </View>
          ))}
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

  card: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 18,
    marginBottom: 20,
    shadowColor: '#1A3020',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  cardHeader: {
    marginBottom: 14,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.forest,
  },
  cardSubtitle: {
    fontSize: 11,
    color: COLORS.muted,
    marginTop: 2,
  },

  cameraPlaceholder: {
    backgroundColor: '#F4F7F4',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    marginBottom: 16,
  },
  cameraPromptText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.forest,
    marginTop: 8,
  },
  cameraPromptSub: {
    fontSize: 11,
    color: COLORS.muted,
    marginTop: 2,
  },
  photoActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 16,
  },
  cameraActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.forest,
    paddingVertical: 9,
    paddingHorizontal: 16,
    borderRadius: 12,
  },
  cameraActionBtnText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '700',
    marginLeft: 5,
  },
  galleryActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EBF5EE',
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: 12,
  },
  galleryActionBtnText: {
    color: COLORS.forest,
    fontSize: 12,
    fontWeight: '700',
    marginLeft: 5,
  },
  demoLinkBtn: {
    paddingVertical: 8,
    paddingHorizontal: 8,
  },
  demoLinkText: {
    color: COLORS.orangeHover,
    fontSize: 11,
    fontWeight: '700',
  },

  previewContainer: {
    borderRadius: 16,
    overflow: 'hidden',
    position: 'relative',
    marginBottom: 16,
  },
  previewImage: {
    width: '100%',
    height: 200,
    borderRadius: 16,
  },
  previewOverlay: {
    position: 'absolute',
    bottom: 10,
    left: 10,
    right: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  verifiedTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.92)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  verifiedText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#065F46',
    marginLeft: 4,
  },
  retakeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(220, 38, 38, 0.85)',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 12,
  },
  retakeText: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: '700',
    marginLeft: 4,
  },

  fieldHeading: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.muted,
    letterSpacing: 0.4,
    marginBottom: 8,
    marginTop: 10,
  },
  tabsRow: {
    flexDirection: 'row',
    backgroundColor: '#F0F4F0',
    borderRadius: 12,
    padding: 3,
    marginBottom: 6,
  },
  tabItem: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 10,
  },
  tabItemActive: {
    backgroundColor: COLORS.white,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  tabText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.muted,
  },
  tabTextActive: {
    color: COLORS.forest,
    fontWeight: '800',
  },

  portionSegmentRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 6,
  },
  portionSegment: {
    flex: 1,
    backgroundColor: '#F0F4F0',
    paddingVertical: 8,
    borderRadius: 10,
    alignItems: 'center',
  },
  portionSegmentActive: {
    backgroundColor: COLORS.forest,
  },
  portionSegmentText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.muted,
  },
  portionSegmentTextActive: {
    color: COLORS.white,
  },

  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 6,
  },
  chip: {
    backgroundColor: '#F0F4F0',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
  },
  chipActive: {
    backgroundColor: '#EBF5EE',
  },
  chipText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.muted,
  },
  chipTextActive: {
    color: COLORS.forest,
    fontWeight: '800',
  },

  noteInput: {
    backgroundColor: '#F7FAF7',
    borderRadius: 12,
    padding: 12,
    fontSize: 12,
    color: COLORS.dark,
    minHeight: 52,
    textAlignVertical: 'top',
    marginBottom: 16,
  },

  submitBtn: {
    backgroundColor: COLORS.forest,
    borderRadius: 14,
    paddingVertical: 13,
    alignItems: 'center',
    shadowColor: COLORS.forest,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.18,
    shadowRadius: 6,
    elevation: 3,
  },
  submitBtnDisabled: {
    opacity: 0.6,
  },
  submitBtnContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  submitBtnText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '800',
    marginLeft: 6,
  },

  // History Section
  historySection: {
    marginBottom: 16,
  },
  historyHeading: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.forest,
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  historyCard: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 14,
    marginBottom: 12,
    shadowColor: '#1A3020',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  historySlotTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.orangeHover,
  },
  historyFoodName: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.forest,
    marginTop: 1,
  },
  historyTime: {
    fontSize: 11,
    color: COLORS.subtle,
  },
  historyImage: {
    width: '100%',
    height: 140,
    borderRadius: 12,
    marginBottom: 8,
  },
  historyMeta: {
    fontSize: 11,
    color: COLORS.muted,
    fontWeight: '600',
    marginBottom: 8,
  },
  dietitianRemarkCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#F0FDF4',
    padding: 10,
    borderRadius: 10,
  },
  dietitianRemarkTitle: {
    fontSize: 10,
    fontWeight: '800',
    color: '#059669',
  },
  dietitianRemarkText: {
    fontSize: 11,
    color: '#065F46',
    marginTop: 2,
    lineHeight: 15,
  },
});
