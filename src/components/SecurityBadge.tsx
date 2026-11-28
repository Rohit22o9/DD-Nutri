import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../theme/colors';

interface SecurityBadgeProps {
  label?: string;
  sublabel?: string;
}

export const SecurityBadge: React.FC<SecurityBadgeProps> = ({
  label = 'HIPAA Compliant & Clinical 256-Bit SSL Encrypted',
  sublabel = 'Your health vitals, dietary logs, and meal photos are strictly confidential.',
}) => {
  return (
    <View style={styles.card}>
      <View style={styles.iconContainer}>
        <Ionicons name="shield-checkmark" size={18} color={COLORS.forest} />
      </View>
      <View style={styles.content}>
        <Text style={styles.label}>{label}</Text>
        {sublabel ? <Text style={styles.sublabel}>{sublabel}</Text> : null}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.mintSubtle,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
    marginVertical: 10,
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
  },
  content: {
    flex: 1,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.forestDark,
    letterSpacing: 0.2,
  },
  sublabel: {
    fontSize: 10,
    color: COLORS.muted,
    marginTop: 2,
    lineHeight: 14,
  },
});
