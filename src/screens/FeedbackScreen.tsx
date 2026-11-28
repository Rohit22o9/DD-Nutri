import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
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
      Alert.alert('Question Sent', res.message);
      setQuestionText('');
    } catch (err: any) {
      Alert.alert('Error', 'Unable to send question right now. Please try again.');
    } finally {
      setSending(false);
    }
  };

  return (
    <View style={styles.container}>
      <Header
        title="Dietitian Care Feed"
        subtitle="Clinical Remarks & Next Meal Guidance"
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Pinned "Next Meal Guidance" Banner */}
        <View style={styles.guidanceBanner}>
          <View style={styles.guidanceHeader}>
            <Ionicons name="sparkles" size={18} color={COLORS.orange} />
            <Text style={styles.guidanceTitle}>NEXT MEAL CLINICAL PRESCRIPTION</Text>
          </View>
          <Text style={styles.guidanceText}>
            "For dinner, favor Vegetable Dalia Khichdi. Ensure salt remains low to prevent overnight water retention. Have a cup of warm water 30 minutes before sleep."
          </Text>
          <View style={styles.guidanceAuthor}>
            <Text style={styles.authorName}>— Dt. Ananya Gupta, M.Sc. Clinical Nutrition</Text>
          </View>
        </View>

        {/* Assigned Clinical RD Profile Card */}
        <View style={styles.dietitianCard}>
          <View style={styles.dietitianAvatar}>
            <Ionicons name="medical" size={24} color={COLORS.white} />
          </View>
          <View style={styles.dietitianInfo}>
            <Text style={styles.dietitianName}>Dt. Ananya Gupta</Text>
            <Text style={styles.dietitianTitle}>Senior Clinical Nutritionist • Daily Drop</Text>
            <View style={styles.statusRow}>
              <View style={styles.statusDot} />
              <Text style={styles.statusLabel}>Monitoring Active • Case: Priya Sharma</Text>
            </View>
          </View>
        </View>

        {/* Ask Question to RD */}
        <View style={styles.askCard}>
          <Text style={styles.askTitle}>Ask Dt. Ananya a Clinical Question</Text>
          <Text style={styles.askSubtitle}>
            e.g. "Can I replace peanuts with walnuts in evening snack due to mild bloating?"
          </Text>
          <TextInput
            style={styles.askInput}
            value={questionText}
            onChangeText={setQuestionText}
            placeholder="Type your question or meal substitution query..."
            placeholderTextColor={COLORS.subtle}
            multiline
            numberOfLines={3}
          />
          <TouchableOpacity
            style={[styles.sendBtn, sending && styles.sendBtnDisabled]}
            onPress={handleSendQuestion}
            disabled={sending}
            activeOpacity={0.8}
          >
            {sending ? (
              <ActivityIndicator color={COLORS.white} size="small" />
            ) : (
              <View style={styles.btnRow}>
                <Ionicons name="paper-plane" size={16} color={COLORS.white} />
                <Text style={styles.sendBtnText}>Submit to Dietitian</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* Clinical Review History Feed */}
        <Text style={styles.sectionHeader}>PAST MEAL REVIEWS & REMARKS</Text>

        {feedbacks.map((item) => {
          const isPositive = item.sentiment === 'positive';
          return (
            <View key={item.id} style={styles.feedbackCard}>
              <View style={styles.cardTop}>
                <View style={styles.badgeWrap}>
                  <Ionicons
                    name={isPositive ? 'checkmark-circle' : 'information-circle'}
                    size={16}
                    color={isPositive ? COLORS.forest : COLORS.orange}
                  />
                  <Text style={[styles.slotTag, { color: isPositive ? COLORS.forest : COLORS.orangeHover }]}>
                    {item.mealSlotTitle}
                  </Text>
                </View>
                <Text style={styles.timeTag}>{item.timestamp}</Text>
              </View>

              <Text style={styles.messageText}>{item.message}</Text>

              {item.nextMealGuidance ? (
                <View style={styles.tipBox}>
                  <Ionicons name="bulb-outline" size={14} color={COLORS.forestLight} />
                  <Text style={styles.tipText}>
                    <Text style={{ fontWeight: '800' }}>Next Step: </Text>
                    {item.nextMealGuidance}
                  </Text>
                </View>
              ) : null}

              <Text style={styles.reviewerSignature}>Reviewed by {item.dietitianName}</Text>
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
    paddingBottom: 30,
  },
  guidanceBanner: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1.5,
    borderColor: '#F9CCA5',
    shadowColor: COLORS.orange,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  guidanceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  guidanceTitle: {
    fontSize: 11,
    fontWeight: '900',
    color: COLORS.orangeHover,
    letterSpacing: 0.8,
    marginLeft: 6,
  },
  guidanceText: {
    fontSize: 13,
    color: COLORS.dark,
    lineHeight: 19,
    fontStyle: 'italic',
  },
  guidanceAuthor: {
    marginTop: 8,
    alignItems: 'flex-end',
  },
  authorName: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.muted,
  },
  dietitianCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
  },
  dietitianAvatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: COLORS.forest,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  dietitianInfo: {
    flex: 1,
  },
  dietitianName: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.forest,
  },
  dietitianTitle: {
    fontSize: 11,
    color: COLORS.muted,
    marginTop: 1,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#10B981',
    marginRight: 5,
  },
  statusLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.forestLight,
  },
  askCard: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
  },
  askTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.forest,
  },
  askSubtitle: {
    fontSize: 11,
    color: COLORS.muted,
    marginTop: 2,
    marginBottom: 10,
  },
  askInput: {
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
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtnDisabled: {
    opacity: 0.7,
  },
  btnRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sendBtnText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '800',
    marginLeft: 6,
  },
  sectionHeader: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.muted,
    letterSpacing: 1,
    marginBottom: 12,
  },
  feedbackCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  badgeWrap: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  slotTag: {
    fontSize: 12,
    fontWeight: '800',
    marginLeft: 5,
  },
  timeTag: {
    fontSize: 10,
    color: COLORS.muted,
    fontWeight: '600',
  },
  messageText: {
    fontSize: 13,
    color: COLORS.dark,
    lineHeight: 19,
    marginBottom: 10,
  },
  tipBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: COLORS.mintSubtle,
    borderRadius: 8,
    padding: 8,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
    marginBottom: 8,
  },
  tipText: {
    fontSize: 11,
    color: COLORS.forestDark,
    lineHeight: 15,
    marginLeft: 6,
    flex: 1,
  },
  reviewerSignature: {
    fontSize: 10,
    color: COLORS.subtle,
    textAlign: 'right',
    fontStyle: 'italic',
  },
});
