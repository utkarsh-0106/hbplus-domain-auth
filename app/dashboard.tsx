import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../src/config/firebase';
import { signOutCurrentUser } from '../src/services/authService';

interface UserProfile {
  uid: string;
  email: string;
  displayName?: string | null;
  role?: 'Admin' | 'User' | string;
}

export default function DashboardScreen() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    let active = true;
    const loadProfile = async () => {
      const currentUser = auth.currentUser;
      if (!currentUser) {
        if (active) setLoading(false);
        return;
      }

      try {
        const snap = await getDoc(doc(db, 'users', currentUser.uid));
        if (active) {
          if (snap.exists()) {
            setProfile(snap.data() as UserProfile);
          } else {
            setProfile({
              uid: currentUser.uid,
              email: currentUser.email || '',
              displayName: currentUser.displayName,
              role: 'User',
            });
          }
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadProfile();
    return () => {
      active = false;
    };
  }, []);

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await signOutCurrentUser();
    } finally {
      setSigningOut(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.centered}>
        <ActivityIndicator size="large" color="#2563EB" />
        <Text style={styles.loadingText}>Loading your workspace...</Text>
      </SafeAreaView>
    );
  }

  const isAdmin = profile?.role === 'Admin';

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.wrapper}>
          <View style={styles.headerCard}>
            <View style={styles.headerTopRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.greeting}>
                  Hi, {profile?.displayName || 'Team Member'}
                </Text>
                <Text style={styles.emailText}>{profile?.email}</Text>
              </View>

              <View style={[styles.roleBadge, isAdmin ? styles.adminBadge : styles.userBadge]}>
                <Text style={[styles.roleText, isAdmin ? styles.adminText : styles.userText]}>
                  {isAdmin ? 'ADMIN' : 'USER'}
                </Text>
              </View>
            </View>

            <Pressable
              onPress={handleSignOut}
              disabled={signingOut}
              style={({ pressed }) => [
                styles.signOutBtn,
                pressed && styles.signOutPressed,
              ]}
            >
              <Text style={styles.signOutText}>
                {signingOut ? 'Signing out...' : 'Sign out'}
              </Text>
            </Pressable>
          </View>

          <View style={styles.grid}>
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Account &amp; Domain</Text>
              <Text style={styles.cardBody}>
                Verified official <Text style={styles.bold}>hbplus.fit</Text> session stored in
                Cloud Firestore under <Text style={styles.mono}>users/{profile?.uid}</Text>.
              </Text>
            </View>

            {isAdmin ? (
              <View style={[styles.card, styles.adminCard]}>
                <Text style={styles.cardTitle}>Admin Controls</Text>
                <Text style={styles.cardBody}>
                  You have elevated <Text style={styles.bold}>Admin</Text> permissions to manage
                  and update workspace user records across the team.
                </Text>
              </View>
            ) : (
              <View style={styles.card}>
                <Text style={styles.cardTitle}>Member Access</Text>
                <Text style={styles.cardBody}>
                  You are signed in with standard <Text style={styles.bold}>User</Text> access.
                  Contact an administrator if you need elevated permissions.
                </Text>
              </View>
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F4F7FB',
  },
  centered: {
    flex: 1,
    backgroundColor: '#F4F7FB',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  loadingText: {
    color: '#475569',
    fontSize: 14,
  },
  scrollContent: {
    padding: 20,
    alignItems: 'center',
  },
  wrapper: {
    width: '100%',
    maxWidth: 780,
    gap: 16,
  },
  headerCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 24,
    borderWidth: 1,
    borderColor: '#E5EBF3',
    gap: 18,
    ...(Platform.OS === 'web'
      ? ({
          boxShadow: '0 8px 24px rgba(15, 23, 42, 0.05)',
        } as any)
      : {}),
  },
  headerTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
  },
  greeting: {
    fontSize: 24,
    fontWeight: '700',
    color: '#0F172A',
  },
  emailText: {
    fontSize: 14,
    color: '#475569',
    marginTop: 4,
  },
  roleBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  adminBadge: {
    backgroundColor: '#FEF3C7',
  },
  userBadge: {
    backgroundColor: '#E0F2FE',
  },
  roleText: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  adminText: {
    color: '#92400E',
  },
  userText: {
    color: '#0369A1',
  },
  signOutBtn: {
    alignSelf: 'flex-start',
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    backgroundColor: '#F8FAFC',
  },
  signOutPressed: {
    backgroundColor: '#E2E8F0',
  },
  signOutText: {
    color: '#1E293B',
    fontWeight: '600',
    fontSize: 13,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  card: {
    flex: 1,
    minWidth: 280,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E5EBF3',
  },
  adminCard: {
    borderColor: '#FDE68A',
    backgroundColor: '#FFFBEB',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 8,
  },
  cardBody: {
    fontSize: 14,
    lineHeight: 21,
    color: '#475569',
  },
  bold: {
    fontWeight: '600',
    color: '#0F172A',
  },
  mono: {
    fontFamily: Platform.OS === 'web' ? 'monospace' : undefined,
    fontSize: 12,
    color: '#334155',
  },
});
