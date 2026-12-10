import { GoogleSignInButton } from '@/components/GoogleSignInButton';
import { useAuth } from '@/context/AuthContext';
import { getAllowedDomain } from '@/utils/domainValidator';
import { Redirect } from 'expo-router';
import React from 'react';
import {
  ActivityIndicator,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

export default function LoginScreen() {
  const {
    isAuthorized,
    isInitializing,
    isSigningIn,
    errorMessage,
    envWarning,
    signInWithGoogle,
  } = useAuth();

  const allowedDomain = getAllowedDomain();

  if (isInitializing) {
    return (
      <View style={styles.centeredScreen}>
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  if (isAuthorized) {
    return <Redirect href="/dashboard" />;
  }

  return (
    <ScrollView
      contentContainerStyle={styles.scrollContainer}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.card}>
        <View style={styles.brandRow}>
          <View style={styles.brandBadge}>
            <Text style={styles.brandBadgeText}>HB+</Text>
          </View>
          <Text style={styles.domainPill}>@{allowedDomain}</Text>
        </View>

        <Text style={styles.title}>Sign in to HBPlus</Text>
        <Text style={styles.subtitle}>
          Restricted workspace authentication. Sign in with your official{' '}
          <Text style={styles.inlineDomain}>@{allowedDomain}</Text> Google
          account to access the dashboard.
        </Text>

        {envWarning ? (
          <View style={styles.warningBanner}>
            <Text style={styles.warningText}>{envWarning}</Text>
          </View>
        ) : null}

        {errorMessage ? (
          <View style={styles.errorBanner} accessibilityLiveRegion="polite">
            <Text style={styles.errorTitle}>Authentication Blocked</Text>
            <Text style={styles.errorText}>{errorMessage}</Text>
          </View>
        ) : null}

        <View style={styles.actionArea}>
          <GoogleSignInButton
            onPress={signInWithGoogle}
            loading={isSigningIn}
            disabled={isSigningIn}
            label="Sign in with Google"
          />
        </View>

        <View style={styles.footerBox}>
          <Text style={styles.footerText}>
            Only verified <Text style={styles.footerBold}>@{allowedDomain}</Text>{' '}
            addresses are permitted. External accounts are automatically signed
            out and blocked.
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  centeredScreen: {
    flex: 1,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContainer: {
    flexGrow: 1,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    width: '100%',
    maxWidth: 440,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 28,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...(Platform.OS === 'web'
      ? {
          boxShadow: '0 10px 30px rgba(15, 23, 42, 0.08)',
        }
      : {
          elevation: 3,
        }),
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  brandBadge: {
    backgroundColor: '#0F172A',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  brandBadgeText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 14,
    letterSpacing: 0.5,
  },
  domainPill: {
    backgroundColor: '#EFF6FF',
    color: '#1D4ED8',
    fontSize: 12,
    fontWeight: '700',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 21,
    color: '#475569',
    marginBottom: 20,
  },
  inlineDomain: {
    fontWeight: '700',
    color: '#0F172A',
  },
  warningBanner: {
    backgroundColor: '#FFFBEB',
    borderWidth: 1,
    borderColor: '#FCD34D',
    borderRadius: 10,
    padding: 12,
    marginBottom: 16,
  },
  warningText: {
    color: '#92400E',
    fontSize: 12,
    lineHeight: 18,
  },
  errorBanner: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
    borderRadius: 10,
    padding: 14,
    marginBottom: 18,
  },
  errorTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#991B1B',
    marginBottom: 4,
  },
  errorText: {
    fontSize: 13,
    lineHeight: 19,
    color: '#B91C1C',
    fontWeight: '500',
  },
  actionArea: {
    marginTop: 4,
    marginBottom: 20,
  },
  footerBox: {
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingTop: 16,
  },
  footerText: {
    fontSize: 12,
    lineHeight: 18,
    color: '#64748B',
    textAlign: 'center',
  },
  footerBold: {
    fontWeight: '700',
    color: '#334155',
  },
});
