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
    } catch {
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
        subtitle="Direct Clinical Guidance & Q&A"
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Pinned Clinical Prescription Banner - Clean, Warm, Borderless */}
        <View style={styles.prescriptionCard}>
          <View style={styles.prescriptionHeader}>
            <View style={styles.rxBadge}>
              <Text style={styles.rxBadgeText}>Rx</Text>
            </View>
            <View style={{ flex: 1, marginLeft: 10 }}>
              <Text style={styles.prescriptionLabel}>Tonight's Clinical Prescription</Text>
              <Text style={styles.prescriptionSub}>Light Digestive Dinner (07:30 PM - 08:30 PM)</Text>
            </View>
            <View style={styles.activePill}>
              <Text style={styles.activePillText}>Active</Text>
            </View>
          </View>

          <Text style={styles.prescriptionBody}>
            "Stick to the Vegetable Dalia Khichdi with 1 roasted papad. Please maintain low salt to manage overnight water balance, and drink 1 glass of warm water 30 minutes before bed."
          </Text>

          <View style={styles.doctorSignatureRow}>
            <Text style={styles.doctorSign}>— Dt. Ananya Gupta, M.Sc. Clinical Nutrition</Text>
          </View>
        </View>

        {/* Dietitian Header Profile Card */}
        <View style={styles.dietitianProfileCard}>
          <View style={styles.dietitianAvatar}>
            <Text style={styles.avatarInitials}>AG</Text>
          </View>
          <View style={styles.dietitianInfo}>
            <View style={styles.nameRow}>
              <Text style={styles.dietitianName}>Dt. Ananya Gupta</Text>
              <View style={styles.onlineBadge}>
                <View style={styles.onlineDot} />
                <Text style={styles.onlineText}>Online</Text>
              </View>
            </View>
            <Text style={styles.dietitianDegree}>Senior Clinical Nutritionist • Daily Drop Care</Text>
            <Text style={styles.consultHours}>Available Mon - Sat (10:00 AM - 07:00 PM)</Text>
          </View>
        </View>

        {/* Ask Question Card */}
        <View style={styles.askSectionCard}>
          <Text style={styles.askSectionTitle}>Ask Dt. Ananya a Question</Text>
          <Text style={styles.askSectionSub}>
            Direct response within 2 hours
          </Text>

          {/* Quick Prompt Pills */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.quickPromptScroll}>
            {quickPrompts.map((prompt, idx) => (
              <TouchableOpacity
                key={idx}
                style={styles.promptPill}
                onPress={() => handleQuickPrompt(prompt)}
                activeOpacity={0.7}
              >
                <Text style={styles.promptPillText}>{prompt}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <TextInput
            style={styles.askTextInput}
            value={questionText}
            onChangeText={setQuestionText}
            placeholder="Type your question or diet query..."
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
                <Ionicons name="paper-plane" size={15} color={COLORS.white} />
                <Text style={styles.sendBtnText}>Submit to Dietitian</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* Clinical Review History Feed */}
        <Text style={styles.feedHeader}>Past Meal Reviews</Text>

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

              {item.mealPhotoUri ? (
                <View style={styles.feedbackPhotoRow}>
                  <Image source={{ uri: item.mealPhotoUri }} style={styles.feedbackPhotoThumb} />
                  <View style={styles.photoVerifiedBadge}>
                    <Ionicons name="shield-checkmark" size={12} color="#059669" />
                    <Text style={styles.photoVerifiedText}>Plate Verified</Text>
                  </View>
                </View>
              ) : null}

              <Text style={styles.feedbackMessage}>{item.message}</Text>

              {/* Audio Note Bar */}
              {item.audioNoteDuration ? (
                <View style={styles.audioNoteBar}>
                  <TouchableOpacity style={styles.playBtn} activeOpacity={0.8}>
                    <Ionicons name="play" size={13} color={COLORS.white} />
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
                  <Ionicons name="bulb-outline" size={14} color={COLORS.forestLight} />
                  <Text style={styles.nextStepText}>
                    <Text style={{ fontWeight: '700' }}>Next Step: </Text>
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
    backgroundColor: '#F7F9F6',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 36,
  },

  prescriptionCard: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 18,
    marginBottom: 16,
    shadowColor: COLORS.orange,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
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
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.forest,
  },
  prescriptionSub: {
    fontSize: 11,
    color: COLORS.muted,
  },
  activePill: {
    backgroundColor: '#EBF5EE',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  activePillText: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.forestLight,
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
    fontWeight: '600',
    color: COLORS.muted,
  },

  dietitianProfileCard: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: '#1A3020',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  dietitianAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.forest,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  avatarInitials: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '800',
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
    fontSize: 14,
    fontWeight: '800',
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
    fontSize: 10,
    color: COLORS.subtle,
    marginTop: 2,
  },

  askSectionCard: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 16,
    marginBottom: 20,
    shadowColor: '#1A3020',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  askSectionTitle: {
    fontSize: 14,
    fontWeight: '800',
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
    backgroundColor: '#F0F5F1',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    marginRight: 8,
  },
  promptPillText: {
    fontSize: 11,
    color: COLORS.forest,
    fontWeight: '600',
  },
  askTextInput: {
    backgroundColor: '#F7FAF7',
    borderRadius: 12,
    padding: 12,
    fontSize: 12,
    color: COLORS.dark,
    marginBottom: 12,
    textAlignVertical: 'top',
    minHeight: 56,
  },
  sendBtn: {
    backgroundColor: COLORS.forest,
    borderRadius: 12,
    height: 44,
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
    fontSize: 12,
    fontWeight: '800',
    marginLeft: 6,
  },

  feedHeader: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.forest,
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  feedbackCard: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#1A3020',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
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
    width: 54,
    height: 54,
    borderRadius: 10,
    marginRight: 10,
  },
  photoVerifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  photoVerifiedText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#059669',
    marginLeft: 4,
  },
  feedbackMessage: {
    fontSize: 13,
    color: COLORS.dark,
    lineHeight: 18,
    marginBottom: 10,
  },
  audioNoteBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0F5F1',
    borderRadius: 10,
    padding: 8,
    marginBottom: 10,
  },
  playBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.forest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  audioTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.forest,
  },
  audioDuration: {
    fontSize: 9,
    color: COLORS.muted,
  },
  nextStepBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#F6FAF7',
    borderRadius: 8,
    padding: 8,
    marginBottom: 8,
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
