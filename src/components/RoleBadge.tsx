import type { UserRole } from '@/utils/domainValidator';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

interface RoleBadgeProps {
  role: UserRole;
}

export function RoleBadge({ role }: RoleBadgeProps) {
  const isAdmin = role === 'Admin';

  return (
    <View
      style={[
        styles.badge,
        isAdmin ? styles.adminBadge : styles.userBadge,
      ]}
    >
      <Text
        style={[
          styles.badgeText,
          isAdmin ? styles.adminText : styles.userText,
        ]}
      >
        {isAdmin ? 'ADMIN ROLE' : 'USER ROLE'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    alignSelf: 'flex-start',
    borderWidth: 1,
  },
  adminBadge: {
    backgroundColor: '#EEF2FF',
    borderColor: '#A5B4FC',
  },
  userBadge: {
    backgroundColor: '#F0FDF4',
    borderColor: '#86EFAC',
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  adminText: {
    color: '#3730A3',
  },
  userText: {
    color: '#166534',
  },
});
