import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../theme/colors';
import { Header } from '../components/Header';
import { DietitianFeedbackItem } from '../types';
import { mobileNutritionApi, DEFAULT_FEEDBACK_ITEMS } from '../services/api';

export const FeedbackScreen = ({ navigation }: any) => {
  const [feedbacks, setFeedbacks] = useState<DietitianFeedbackItem[]>(DEFAULT_FEEDBACK_ITEMS);
  const [questionText, setQuestionText] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    loadFeedback();
  }, []);

  const loadFeedback = async () => {
    try {
      const data = await mobileNutritionApi.getDietitianFeedback();
      setFeedbacks(data);
    } catch {
      setFeedbacks(DEFAULT_FEEDBACK_ITEMS);
    }
  };

  const handleSendQuestion = async () => {
    if (!questionText.trim()) {
      Alert.alert('Empty Message', 'Please enter your question for the clinical dietitian.');
      return;
    }

    setSending(true);
    try {
      const res = await mobileNutritionApi.sendDietitianQuestion(questionText.trim());
      Alert.alert('Question Sent! 📩', res.message);
      setQuestionText('');
    } catch (err: any) {
      Alert.alert('Error', 'Unable to send question right now. Please try again.');
    } finally {
      setSending(false);
    }
  };

  const handleQuickPrompt = (prompt: string) => {
    setQuestionText(prompt);
  };

  const quickPrompts = [
    'Can I eat out tonight? What should I order?',
    'Feeling mild bloating after lunch.',
    'Can I replace curd with salted chaas?',
    'My dinner will be delayed by 1 hour.',
  ];

  return (
    <View style={styles.container}>
      <Header
        title="Dietitian Care Feed"
        subtitle="Direct Clinical Remarks & Audio Guidance"
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Pinned "Next Meal Clinical Prescription" Banner */}
        <View style={styles.prescriptionCard}>
          <View style={styles.prescriptionHeader}>
            <View style={styles.rxBadge}>
              <Text style={styles.rxBadgeText}>Rx</Text>
            </View>
            <View style={{ flex: 1, marginLeft: 8 }}>
              <Text style={styles.prescriptionLabel}>TONIGHT'S CLINICAL PRESCRIPTION</Text>
              <Text style={styles.prescriptionSub}>Light Digestive Dinner (07:30 PM - 08:30 PM)</Text>
            </View>
            <View style={styles.verifiedTag}>
              <Ionicons name="shield-checkmark" size={14} color={COLORS.forest} />
              <Text style={styles.verifiedTagText}>Active</Text>
            </View>
          </View>

          <Text style={styles.prescriptionBody}>
            "Stick to the Vegetable Dalia Khichdi with 1 roasted papad. Please maintain low salt to manage overnight water balance, and drink 1 glass of warm water 30 minutes before bed."
          </Text>

          <View style={styles.doctorSignatureRow}>
            <Text style={styles.doctorSign}>— Dt. Ananya Gupta, M.Sc. Clinical Nutrition</Text>
          </View>
        </View>

        {/* Assigned Clinical Nutritionist Profile */}
        <View style={styles.dietitianProfileCard}>
          <View style={styles.dietitianAvatar}>
            <Text style={styles.avatarInitials}>AG</Text>
          </View>
          <View style={styles.dietitianInfo}>
            <View style={styles.nameRow}>
              <Text style={styles.dietitianName}>Dt. Ananya Gupta</Text>
              <View style={styles.onlineBadge}>
                <View style={styles.onlineDot} />
                <Text style={styles.onlineText}>Available</Text>
              </View>
            </View>
            <Text style={styles.dietitianDegree}>Senior Clinical Nutritionist • Daily Drop Care</Text>
            <Text style={styles.consultHours}>Consultation: Mon - Sat (10:00 AM - 07:00 PM)</Text>
          </View>
        </View>

        {/* Ask Question to RD */}
        <View style={styles.askSectionCard}>
          <Text style={styles.askSectionTitle}>Ask Dt. Ananya a Clinical Question</Text>
          <Text style={styles.askSectionSub}>
            Direct response within 2 hours • Reviewed by certified clinical staff
          </Text>

          {/* Quick Prompt Pills */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.quickPromptScroll}>
            {quickPrompts.map((prompt, idx) => (
              <TouchableOpacity
                key={idx}
                style={styles.promptPill}
                onPress={() => handleQuickPrompt(prompt)}
              >
                <Text style={styles.promptPillText}>{prompt}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <TextInput
            style={styles.askTextInput}
            value={questionText}
            onChangeText={setQuestionText}
            placeholder="Type your question or query..."
            placeholderTextColor={COLORS.subtle}
            multiline
            numberOfLines={3}
          />

          <TouchableOpacity
            style={[styles.sendBtn, sending && styles.sendBtnDisabled]}
            onPress={handleSendQuestion}
            disabled={sending}
            activeOpacity={0.85}
          >
            {sending ? (
              <ActivityIndicator color={COLORS.white} size="small" />
            ) : (
              <View style={styles.sendBtnRow}>
                <Ionicons name="paper-plane" size={16} color={COLORS.white} />
                <Text style={styles.sendBtnText}>Submit Question to Dietitian</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* Clinical Review History Feed */}
        <Text style={styles.feedHeader}>PAST MEAL REVIEWS & REMARKS</Text>

        {feedbacks.map((item) => {
          const isPositive = item.sentiment === 'positive';
          return (
            <View key={item.id} style={styles.feedbackCard}>
              <View style={styles.feedbackTop}>
                <View style={styles.feedbackSlotTag}>
                  <Ionicons
                    name={isPositive ? 'checkmark-circle' : 'alert-circle'}
                    size={16}
                    color={isPositive ? '#059669' : COLORS.orangeHover}
                  />
                  <Text style={[styles.feedbackSlotText, { color: isPositive ? '#059669' : COLORS.orangeHover }]}>
                    {item.mealSlotTitle}
                  </Text>
                </View>
                <Text style={styles.feedbackTime}>{item.timestamp}</Text>
              </View>

              {/* Meal Photo Thumbnail if present */}
              {item.mealPhotoUri ? (
                <View style={styles.feedbackPhotoRow}>
                  <Image source={{ uri: item.mealPhotoUri }} style={styles.feedbackPhotoThumb} />
                  <View style={styles.photoVerifiedBadge}>
                    <Ionicons name="shield-checkmark" size={12} color={COLORS.forest} />
                    <Text style={styles.photoVerifiedText}>Plate Verified</Text>
                  </View>
                </View>
              ) : null}

              <Text style={styles.feedbackMessage}>{item.message}</Text>

              {/* Audio Note Bar */}
              {item.audioNoteDuration ? (
                <View style={styles.audioNoteBar}>
                  <TouchableOpacity style={styles.playBtn}>
                    <Ionicons name="play" size={14} color={COLORS.white} />
                  </TouchableOpacity>
                  <View style={{ flex: 1, marginLeft: 10 }}>
                    <Text style={styles.audioTitle}>Dietitian Voice Guidance Note</Text>
                    <Text style={styles.audioDuration}>{item.audioNoteDuration} mins • Tap to listen</Text>
                  </View>
                </View>
              ) : null}

              {/* Next Meal Action */}
              {item.nextMealGuidance ? (
                <View style={styles.nextStepBox}>
                  <Ionicons name="bulb-outline" size={15} color={COLORS.forestLight} />
                  <Text style={styles.nextStepText}>
                    <Text style={{ fontWeight: '800' }}>Next Step: </Text>
                    {item.nextMealGuidance}
                  </Text>
                </View>
              ) : null}

              <Text style={styles.feedbackSign}>Reviewed by {item.dietitianName}</Text>
            </View>
          );
        })}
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
  prescriptionCard: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1.5,
    borderColor: '#F9CCA5',
    shadowColor: COLORS.orange,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  prescriptionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  rxBadge: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: COLORS.orange,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rxBadgeText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '900',
    fontStyle: 'italic',
  },
  prescriptionLabel: {
    fontSize: 11,
    fontWeight: '900',
    color: COLORS.orangeHover,
    letterSpacing: 0.5,
  },
  prescriptionSub: {
    fontSize: 10,
    color: COLORS.muted,
  },
  verifiedTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.mint,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
  },
  verifiedTagText: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.forest,
    marginLeft: 3,
  },
  prescriptionBody: {
    fontSize: 13,
    color: COLORS.dark,
    lineHeight: 19,
    fontStyle: 'italic',
    marginBottom: 8,
  },
  doctorSignatureRow: {
    alignItems: 'flex-end',
  },
  doctorSign: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.muted,
  },
  dietitianProfileCard: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
  },
  dietitianAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.forest,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  avatarInitials: {
    color: COLORS.white,
    fontSize: 17,
    fontWeight: '900',
  },
  dietitianInfo: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dietitianName: {
    fontSize: 15,
    fontWeight: '900',
    color: COLORS.forest,
  },
  onlineBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  onlineDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#10B981',
    marginRight: 4,
  },
  onlineText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#059669',
  },
  dietitianDegree: {
    fontSize: 11,
    color: COLORS.muted,
    marginTop: 1,
  },
  consultHours: {
    fontSize: 9,
    color: COLORS.subtle,
    marginTop: 2,
  },
  askSectionCard: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
  },
  askSectionTitle: {
    fontSize: 14,
    fontWeight: '900',
    color: COLORS.forest,
  },
  askSectionSub: {
    fontSize: 11,
    color: COLORS.muted,
    marginTop: 2,
    marginBottom: 10,
  },
  quickPromptScroll: {
    marginBottom: 10,
  },
  promptPill: {
    backgroundColor: COLORS.cream,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    marginRight: 8,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
  },
  promptPillText: {
    fontSize: 11,
    color: COLORS.forest,
    fontWeight: '600',
  },
  askTextInput: {
    backgroundColor: COLORS.cream,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
    padding: 12,
    fontSize: 12,
    color: COLORS.dark,
    marginBottom: 12,
    textAlignVertical: 'top',
  },
  sendBtn: {
    backgroundColor: COLORS.forest,
    borderRadius: 12,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtnDisabled: {
    opacity: 0.7,
  },
  sendBtnRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sendBtnText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '800',
    marginLeft: 6,
  },
  feedHeader: {
    fontSize: 11,
    fontWeight: '900',
    color: COLORS.muted,
    letterSpacing: 1,
    marginBottom: 12,
  },
  feedbackCard: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 5,
    elevation: 2,
  },
  feedbackTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  feedbackSlotTag: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  feedbackSlotText: {
    fontSize: 12,
    fontWeight: '800',
    marginLeft: 5,
  },
  feedbackTime: {
    fontSize: 10,
    color: COLORS.muted,
    fontWeight: '600',
  },
  feedbackPhotoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  feedbackPhotoThumb: {
    width: 60,
    height: 60,
    borderRadius: 10,
    marginRight: 10,
  },
  photoVerifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.mint,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  photoVerifiedText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.forest,
    marginLeft: 4,
  },
  feedbackMessage: {
    fontSize: 13,
    color: COLORS.dark,
    lineHeight: 19,
    marginBottom: 10,
  },
  audioNoteBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.mintSubtle,
    borderRadius: 10,
    padding: 8,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
  },
  playBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: COLORS.forest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  audioTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.forest,
  },
  audioDuration: {
    fontSize: 9,
    color: COLORS.muted,
  },
  nextStepBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: COLORS.mintSubtle,
    borderRadius: 8,
    padding: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
  },
  nextStepText: {
    fontSize: 11,
    color: COLORS.forestDark,
    lineHeight: 15,
    marginLeft: 6,
    flex: 1,
  },
  feedbackSign: {
    fontSize: 10,
    color: COLORS.subtle,
    textAlign: 'right',
    fontStyle: 'italic',
  },
});
