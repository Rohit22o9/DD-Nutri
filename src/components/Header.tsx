import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { COLORS } from '../theme/colors';
import { Ionicons } from '@expo/vector-icons';

interface HeaderProps {
  title?: string;
  subtitle?: string;
  patientName?: string;
  showBack?: boolean;
  onBackPress?: () => void;
  onNotificationPress?: () => void;
  unreadCount?: number;
}

export const Header: React.FC<HeaderProps> = ({
  title,
  subtitle,
  patientName,
  showBack,
  onBackPress,
  onNotificationPress,
  unreadCount = 2,
}) => {
  return (
    <View style={styles.container}>
      <View style={styles.leftRow}>
        {showBack ? (
          <TouchableOpacity onPress={onBackPress} style={styles.iconButton} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <Ionicons name="arrow-back" size={24} color={COLORS.forest} />
          </TouchableOpacity>
        ) : (
          <Image
            source={require('../../assets/daily_drop_logo.png')}
            style={styles.logo}
            resizeMode="contain"
          />
        )}

        <View style={styles.textContainer}>
          {patientName ? (
            <>
              <View style={styles.patientBadge}>
                <View style={styles.onlineDot} />
                <Text style={styles.patientLabel}>CLINICAL CARE • ACTIVE</Text>
              </View>
              <Text style={styles.patientName} numberOfLines={1}>
                {patientName}
              </Text>
            </>
          ) : (
            <>
              <Text style={styles.title} numberOfLines={1}>
                {title || 'Daily Drop Nutrition'}
              </Text>
              {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
            </>
          )}
        </View>
      </View>

      <View style={styles.rightActions}>
        <TouchableOpacity
          style={styles.notifButton}
          onPress={onNotificationPress}
          activeOpacity={0.7}
        >
          <Ionicons name="notifications-outline" size={22} color={COLORS.forest} />
          {unreadCount > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{unreadCount}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.white,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.mintBorder,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  leftRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  logo: {
    width: 38,
    height: 38,
    borderRadius: 8,
  },
  iconButton: {
    padding: 6,
    marginRight: 6,
  },
  textContainer: {
    marginLeft: 12,
    flex: 1,
  },
  patientBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  onlineDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#10B981',
    marginRight: 6,
  },
  patientLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.forestLight,
    letterSpacing: 0.8,
  },
  patientName: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.forest,
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.forest,
  },
  subtitle: {
    fontSize: 11,
    color: COLORS.muted,
    fontWeight: '500',
    marginTop: 1,
  },
  rightActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  notifButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.mintSubtle,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: -2,
    right: -2,
    backgroundColor: COLORS.orange,
    width: 17,
    height: 17,
    borderRadius: 8.5,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: COLORS.white,
  },
  badgeText: {
    color: COLORS.white,
    fontSize: 9,
    fontWeight: '800',
  },
});
