import { ProtectedRoute } from '@/components/ProtectedRoute';
import { Stack } from 'expo-router';
import React from 'react';

export default function ProtectedLayout() {
  return (
    <ProtectedRoute>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="dashboard" />
      </Stack>
    </ProtectedRoute>
  );
}
