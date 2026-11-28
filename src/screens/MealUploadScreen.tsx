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
  const [cookingOil, setCookingOil] = useState('Cold-pressed Mustard Oil (1 tsp)');
  const [saltLevel, setSaltLevel] = useState<'Low' | 'Medium' | 'Standard'>('Low');
  const [patientNote, setPatientNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [diaryEntries, setDiaryEntries] = useState<PlateDiaryEntry[]>([]);

  useEffect(() => {
    loadDiary();
  }, []);

  const loadDiary = async () => {
    const entries = await storage.getPlateDiary();
    setDiaryEntries(entries);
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

  const handleSubmitPlate = async () => {
    if (!photoUri) {
      Alert.alert('Plate Photo Required', 'Please photograph your meal plate before submitting for dietitian clinical review.');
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
        'Plate Submitted Successfully!',
        'Your meal plate has been recorded and queued for Dt. Ananya Gupta to review.',
        [{ text: 'View Diet', onPress: () => navigation.navigate('TodayDiet') }]
      );

      setPhotoUri(null);
      setPatientNote('');
      loadDiary();
    } catch (err: any) {
      Alert.alert('Submission Error', 'Failed to upload plate log. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      <Header
        title="Log Plate Diary"
        subtitle="Clinical Photo Compliance Review"
        onNotificationPress={() => navigation.navigate('Feedback')}
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Photo Capture Section */}
        <View style={styles.uploadCard}>
          <Text style={styles.cardTitle}>SNAP YOUR MEAL PLATE</Text>
          <Text style={styles.cardSubtitle}>
            Dietitians analyze portion size, oil glaze, and vegetable-to-carb ratios.
          </Text>

          {photoUri ? (
            <View style={styles.previewContainer}>
              <Image source={{ uri: photoUri }} style={styles.previewImage} />
              <TouchableOpacity
                style={styles.retakeBtn}
                onPress={() => setPhotoUri(null)}
              >
                <Ionicons name="trash-outline" size={16} color={COLORS.white} />
                <Text style={styles.retakeText}>Retake Photo</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.placeholderBox}>
              <Ionicons name="camera-outline" size={48} color={COLORS.muted} />
              <Text style={styles.placeholderText}>No plate photo selected</Text>
              <View style={styles.cameraRow}>
                <TouchableOpacity
                  style={styles.actionBtn}
                  onPress={handleCaptureCamera}
                  activeOpacity={0.8}
                >
                  <Ionicons name="camera" size={18} color={COLORS.white} />
                  <Text style={styles.actionBtnText}>Take Photo</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.actionBtn, styles.galleryBtn]}
                  onPress={handlePickFromGallery}
                  activeOpacity={0.8}
                >
                  <Ionicons name="images-outline" size={18} color={COLORS.forest} />
                  <Text style={[styles.actionBtnText, { color: COLORS.forest }]}>Gallery</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* Meal Slot Selector */}
          <Text style={styles.fieldLabel}>WHICH MEAL SLOT IS THIS?</Text>
          <View style={styles.slotPillRow}>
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
                  style={[styles.slotPill, active && styles.slotPillActive]}
                  onPress={() => setSelectedSlot(slot)}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.slotPillText, active && styles.slotPillTextActive]}>
                    {labels[slot]}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Portion Eaten Slider / Buttons */}
          <Text style={styles.fieldLabel}>HOW MUCH OF THE PLATE DID YOU FINISH?</Text>
          <View style={styles.portionRow}>
            {[100, 75, 50, 25].map((pct) => {
              const active = portionConsumed === pct;
              return (
                <TouchableOpacity
                  key={pct}
                  style={[styles.portionBtn, active && styles.portionBtnActive]}
                  onPress={() => setPortionConsumed(pct)}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.portionBtnText, active && styles.portionBtnTextActive]}>
                    {pct}% {pct === 100 ? '(Clean)' : ''}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Cooking Details */}
          <View style={styles.cookingRow}>
            <View style={{ flex: 1, marginRight: 8 }}>
              <Text style={styles.fieldLabel}>SALT LEVEL</Text>
              <View style={styles.saltGroup}>
                {(['Low', 'Medium', 'Standard'] as const).map((lvl) => (
                  <TouchableOpacity
                    key={lvl}
                    style={[styles.saltPill, saltLevel === lvl && styles.saltPillActive]}
                    onPress={() => setSaltLevel(lvl)}
                  >
                    <Text
                      style={[
                        styles.saltText,
                        saltLevel === lvl && styles.saltTextActive,
                      ]}
                    >
                      {lvl}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={{ flex: 1.2 }}>
              <Text style={styles.fieldLabel}>COOKING OIL</Text>
              <TextInput
                style={styles.oilInput}
                value={cookingOil}
                onChangeText={setCookingOil}
                placeholder="e.g. 1 tsp Mustard Oil"
                placeholderTextColor={COLORS.subtle}
              />
            </View>
          </View>

          {/* Note to Dietitian */}
          <Text style={styles.fieldLabel}>NOTE FOR DT. ANANYA (OPTIONAL)</Text>
          <TextInput
            style={styles.noteInput}
            value={patientNote}
            onChangeText={setPatientNote}
            placeholder="e.g. Substituted curd with buttermilk; felt full after 80%."
            placeholderTextColor={COLORS.subtle}
            multiline
            numberOfLines={2}
          />

          {/* Submit Button */}
          <TouchableOpacity
            style={[styles.submitBtn, submitting && styles.submitBtnDisabled]}
            onPress={handleSubmitPlate}
            disabled={submitting}
            activeOpacity={0.8}
          >
            {submitting ? (
              <ActivityIndicator color={COLORS.white} size="small" />
            ) : (
              <View style={styles.btnRow}>
                <Ionicons name="cloud-upload-outline" size={20} color={COLORS.white} />
                <Text style={styles.submitBtnText}>Submit Plate for Review</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* Recently Submitted Plate Diary */}
        <Text style={styles.sectionHeader}>PAST LOGGED PLATES ({diaryEntries.length})</Text>

        {diaryEntries.length === 0 ? (
          <View style={styles.emptyCard}>
            <Ionicons name="images-outline" size={32} color={COLORS.subtle} />
            <Text style={styles.emptyText}>No meal plates logged yet today.</Text>
            <Text style={styles.emptySubtext}>
              Take a quick photo of your breakfast or lunch to start building your clinical compliance score.
            </Text>
          </View>
        ) : (
          diaryEntries.map((item) => (
            <View key={item.id} style={styles.diaryCard}>
              <Image source={{ uri: item.imageUri }} style={styles.diaryThumb} />
              <View style={styles.diaryInfo}>
                <View style={styles.diaryTopRow}>
                  <Text style={styles.diaryTitle}>{item.slotTitle}</Text>
                  <Text style={styles.diaryTime}>{item.loggedAt}</Text>
                </View>
                <Text style={styles.diaryFood}>{item.foodName}</Text>
                <Text style={styles.diaryMeta}>
                  Portion: {item.consumedPercentage}% • Salt: {item.saltLevel}
                </Text>
                <View style={styles.statusPill}>
                  <Ionicons name="hourglass-outline" size={11} color={COLORS.amber} />
                  <Text style={styles.statusText}>Queued for Clinical RD Review</Text>
                </View>
              </View>
            </View>
          ))
        )}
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
  uploadCard: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 3,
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
    marginBottom: 14,
  },
  placeholderBox: {
    backgroundColor: COLORS.mintSubtle,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: COLORS.mintBorder,
    borderStyle: 'dashed',
    alignItems: 'center',
    paddingVertical: 24,
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  placeholderText: {
    fontSize: 12,
    color: COLORS.muted,
    fontWeight: '600',
    marginTop: 6,
    marginBottom: 14,
  },
  cameraRow: {
    flexDirection: 'row',
    gap: 12,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.forest,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
  },
  galleryBtn: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
  },
  actionBtnText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '800',
    marginLeft: 6,
  },
  previewContainer: {
    borderRadius: 14,
    overflow: 'hidden',
    position: 'relative',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
  },
  previewImage: {
    width: '100%',
    height: 220,
  },
  retakeBtn: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    backgroundColor: 'rgba(0,0,0,0.7)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
  },
  retakeText: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: '700',
    marginLeft: 4,
  },
  fieldLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.muted,
    letterSpacing: 0.8,
    marginTop: 10,
    marginBottom: 6,
  },
  slotPillRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  slotPill: {
    flex: 1,
    backgroundColor: COLORS.cream,
    paddingVertical: 8,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
  },
  slotPillActive: {
    backgroundColor: COLORS.forest,
    borderColor: COLORS.forest,
  },
  slotPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.forest,
  },
  slotPillTextActive: {
    color: COLORS.white,
  },
  portionRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  portionBtn: {
    flex: 1,
    backgroundColor: COLORS.cream,
    paddingVertical: 8,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
  },
  portionBtnActive: {
    backgroundColor: COLORS.orange,
    borderColor: COLORS.orange,
  },
  portionBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.forest,
  },
  portionBtnTextActive: {
    color: COLORS.white,
  },
  cookingRow: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  saltGroup: {
    flexDirection: 'row',
    gap: 4,
  },
  saltPill: {
    flex: 1,
    backgroundColor: COLORS.cream,
    paddingVertical: 7,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
  },
  saltPillActive: {
    backgroundColor: COLORS.forestLight,
    borderColor: COLORS.forestLight,
  },
  saltText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.forest,
  },
  saltTextActive: {
    color: COLORS.white,
  },
  oilInput: {
    backgroundColor: COLORS.cream,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
    height: 38,
    paddingHorizontal: 10,
    fontSize: 12,
    color: COLORS.dark,
  },
  noteInput: {
    backgroundColor: COLORS.cream,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 12,
    color: COLORS.dark,
    marginBottom: 16,
    textAlignVertical: 'top',
  },
  submitBtn: {
    backgroundColor: COLORS.forest,
    borderRadius: 14,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.forest,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  submitBtnDisabled: {
    opacity: 0.7,
  },
  btnRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  submitBtnText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '800',
    marginLeft: 8,
  },
  sectionHeader: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.muted,
    letterSpacing: 1,
    marginBottom: 12,
  },
  emptyCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
  },
  emptyText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.forest,
    marginTop: 8,
  },
  emptySubtext: {
    fontSize: 11,
    color: COLORS.muted,
    textAlign: 'center',
    marginTop: 4,
    lineHeight: 16,
    paddingHorizontal: 16,
  },
  diaryCard: {
    backgroundColor: COLORS.white,
    borderRadius: 14,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
  },
  diaryThumb: {
    width: 60,
    height: 60,
    borderRadius: 10,
    marginRight: 12,
  },
  diaryInfo: {
    flex: 1,
  },
  diaryTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  diaryTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.forest,
  },
  diaryTime: {
    fontSize: 10,
    color: COLORS.muted,
    fontWeight: '600',
  },
  diaryFood: {
    fontSize: 12,
    color: COLORS.dark,
    fontWeight: '600',
    marginTop: 2,
  },
  diaryMeta: {
    fontSize: 10,
    color: COLORS.muted,
    marginTop: 2,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.amberBg,
    alignSelf: 'flex-start',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    marginTop: 4,
    borderWidth: 1,
    borderColor: COLORS.amberBorder,
  },
  statusText: {
    fontSize: 9,
    color: COLORS.amber,
    fontWeight: '700',
    marginLeft: 4,
  },
});
