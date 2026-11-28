import React from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import { Text } from '@/components/ui/Text';
import { useNetworkStatus } from '@/core/network/use-network-status';

export function OfflineBanner() {
  const { isOffline } = useNetworkStatus();
  const { t } = useTranslation();

  if (!isOffline) return null;

  return (
    <View accessibilityRole="alert" style={styles.banner}>
      <Text variant="caption" style={styles.text}>
        {t('offlineBanner')}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  banner: {
    backgroundColor: theme.colors.warning,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
  },
  text: {
    color: '#0F172A',
    textAlign: 'center',
  },
}));
