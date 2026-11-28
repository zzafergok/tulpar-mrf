import React from 'react';
import { useTranslation } from 'react-i18next';
import { Platform, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import { Button } from '@/components/ui/Button';
import { useSocialAuth } from '../hooks/useSignIn';

export function SocialAuthButtons() {
  const { t } = useTranslation('auth');
  const { googleMutation, appleMutation, anonymousMutation } = useSocialAuth();

  return (
    <View style={styles.container}>
      <Button
        variant="secondary"
        label={t('continueGoogle')}
        loading={googleMutation.isPending}
        onPress={() => googleMutation.mutate()}
      />
      {Platform.OS === 'ios' ? (
        <Button
          variant="secondary"
          label={t('continueApple')}
          loading={appleMutation.isPending}
          onPress={() => appleMutation.mutate()}
        />
      ) : null}
      <Button
        variant="ghost"
        label={t('continueAnonymous')}
        loading={anonymousMutation.isPending}
        onPress={() => anonymousMutation.mutate()}
      />
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  container: {
    gap: theme.spacing.sm,
  },
}));
