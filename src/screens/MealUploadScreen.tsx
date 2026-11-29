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
  const [cookingOil, setCookingOil] = useState('Mustard 🫒');
  const [saltLevel, setSaltLevel] = useState<'Low 🧂' | 'Medium 🧂' | 'Standard 🧂'>('Low 🧂');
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
        slotTitle: 'Breakfast 🌅',
        foodName: 'Moong Dal Cheela + Dip',
        imageUri: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=600&auto=format&fit=crop&q=80',
        consumedPercentage: 100,
        cookingOil: 'Mustard 🫒',
        saltLevel: 'Low',
        patientNote: 'Felt very light & energetic.',
        loggedAt: '09:12 AM',
        reviewed: true,
        dietitianRemark: 'Great portion size and green balance! Keep it up 🌟',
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
      Alert.alert('Camera Permission Required', 'Please enable camera permission in settings to take a photo of your plate.');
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
      Alert.alert('Photo Needed 📷', 'Please take or select a meal plate picture before submitting.');
      return;
    }

    setSubmitting(true);
    try {
      const slotTitles: Record<MealSlotId, string> = {
        morning_elixir: 'Morning 🌿',
        breakfast: 'Breakfast 🌅',
        lunch: 'Lunch ☀️',
        evening_snack: 'Snack ☕',
        dinner: 'Dinner 🌙',
      };

      await mobileNutritionApi.submitPlateLog({
        slotId: selectedSlot,
        slotTitle: slotTitles[selectedSlot],
        foodName: selectedSlot === 'lunch' ? 'Jowar Roti + Paneer Bhurji' : `${slotTitles[selectedSlot]} Plate`,
        imageUri: photoUri,
        consumedPercentage: portionConsumed,
        cookingOil,
        saltLevel: saltLevel.includes('Low') ? 'Low' : saltLevel.includes('Medium') ? 'Medium' : 'Standard',
        patientNote: patientNote.trim(),
      });

      // Synchronize with today's meal slots in local storage
      const currentSlots = await storage.getTodayMealSlots();
      if (currentSlots) {
        const updatedSlots = currentSlots.map((s) =>
          s.id === selectedSlot
            ? {
                ...s,
                status: 'logged' as const,
                consumed: {
                  percentage: portionConsumed as any,
                  photoUri,
                  loggedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                  notes: patientNote.trim(),
                },
              }
            : s
        );
        await storage.saveTodayMealSlots(updatedSlots);
      }

      Alert.alert(
        'Plate Logged! 🎉',
        'Submitted to your dietitian. You will receive feedback shortly.',
        [{ text: 'OK', onPress: () => navigation.navigate('TodayDiet') }]
      );

      setPhotoUri(null);
      setPatientNote('');
      loadDiary();
    } catch {
      Alert.alert('Upload Error', 'Could not upload plate log. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const oilOptions = [
    'Mustard 🫒',
    'Olive Oil 🌿',
    'Desi Ghee 🧈',
    'No Oil 🍃',
  ];

  const mealSlotsList: { id: MealSlotId; label: string }[] = [
    { id: 'breakfast', label: 'Breakfast 🌅' },
    { id: 'lunch', label: 'Lunch ☀️' },
    { id: 'evening_snack', label: 'Snack ☕' },
    { id: 'dinner', label: 'Dinner 🌙' },
  ];

  const portionOptions = [
    { pct: 100, label: '100% 😋' },
    { pct: 75, label: '75% 👍' },
    { pct: 50, label: '50% 🥣' },
    { pct: 25, label: '25% 🤏' },
  ];

  const saltOptions: ('Low 🧂' | 'Medium 🧂' | 'Standard 🧂')[] = [
    'Low 🧂',
    'Medium 🧂',
    'Standard 🧂',
  ];

  return (
    <View style={styles.container}>
      <Header
        title="Log Plate"
        subtitle="Photo Diary & Review"
        onNotificationPress={() => navigation.navigate('Feedback')}
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Main Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Photograph Your Plate 📸</Text>
          <Text style={styles.cardSubtitle}>
            Dietitian checks your portion size & veggies
          </Text>

          {/* Photo Viewfinder / Preview */}
          {photoUri ? (
            <View style={styles.previewContainer}>
              <Image source={{ uri: photoUri }} style={styles.previewImage} />
              <View style={styles.previewOverlay}>
                <View style={styles.verifiedTag}>
                  <Ionicons name="checkmark-circle" size={14} color="#10B981" />
                  <Text style={styles.verifiedText}>Ready</Text>
                </View>
                <TouchableOpacity
                  style={styles.retakeBtn}
                  onPress={() => setPhotoUri(null)}
                  activeOpacity={0.8}
                >
                  <Ionicons name="trash-outline" size={13} color={COLORS.white} />
                  <Text style={styles.retakeText}>Retake</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <View style={styles.cameraPlaceholder}>
              <Ionicons name="camera-outline" size={38} color={COLORS.forest} />
              <Text style={styles.cameraPromptText}>Take a photo from above 🌟</Text>
              <Text style={styles.cameraPromptSub}>Good lighting gives best accuracy</Text>

              <View style={styles.photoActionsRow}>
                <TouchableOpacity
                  style={styles.cameraActionBtn}
                  onPress={handleCaptureCamera}
                  activeOpacity={0.8}
                >
                  <Ionicons name="camera" size={15} color={COLORS.white} />
                  <Text style={styles.cameraActionBtnText}>Take Photo</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.galleryActionBtn}
                  onPress={handlePickFromGallery}
                  activeOpacity={0.8}
                >
                  <Ionicons name="images-outline" size={15} color={COLORS.forest} />
                  <Text style={styles.galleryActionBtnText}>Upload</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.demoLinkBtn}
                  onPress={handleUseDemoPhoto}
                  activeOpacity={0.7}
                >
                  <Text style={styles.demoLinkText}>Demo ⚡</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* Prescribed Meal Tabs */}
          <Text style={styles.fieldHeading}>Prescribed Meal</Text>
          <View style={styles.tabsRow}>
            {mealSlotsList.map((m) => {
              const active = selectedSlot === m.id;
              return (
                <TouchableOpacity
                  key={m.id}
                  style={[styles.tabItem, active && styles.tabItemActive]}
                  onPress={() => setSelectedSlot(m.id)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.tabText, active && styles.tabTextActive]} numberOfLines={1}>
                    {m.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Portion Finished - Fits on 1 single line with no awkward wrapping! */}
          <Text style={styles.fieldHeading}>Portion Finished</Text>
          <View style={styles.portionSegmentRow}>
            {portionOptions.map((p) => {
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
            {oilOptions.map((oil) => {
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
            {saltOptions.map((level) => {
              const active = saltLevel === level;
              return (
                <TouchableOpacity
                  key={level}
                  style={[styles.chip, active && styles.chipActive]}
                  onPress={() => setSaltLevel(level)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>
                    {level}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Patient Note */}
          <Text style={styles.fieldHeading}>Note for Dietitian ✍️ (Optional)</Text>
          <TextInput
            style={styles.noteInput}
            value={patientNote}
            onChangeText={setPatientNote}
            placeholder="e.g., Felt full, spice level..."
            placeholderTextColor={COLORS.subtle}
            multiline
            numberOfLines={2}
          />

          {/* Submit Button */}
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
                <Ionicons name="cloud-upload-outline" size={17} color={COLORS.white} />
                <Text style={styles.submitBtnText}>Submit Meal Plate 🚀</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* Plate History Log Feed */}
        <View style={styles.historySection}>
          <Text style={styles.historyHeading}>Recent Plates 🍽️</Text>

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

              <Text style={styles.historyMeta}>
                {entry.consumedPercentage}% eaten • {entry.cookingOil} • {entry.saltLevel} Salt
              </Text>

              {entry.dietitianRemark && (
                <View style={styles.dietitianRemarkCard}>
                  <Ionicons name="chatbubble-ellipses" size={13} color="#059669" />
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
    backgroundColor: '#F5F7F5',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
  },

  card: {
    backgroundColor: COLORS.white,
    borderRadius: 24,
    padding: 18,
    marginBottom: 18,
    shadowColor: '#1A3020',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1B3B22',
  },
  cardSubtitle: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
    marginBottom: 14,
  },

  cameraPlaceholder: {
    backgroundColor: '#F3F6F4',
    borderRadius: 18,
    paddingVertical: 20,
    paddingHorizontal: 16,
    alignItems: 'center',
    marginBottom: 14,
  },
  cameraPromptText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1B3B22',
    marginTop: 6,
  },
  cameraPromptSub: {
    fontSize: 11,
    color: '#6B7280',
    marginTop: 1,
  },
  photoActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 14,
  },
  cameraActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#264329',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 12,
  },
  cameraActionBtnText: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: '700',
    marginLeft: 4,
  },
  galleryActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F5E9',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 12,
  },
  galleryActionBtnText: {
    color: '#264329',
    fontSize: 11,
    fontWeight: '700',
    marginLeft: 4,
  },
  demoLinkBtn: {
    paddingVertical: 7,
    paddingHorizontal: 6,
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
    marginBottom: 14,
  },
  previewImage: {
    width: '100%',
    height: 190,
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
    backgroundColor: 'rgba(255,255,255,0.94)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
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
    backgroundColor: 'rgba(220, 38, 38, 0.88)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  retakeText: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: '700',
    marginLeft: 3,
  },

  fieldHeading: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1B3B22',
    marginBottom: 7,
    marginTop: 10,
  },
  tabsRow: {
    flexDirection: 'row',
    backgroundColor: '#EDF2EE',
    borderRadius: 14,
    padding: 3,
    marginBottom: 6,
  },
  tabItem: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 12,
  },
  tabItemActive: {
    backgroundColor: COLORS.white,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 2,
  },
  tabText: {
    fontSize: 10.5,
    fontWeight: '600',
    color: '#6B7280',
  },
  tabTextActive: {
    color: '#1B3B22',
    fontWeight: '800',
  },

  // Portion Finished Segmented Row - perfectly single line!
  portionSegmentRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 6,
  },
  portionSegment: {
    flex: 1,
    backgroundColor: '#EDF2EE',
    paddingVertical: 9,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  portionSegmentActive: {
    backgroundColor: '#264329',
  },
  portionSegmentText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#4B5563',
  },
  portionSegmentTextActive: {
    color: COLORS.white,
    fontWeight: '800',
  },

  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 6,
  },
  chip: {
    backgroundColor: '#EDF2EE',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 12,
  },
  chipActive: {
    backgroundColor: '#E8F5E9',
  },
  chipText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#4B5563',
  },
  chipTextActive: {
    color: '#264329',
    fontWeight: '800',
  },

  noteInput: {
    backgroundColor: '#F5F7F5',
    borderRadius: 14,
    padding: 12,
    fontSize: 12,
    color: '#111827',
    minHeight: 48,
    textAlignVertical: 'top',
    marginBottom: 16,
  },

  submitBtn: {
    backgroundColor: '#264329',
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
    shadowColor: '#264329',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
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
    fontSize: 15,
    fontWeight: '800',
    color: '#1B3B22',
    marginBottom: 10,
    paddingHorizontal: 2,
  },
  historyCard: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 14,
    marginBottom: 12,
    shadowColor: '#1A3020',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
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
    color: '#1B3B22',
    marginTop: 1,
  },
  historyTime: {
    fontSize: 11,
    color: '#6B7280',
  },
  historyImage: {
    width: '100%',
    height: 135,
    borderRadius: 12,
    marginBottom: 8,
  },
  historyMeta: {
    fontSize: 11,
    color: '#6B7280',
    fontWeight: '500',
    marginBottom: 8,
  },
  dietitianRemarkCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#F0FDF4',
    padding: 9,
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
    marginTop: 1,
    lineHeight: 15,
  },
});
