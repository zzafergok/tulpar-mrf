import { useRouter } from 'expo-router';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import { Header } from '@/components/layout/Header';
import { Screen } from '@/components/layout/Screen';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Text } from '@/components/ui/Text';
import { appStorage, STORAGE_KEYS } from '@/core/storage/mmkv';

export function OnboardingScreen() {
  const { t } = useTranslation();
  const router = useRouter();

  const handleContinue = () => {
    appStorage.set(STORAGE_KEYS.ONBOARDING_COMPLETED, true);
    router.replace('/sign-in');
  };

  return (
    <Screen scroll={false}>
      <View style={styles.wrapper}>
        <Header title={t('onboarding.title')} subtitle={t('onboarding.subtitle')} />
        <Card>
          <Text variant="body">
            • Firebase Auth, Firestore, Storage, Functions, Messaging, Crashlytics & App Check
          </Text>
          <Text variant="body">
            • Security Rules + Cloud Functions v2 backend & shared Zod schemas
          </Text>
          <Text variant="body">• TanStack Query + MMKV offline cache + Unistyles theme tokens</Text>
        </Card>
        <Button label={t('onboarding.cta')} onPress={handleContinue} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create((theme) => ({
  wrapper: {
    flex: 1,
    justifyContent: 'center',
    gap: theme.spacing.xl,
  },
}));
