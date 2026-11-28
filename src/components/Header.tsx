import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../theme/colors';

interface HeaderProps {
  title?: string;
  subtitle?: string;
  showBack?: boolean;
  onBackPress?: () => void;
  onNotificationPress?: () => void;
  unreadCount?: number;
}

export const Header: React.FC<HeaderProps> = ({
  title,
  subtitle,
  showBack,
  onBackPress,
  onNotificationPress,
  unreadCount = 2,
}) => {
  const insets = useSafeAreaInsets();
  // Safe top padding to avoid Android notch / status bar overlap
  const topPadding = Platform.OS === 'android' ? Math.max(insets.top, 24) : insets.top;

  return (
    <View style={[styles.container, { paddingTop: topPadding + 6 }]}>
      <View style={styles.contentRow}>
        {showBack ? (
          <View style={styles.leftGroup}>
            <TouchableOpacity
              onPress={onBackPress}
              style={styles.backButton}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons name="arrow-back" size={22} color={COLORS.forest} />
            </TouchableOpacity>
            <View style={styles.titleColumn}>
              <Text style={styles.screenTitle} numberOfLines={1}>
                {title}
              </Text>
              {subtitle ? (
                <Text style={styles.screenSubtitle} numberOfLines={1}>
                  {subtitle}
                </Text>
              ) : null}
            </View>
          </View>
        ) : (
          <View style={styles.leftGroup}>
            {/* Prominent Daily Drop Authentic Brand Logo */}
            <Image
              source={require('../../assets/daily_drop_logo.png')}
              style={styles.brandLogo}
              resizeMode="contain"
            />
            <View style={styles.clinicalTagPill}>
              <View style={styles.activeDot} />
              <Text style={styles.clinicalTagText}>CARE</Text>
            </View>
          </View>
        )}

        {/* Right side actions */}
        <View style={styles.rightGroup}>
          {onNotificationPress && (
            <TouchableOpacity
              style={styles.actionButton}
              onPress={onNotificationPress}
              activeOpacity={0.7}
            >
              <Ionicons name="chatbubble-ellipses-outline" size={20} color={COLORS.forest} />
              {unreadCount > 0 && (
                <View style={styles.unreadBadge}>
                  <Text style={styles.unreadBadgeText}>
                    {unreadCount}
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.mintBorder,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 2,
    paddingBottom: 10,
    paddingHorizontal: 16,
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 44,
  },
  leftGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  brandLogo: {
    width: 142,
    height: 32,
  },
  clinicalTagPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.mintSubtle,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
    marginLeft: 8,
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
  },
  activeDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#10B981',
    marginRight: 4,
  },
  clinicalTagText: {
    fontSize: 9,
    fontWeight: '900',
    color: COLORS.forestLight,
    letterSpacing: 0.8,
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: COLORS.mintSubtle,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  titleColumn: {
    flex: 1,
  },
  screenTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.forest,
  },
  screenSubtitle: {
    fontSize: 11,
    color: COLORS.muted,
    fontWeight: '500',
  },
  rightGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  actionButton: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: COLORS.mintSubtle,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.mintBorder,
    position: 'relative',
  },
  unreadBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    backgroundColor: COLORS.orange,
    minWidth: 17,
    height: 17,
    borderRadius: 8.5,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    borderWidth: 1.5,
    borderColor: COLORS.white,
  },
  unreadBadgeText: {
    color: COLORS.white,
    fontSize: 9,
    fontWeight: '900',
  },
});
