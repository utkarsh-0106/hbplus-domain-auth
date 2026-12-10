import { RoleBadge } from '@/components/RoleBadge';
import { useAuth } from '@/context/AuthContext';
import {
  fetchWorkspaceUsers,
  setMemberRole,
  type UserProfile,
} from '@/services/userService';
import type { UserRole } from '@/utils/domainValidator';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

export default function DashboardScreen() {
  const { profile, signOut } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [workspaceUsers, setWorkspaceUsers] = useState<UserProfile[]>([]);
  const [loadingMembers, setLoadingMembers] = useState(false);
  const [updatingUid, setUpdatingUid] = useState<string | null>(null);
  const [adminStatusMessage, setAdminStatusMessage] = useState<string | null>(
    null
  );

  const isAdmin = profile?.role === 'Admin';

  const loadMembers = useCallback(async () => {
    if (!isAdmin) {
      return;
    }
    setLoadingMembers(true);
    setAdminStatusMessage(null);
    try {
      const members = await fetchWorkspaceUsers(25);
      setWorkspaceUsers(members);
    } catch {
      setAdminStatusMessage('Failed to load Firestore user directory.');
    } finally {
      setLoadingMembers(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    loadMembers();
  }, [loadMembers]);

  const handleToggleRole = async (member: UserProfile) => {
    if (!isAdmin || member.uid === profile?.uid) {
      return;
    }
    const nextRole: UserRole = member.role === 'Admin' ? 'User' : 'Admin';
    setUpdatingUid(member.uid);
    setAdminStatusMessage(null);
    try {
      await setMemberRole(member.uid, nextRole);
      setWorkspaceUsers((prev) =>
        prev.map((item) =>
          item.uid === member.uid ? { ...item, role: nextRole } : item
        )
      );
      setAdminStatusMessage(`Updated ${member.email} to ${nextRole}.`);
    } catch {
      setAdminStatusMessage(`Could not update role for ${member.email}.`);
    } finally {
      setUpdatingUid(null);
    }
  };

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await signOut();
    } finally {
      setIsLoggingOut(false);
    }
  };

  if (!profile) {
    return null;
  }

  const initials = profile.name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <ScrollView contentContainerStyle={styles.pageContainer}>
      <View style={styles.contentWrapper}>
        <View style={styles.topBar}>
          <View>
            <Text style={styles.eyebrow}>PROTECTED WORKSPACE</Text>
            <Text style={styles.pageTitle}>HBPlus Dashboard</Text>
          </View>

          <Pressable
            onPress={handleLogout}
            disabled={isLoggingOut}
            style={({ pressed }) => [
              styles.logoutButton,
              pressed && styles.logoutButtonPressed,
              isLoggingOut && styles.disabledButton,
            ]}
          >
            <Text style={styles.logoutText}>
              {isLoggingOut ? 'Signing out...' : 'Logout'}
            </Text>
          </Pressable>
        </View>

        <View style={styles.profileCard}>
          <View style={styles.profileHeader}>
            {profile.photoURL ? (
              <Image
                source={{ uri: profile.photoURL }}
                style={styles.avatarImage}
              />
            ) : (
              <View style={styles.avatarFallback}>
                <Text style={styles.avatarFallbackText}>{initials || 'HB'}</Text>
              </View>
            )}

            <View style={styles.profileIdentity}>
              <Text style={styles.userName}>{profile.name}</Text>
              <View style={styles.verifiedRow}>
                <View style={styles.verifiedBadge}>
                  <Text style={styles.verifiedBadgeText}>
                    Verified {profile.email}
                  </Text>
                </View>
              </View>
              <View style={styles.roleSpacer}>
                <RoleBadge role={profile.role} />
              </View>
            </View>
          </View>

          <View style={styles.metaGrid}>
            <View style={styles.metaBox}>
              <Text style={styles.metaLabel}>USER ID (UID)</Text>
              <Text style={styles.metaValue} numberOfLines={1}>
                {profile.uid}
              </Text>
            </View>
            <View style={styles.metaBox}>
              <Text style={styles.metaLabel}>ACCESS ROLE</Text>
              <Text style={styles.metaValue}>{profile.role}</Text>
            </View>
          </View>
        </View>

        {isAdmin ? (
          <View style={styles.adminPanel}>
            <View style={styles.adminHeaderRow}>
              <View>
                <Text style={styles.adminTitle}>Admin Controls & RBAC</Text>
                <Text style={styles.adminSubtitle}>
                  Manage workspace roles stored in Firestore `users` collection.
                </Text>
              </View>
              <Pressable
                onPress={loadMembers}
                disabled={loadingMembers}
                style={styles.refreshButton}
              >
                <Text style={styles.refreshButtonText}>
                  {loadingMembers ? 'Loading...' : 'Refresh Users'}
                </Text>
              </Pressable>
            </View>

            {adminStatusMessage ? (
              <View style={styles.statusBanner}>
                <Text style={styles.statusText}>{adminStatusMessage}</Text>
              </View>
            ) : null}

            {loadingMembers ? (
              <View style={styles.loaderBox}>
                <ActivityIndicator size="small" color="#2563EB" />
              </View>
            ) : (
              <View style={styles.memberList}>
                {workspaceUsers.map((member) => {
                  const isSelf = member.uid === profile.uid;
                  const isUpdating = updatingUid === member.uid;
                  return (
                    <View key={member.uid} style={styles.memberRow}>
                      <View style={styles.memberInfo}>
                        <Text style={styles.memberName}>{member.name}</Text>
                        <Text style={styles.memberEmail}>{member.email}</Text>
                      </View>
                      <View style={styles.memberActions}>
                        <RoleBadge role={member.role} />
                        <Pressable
                          disabled={isSelf || isUpdating}
                          onPress={() => handleToggleRole(member)}
                          style={({ pressed }) => [
                            styles.roleActionButton,
                            pressed && styles.roleActionPressed,
                            (isSelf || isUpdating) && styles.disabledButton,
                          ]}
                        >
                          <Text style={styles.roleActionText}>
                            {isSelf
                              ? 'Current Admin'
                              : isUpdating
                                ? 'Saving...'
                                : member.role === 'Admin'
                                  ? 'Demote to User'
                                  : 'Promote to Admin'}
                          </Text>
                        </Pressable>
                      </View>
                    </View>
                  );
                })}
              </View>
            )}
          </View>
        ) : (
          <View style={styles.standardCard}>
            <Text style={styles.standardTitle}>Standard Member Access</Text>
            <Text style={styles.standardText}>
              You are signed in as a standard <Text style={styles.bold}>User</Text>.
              Admin role controls are hidden for non-admin accounts and can be
              granted via `EXPO_PUBLIC_ADMIN_EMAILS` or Firestore.
            </Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  pageContainer: {
    flexGrow: 1,
    backgroundColor: '#F8FAFC',
    paddingVertical: 28,
    paddingHorizontal: 18,
  },
  contentWrapper: {
    width: '100%',
    maxWidth: 860,
    alignSelf: 'center',
    gap: 20,
  },
  topBar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    color: '#2563EB',
    marginBottom: 2,
  },
  pageTitle: {
    fontSize: 26,
    fontWeight: '700',
    color: '#0F172A',
  },
  logoutButton: {
    backgroundColor: '#0F172A',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    ...(Platform.OS === 'web' ? { cursor: 'pointer' as const } : {}),
  },
  logoutButtonPressed: {
    backgroundColor: '#1E293B',
  },
  logoutText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
  profileCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 22,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 18,
  },
  profileHeader: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 16,
  },
  avatarImage: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: '#E2E8F0',
  },
  avatarFallback: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: '#1D4ED8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarFallbackText: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '700',
  },
  profileIdentity: {
    flex: 1,
    minWidth: 200,
    gap: 6,
  },
  userName: {
    fontSize: 20,
    fontWeight: '700',
    color: '#0F172A',
  },
  verifiedRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  verifiedBadge: {
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#6EE7B7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  verifiedBadgeText: {
    color: '#065F46',
    fontSize: 12,
    fontWeight: '600',
  },
  roleSpacer: {
    marginTop: 2,
  },
  metaGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  metaBox: {
    flex: 1,
    minWidth: 200,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 10,
    padding: 12,
    gap: 4,
  },
  metaLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#64748B',
    letterSpacing: 0.6,
  },
  metaValue: {
    fontSize: 13,
    fontWeight: '600',
    color: '#0F172A',
  },
  adminPanel: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 22,
    borderWidth: 1,
    borderColor: '#C7D2FE',
    gap: 14,
  },
  adminHeaderRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  adminTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1E1B4B',
  },
  adminSubtitle: {
    fontSize: 13,
    color: '#475569',
    marginTop: 2,
  },
  refreshButton: {
    backgroundColor: '#EEF2FF',
    borderWidth: 1,
    borderColor: '#A5B4FC',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    ...(Platform.OS === 'web' ? { cursor: 'pointer' as const } : {}),
  },
  refreshButtonText: {
    color: '#3730A3',
    fontSize: 12,
    fontWeight: '700',
  },
  statusBanner: {
    backgroundColor: '#F0F9FF',
    borderWidth: 1,
    borderColor: '#BAE6FD',
    padding: 10,
    borderRadius: 8,
  },
  statusText: {
    color: '#0369A1',
    fontSize: 12,
    fontWeight: '600',
  },
  loaderBox: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  memberList: {
    gap: 10,
  },
  memberRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    padding: 12,
    borderRadius: 10,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  memberInfo: {
    gap: 2,
    minWidth: 190,
  },
  memberName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
  },
  memberEmail: {
    fontSize: 12,
    color: '#475569',
  },
  memberActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 10,
  },
  roleActionButton: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    ...(Platform.OS === 'web' ? { cursor: 'pointer' as const } : {}),
  },
  roleActionPressed: {
    backgroundColor: '#F1F5F9',
  },
  roleActionText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#0F172A',
  },
  standardCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 22,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 6,
  },
  standardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
  },
  standardText: {
    fontSize: 13,
    lineHeight: 20,
    color: '#475569',
  },
  bold: {
    fontWeight: '700',
    color: '#0F172A',
  },
  disabledButton: {
    opacity: 0.55,
  },
});
