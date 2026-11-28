import * as Linking from 'expo-linking';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Platform } from 'react-native';
import { Header } from '@/components/layout/Header';
import { Screen } from '@/components/layout/Screen';
import { Button } from '@/components/ui/Button';

export default function ForceUpdateScreen() {
  const { t } = useTranslation();

  const openStore = () => {
    const url =
      Platform.OS === 'ios' ? 'https://apps.apple.com' : 'https://play.google.com/store/apps';
    void Linking.openURL(url);
  };

  return (
    <Screen scroll={false}>
      <Header title={t('forceUpdate.title')} subtitle={t('forceUpdate.description')} />
      <Button label={t('forceUpdate.button')} onPress={openStore} />
    </Screen>
  );
}
