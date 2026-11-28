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
      // Seed with 1 initial sample diary plate for rich user experience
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

  // Demo helper so testing team / sir can test full upload experience instantly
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

      const newEntry = await mobileNutritionApi.submitPlateLog({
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
        'Your meal plate has been queued for Dt. Ananya Gupta. You will receive clinical feedback and next meal guidance within 2 hours.',
        [{ text: 'View Diet Plan', onPress: () => navigation.navigate('TodayDiet') }]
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

  const oilPresets = [
    'Mustard Oil (1 tsp)',
    'Olive Oil (1 tsp)',
    'Desi Ghee (0.5 tsp)',
    'Air-Fried / No Oil',
  ];

  return (
    <View style={styles.container}>
      <Header
        title="Log Plate Diary"
        subtitle="Clinical Photo Compliance & Satiety Review"
        onNotificationPress={() => navigation.navigate('Feedback')}
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Main Upload Card */}
        <View style={styles.uploadCard}>
          <View style={styles.cardHeader}>
            <View>
              <Text style={styles.cardTitle}>CAPTURE MEAL PLATE</Text>
              <Text style={styles.cardSubtitle}>
                Dietitians verify portion weights, oil sheen, and green vegetable ratios.
              </Text>
            </View>
            <View style={styles.aiTag}>
              <Ionicons name="sparkles" size={12} color={COLORS.orange} />
              <Text style={styles.aiTagText}>AI Plate Scan</Text>
            </View>
          </View>

          {photoUri ? (
            <View style={styles.previewContainer}>
              <Image source={{ uri: photoUri }} style={styles.previewImage} />
              <View style={styles.previewOverlay}>
                <View style={styles.verifiedTag}>
                  <Ionicons name="checkmark-circle" size={14} color="#10B981" />
                  <Text style={styles.verifiedText}>Plate In Focus</Text>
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
            <View style={styles.viewfinderBox}>
              <View style={styles.viewfinderCornerTL} />
              <View style={styles.viewfinderCornerTR} />
              <View style={styles.viewfinderCornerBL} />
              <View style={styles.viewfinderCornerBR} />

              <Ionicons name="camera-outline" size={44} color={COLORS.forest} />
              <Text style={styles.viewfinderTitle}>Align your food plate in frame</Text>
              <Text style={styles.viewfinderSub}>
                Natural overhead light gives the most accurate portion estimate
              </Text>

              <View style={styles.captureBtnRow}>
                <TouchableOpacity
                  style={styles.cameraBtn}
                  onPress={handleCaptureCamera}
                  activeOpacity={0.8}
                >
                  <Ionicons name="camera" size={18} color={COLORS.white} />
                  <Text style={styles.cameraBtnText}>Camera</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.galleryBtn}
                  onPress={handlePickFromGallery}
                  activeOpacity={0.8}
                >
                  <Ionicons name="images-outline" size={18} color={COLORS.forest} />
                  <Text style={styles.galleryBtnText}>Gallery</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.demoFillBtn}
                  onPress={handleUseDemoPhoto}
                  activeOpacity={0.8}
                >
                  <Ionicons name="flash-outline" size={16} color={COLORS.orangeHover} />
                  <Text style={styles.demoFillText}>Demo Plate</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* Meal Slot Selector */}
          <Text style={styles.fieldLabel}>WHICH PRESCRIBED MEAL IS THIS?</Text>
          <View style={styles.slotRow}>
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
                  style={[styles.slotChip, active && styles.slotChipActive]}
                  onPress={() => setSelectedSlot(slot)}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.slotChipText, active && styles.slotChipTextActive]}>
                    {labels[slot]}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Visual Portion Finished Selector */}
          <Text style={styles.fieldLabel}>HOW MUCH OF THE PLATE DID YOU FINISH?</Text>
          <View style={styles.portionButtonRow}>
            {[
              { pct: 100, label: '100% Clean', sub: 'Finished All', color: '#10B981' },
              { pct: 75, label: '75% Mostly', sub: 'A Little Left', color: COLORS.forestLight },
              { pct: 50, label: '50% Half', sub: 'Saved Half', color: COLORS.orange },
              { pct: 25, label: '25% A Bite', sub: 'A Few Bites', color: COLORS.urgent },
            ].map((p) => {
              const active = portionConsumed === p.pct;
              return (
                <TouchableOpacity
                  key={p.pct}
                  style={[
                    styles.portionCard,
                    active && { borderColor: p.color, backgroundColor: `${p.color}15` },
                  ]}
                  onPress={() => setPortionConsumed(p.pct)}
                  activeOpacity={0.8}
                >
                  <Text
                    style={[
                      styles.portionCardPct,
                      active && { color: p.color, fontWeight: '900' },
                    ]}
                  >
                    {p.pct}%
                  </Text>
                  <Text style={styles.portionCardSub}>{p.sub}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Cooking Oil Preset Chips */}
          <Text style={styles.fieldLabel}>COOKING OIL USED</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.oilChipScroll}>
            {oilPresets.map((oil) => {
              const active = cookingOil === oil;
              return (
                <TouchableOpacity
                  key={oil}
                  style={[styles.oilChip, active && styles.oilChipActive]}
                  onPress={() => setCookingOil(oil)}
                >
                  <Text style={[styles.oilChipText, active && styles.oilChipTextActive]}>
                    {oil}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* Salt Level & Patient Note */}
          <View style={styles.saltRow}>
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
                        styles.saltPillText,
                        saltLevel === lvl && styles.saltPillTextActive,
                      ]}
                    >
                      {lvl}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>

          <Text style={styles.fieldLabel}>NOTE TO DIETITIAN (OPTIONAL)</Text>
          <TextInput
            style={styles.patientNoteInput}
            value={patientNote}
            onChangeText={setPatientNote}
            placeholder="e.g. Swapped green chutney with curd; felt pleasantly full after 80%."
            placeholderTextColor={COLORS.subtle}
            multiline
            numberOfLines={2}
          />

          {/* Submit Plate Button */}
          <TouchableOpacity
            style={[styles.submitPlateBtn, submitting && styles.submitPlateBtnDisabled]}
            onPress={handleSubmitPlate}
            disabled={submitting}
            activeOpacity={0.85}
          >
            {submitting ? (
              <ActivityIndicator color={COLORS.white} size="small" />
            ) : (
              <View style={styles.submitBtnRow}>
                <Ionicons name="cloud-upload-outline" size={20} color={COLORS.white} />
                <Text style={styles.submitPlateText}>Submit Plate for Review</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* Plate Diary History Feed */}
        <View style={styles.historyHeaderRow}>
          <Text style={styles.historySectionTitle}>TODAY'S LOGGED PLATES ({diaryEntries.length})</Text>
        </View>

        {diaryEntries.map((item) => (
          <View key={item.id} style={styles.historyCard}>
            <Image source={{ uri: item.imageUri }} style={styles.historyThumb} />
            <View style={styles.historyInfo}>
              <View style={styles.historyTopRow}>
                <Text style={styles.historySlotTitle}>{item.slotTitle}</Text>
                <Text style={styles.historyTime}>{item.loggedAt}</Text>
              </View>

              <Text style={styles.historyFood}>{item.foodName}</Text>
              
              <View style={styles.historyMetaPills}>
                <View style={styles.metaPill}>
                  <Text style={styles.metaPillText}>{item.consumedPercentage}% Finished</Text>
                </View>
                <View style={styles.metaPill}>
                  <Text style={styles.metaPillText}>{item.cookingOil}</Text>
                </View>
              </View>

              {item.dietitianRemark ? (
                <View style={styles.rdRemarkBox}>
                  <Ionicons name="chatbubble-ellipses" size={13} color={COLORS.forest} />
                  <Text style={styles.rdRemarkText}>
                    <Text style={{ fontWeight: '800' }}>Dt. Ananya: </Text>
                    {item.dietitianRemark}
                  </Text>
                </View>
              ) : (
                <View style={styles.queuedBadge}>
                  <Ionicons name="hourglass-outline" size={11} color={COLORS.amber} />
                  <Text style={styles.queuedText}>Queued for Dietitian Review</Text>
                </View>
              )}
            </View>
          </View>
        ))}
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
    paddingBottom: 32,
  },
  uploadCard: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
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
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 14,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: COLORS.forest,
  },
  cardSubtitle: {
    fontSize: 11,
    color: COLORS.muted,
    marginTop: 2,
    maxWidth: '85%',
    lineHeight: 15,
  },
  aiTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.orangeLight,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#F9CCA5',
  },
  aiTagText: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.orangeHover,
    marginLeft: 4,
  },
  viewfinderBox: {
    backgroundColor: COLORS.mintSubtle,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: COLORS.mintBorder,
    borderStyle: 'dashed',
    alignItems: 'center',
    paddingVertical: 24,
    paddingHorizontal: 16,
    marginBottom: 16,
    position: 'relative',
  },
  viewfinderCornerTL: {
    position: 'absolute',
    top: 10,
    left: 10,
    width: 14,
    height: 14,
    borderTopWidth: 2,
    borderLeftWidth: 2,
    borderColor: COLORS.forest,
  },
  viewfinderCornerTR: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 14,
    height: 14,
    borderTopWidth: 2,
    borderRightWidth: 2,
    borderColor: COLORS.forest,
  },
  viewfinderCornerBL: {
    position: 'absolute',
    bottom: 10,
    left: 10,
    width: 14,
    height: 14,
    borderBottomWidth: 2,
    borderLeftWidth: 2,
    borderColor: COLORS.forest,
  },
  viewfinderCornerBR: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    width: 14,
    height: 14,
    borderBottomWidth: 2,
    borderRightWidth: 2,
    borderColor: COLORS.forest,
  },
  viewfinderTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.forest,
    marginTop: 8,
  },
  viewfinderSub: {
    fontSize: 11,
    color: COLORS.muted,
    textAlign: 'center',
    marginTop: 2,
    marginBottom: 14,
    maxWidth: '90%',
  },
  captureBtnRow: {
    flexDirection: 'row',
    gap: 8,
  },
  cameraBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.forest,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
  },
  cameraBtnText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '800',
    marginLeft: 6,
  },
  galleryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
  },
  galleryBtnText: {
    color: COLORS.forest,
    fontSize: 12,
    fontWeight: '800',
    marginLeft: 6,
  },
  demoFillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.orangeLight,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#F9CCA5',
  },
  demoFillText: {
    color: COLORS.orangeHover,
    fontSize: 11,
    fontWeight: '800',
    marginLeft: 4,
  },
  previewContainer: {
    borderRadius: 16,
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
  previewOverlay: {
    position: 'absolute',
    bottom: 12,
    left: 12,
    right: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  verifiedTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.95)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  verifiedText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#059669',
    marginLeft: 4,
  },
  retakeBtn: {
    backgroundColor: 'rgba(0,0,0,0.75)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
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
  slotRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  slotChip: {
    flex: 1,
    backgroundColor: COLORS.cream,
    paddingVertical: 9,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
  },
  slotChipActive: {
    backgroundColor: COLORS.forest,
    borderColor: COLORS.forest,
  },
  slotChipText: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.forest,
  },
  slotChipTextActive: {
    color: COLORS.white,
  },
  portionButtonRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  portionCard: {
    flex: 1,
    backgroundColor: COLORS.cream,
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: COLORS.mintBorder,
  },
  portionCardPct: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.forest,
  },
  portionCardSub: {
    fontSize: 9,
    color: COLORS.muted,
    marginTop: 2,
    fontWeight: '600',
  },
  oilChipScroll: {
    marginBottom: 10,
  },
  oilChip: {
    backgroundColor: COLORS.cream,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    marginRight: 8,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
  },
  oilChipActive: {
    backgroundColor: COLORS.forestLight,
    borderColor: COLORS.forestLight,
  },
  oilChipText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.forest,
  },
  oilChipTextActive: {
    color: COLORS.white,
  },
  saltRow: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  saltGroup: {
    flexDirection: 'row',
    gap: 6,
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
    backgroundColor: COLORS.orange,
    borderColor: COLORS.orange,
  },
  saltPillText: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.forest,
  },
  saltPillTextActive: {
    color: COLORS.white,
  },
  patientNoteInput: {
    backgroundColor: COLORS.cream,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 12,
    color: COLORS.dark,
    marginBottom: 16,
    textAlignVertical: 'top',
  },
  submitPlateBtn: {
    backgroundColor: COLORS.forest,
    borderRadius: 14,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.forest,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 5,
    elevation: 3,
  },
  submitPlateBtnDisabled: {
    opacity: 0.7,
  },
  submitBtnRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  submitPlateText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '800',
    marginLeft: 8,
  },
  historyHeaderRow: {
    marginBottom: 10,
  },
  historySectionTitle: {
    fontSize: 11,
    fontWeight: '900',
    color: COLORS.muted,
    letterSpacing: 1,
  },
  historyCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
  },
  historyThumb: {
    width: 68,
    height: 68,
    borderRadius: 12,
    marginRight: 12,
    backgroundColor: COLORS.cream,
  },
  historyInfo: {
    flex: 1,
  },
  historyTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  historySlotTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.forest,
  },
  historyTime: {
    fontSize: 10,
    color: COLORS.muted,
    fontWeight: '600',
  },
  historyFood: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.dark,
    marginTop: 2,
    marginBottom: 4,
  },
  historyMetaPills: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 6,
  },
  metaPill: {
    backgroundColor: COLORS.mintSubtle,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
  },
  metaPillText: {
    fontSize: 9,
    color: COLORS.forestDark,
    fontWeight: '700',
  },
  rdRemarkBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: COLORS.mint,
    padding: 6,
    borderRadius: 8,
    marginTop: 2,
  },
  rdRemarkText: {
    fontSize: 10,
    color: COLORS.forestDark,
    marginLeft: 5,
    flex: 1,
    lineHeight: 14,
  },
  queuedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.amberBg,
    alignSelf: 'flex-start',
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.amberBorder,
  },
  queuedText: {
    fontSize: 9,
    color: COLORS.amber,
    fontWeight: '800',
    marginLeft: 4,
  },
});
