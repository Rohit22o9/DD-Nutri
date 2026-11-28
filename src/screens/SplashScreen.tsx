import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Image, Animated, Dimensions } from 'react-native';
import { COLORS } from '../theme/colors';
import { Ionicons } from '@expo/vector-icons';

interface SplashScreenProps {
  onFinish: () => void;
}

const { width } = Dimensions.get('window');

export const SplashScreen: React.FC<SplashScreenProps> = ({ onFinish }) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.92)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 900,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 40,
        friction: 7,
        useNativeDriver: true,
      }),
    ]).start();

    const timer = setTimeout(() => {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 400,
        useNativeDriver: true,
      }).start(() => {
        onFinish();
      });
    }, 2200);

    return () => clearTimeout(timer);
  }, []);

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.content, { opacity: fadeAnim, transform: [{ scale: scaleAnim }] }]}>
        <View style={styles.logoCard}>
          <Image
            source={require('../../assets/daily_drop_logo.png')}
            style={styles.logo}
            resizeMode="contain"
          />
        </View>

        <Text style={styles.brandTitle}>DAILY DROP</Text>
        <View style={styles.badgeRow}>
          <Text style={styles.subBrand}>NUTRITION & CLINICAL DIETETICS</Text>
        </View>

        <Text style={styles.tagline}>
          Precision Medical Nutrition • Macro Tuning • Plate Diary
        </Text>

        <View style={styles.securityTag}>
          <Ionicons name="lock-closed" size={12} color={COLORS.forestLight} />
          <Text style={styles.securityText}>End-to-End Encrypted Patient Health Data</Text>
        </View>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.cream,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  content: {
    alignItems: 'center',
    width: '100%',
  },
  logoCard: {
    width: 110,
    height: 110,
    borderRadius: 28,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.forest,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 8,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
  },
  logo: {
    width: 78,
    height: 78,
  },
  brandTitle: {
    fontSize: 26,
    fontWeight: '900',
    color: COLORS.forest,
    letterSpacing: 2.5,
    marginBottom: 4,
  },
  badgeRow: {
    backgroundColor: COLORS.mint,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
    marginBottom: 16,
  },
  subBrand: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.forest,
    letterSpacing: 1.2,
  },
  tagline: {
    fontSize: 13,
    color: COLORS.muted,
    textAlign: 'center',
    maxWidth: width * 0.8,
    lineHeight: 18,
    marginBottom: 32,
  },
  securityTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  securityText: {
    fontSize: 11,
    color: COLORS.muted,
    fontWeight: '600',
    marginLeft: 6,
  },
});
