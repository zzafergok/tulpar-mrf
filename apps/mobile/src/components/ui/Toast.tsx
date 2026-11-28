import React from 'react';
import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import { create } from 'zustand';
import { Text } from './Text';

interface ToastState {
  message: string | null;
  tone: 'info' | 'error' | 'success';
  show: (message: string, tone?: 'info' | 'error' | 'success') => void;
  hide: () => void;
}

export const useToastStore = create<ToastState>((set) => ({
  message: null,
  tone: 'info',
  show: (message, tone = 'info') => {
    set({ message, tone });
    setTimeout(() => {
      set({ message: null });
    }, 3000);
  },
  hide: () => set({ message: null }),
}));

export function ToastViewport() {
  const { message, tone } = useToastStore();
  if (!message) return null;

  return (
    <View
      pointerEvents="none"
      accessibilityLiveRegion="polite"
      style={[styles.container, styles[tone]]}
    >
      <Text variant="caption" style={styles.text}>
        {message}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  container: {
    position: 'absolute',
    left: theme.spacing.lg,
    right: theme.spacing.lg,
    bottom: theme.spacing.xxl,
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
  },
  info: {
    backgroundColor: theme.colors.surfaceElevated,
  },
  error: {
    backgroundColor: theme.colors.danger,
  },
  success: {
    backgroundColor: theme.colors.success,
  },
  text: {
    color: theme.colors.primaryText,
    textAlign: 'center',
  },
}));
