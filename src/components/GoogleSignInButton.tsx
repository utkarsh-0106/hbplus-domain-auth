import React from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

interface GoogleSignInButtonProps {
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  label?: string;
}

export function GoogleSignInButton({
  onPress,
  loading = false,
  disabled = false,
  label = 'Continue with Google',
}: GoogleSignInButtonProps) {
  const isInactive = loading || disabled;

  return (
    <Pressable
      onPress={onPress}
      disabled={isInactive}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.button,
        pressed && !isInactive && styles.buttonPressed,
        isInactive && styles.buttonDisabled,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color="#0F172A" />
      ) : (
        <View style={styles.googleMark}>
          <Text style={styles.googleLetter}>G</Text>
        </View>
      )}
      <Text style={styles.label}>
        {loading ? 'Verifying domain...' : label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingVertical: 13,
    paddingHorizontal: 18,
    minHeight: 48,
    ...(Platform.OS === 'web'
      ? {
          cursor: 'pointer' as const,
          transition: 'all 150ms ease',
        }
      : {}),
  },
  buttonPressed: {
    backgroundColor: '#F8FAFC',
    borderColor: '#94A3B8',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  googleMark: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  googleLetter: {
    fontSize: 13,
    fontWeight: '800',
    color: '#2563EB',
  },
  label: {
    fontSize: 15,
    fontWeight: '600',
    color: '#0F172A',
  },
});
