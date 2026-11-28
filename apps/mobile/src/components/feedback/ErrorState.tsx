import React from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import { Button } from '@/components/ui/Button';
import { Text } from '@/components/ui/Text';

export interface ErrorStateProps {
  title?: string;
  description?: string;
  onRetry?: () => void;
}

export function ErrorState({ title, description, onRetry }: ErrorStateProps) {
  const { t } = useTranslation();
  return (
    <View style={styles.container}>
      <Text variant="heading">{title ?? t('errorTitle')}</Text>
      <Text variant="body" muted style={styles.text}>
        {description ?? t('errorDescription')}
      </Text>
      {onRetry ? <Button label={t('retry')} onPress={onRetry} /> : null}
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  container: {
    flex: 1,
    padding: theme.spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.md,
  },
  text: {
    textAlign: 'center',
  },
}));
