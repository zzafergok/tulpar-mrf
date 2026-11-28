import * as Linking from 'expo-linking';
import { requestTrackingPermissionsAsync } from 'expo-tracking-transparency';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Platform, Switch, View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import { Header } from '@/components/layout/Header';
import { Screen } from '@/components/layout/Screen';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Text } from '@/components/ui/Text';
import { KVKK_URL, PRIVACY_POLICY_URL, TERMS_OF_SERVICE_URL } from '@/config/constants';
import { analytics } from '@/core/analytics/analytics';
import { getUpdateDiagnostics } from '@/core/app-state/ota-updates';
import { authService } from '@/core/auth/auth.service';
import { setAppLocale, type SupportedLocale } from '@/core/i18n';
import { requestPushPermission } from '@/core/notifications/messaging';
import { getThemePreference, setThemePreference, type ThemePreference } from '@/theme';

export function SettingsScreen() {
  const { t, i18n } = useTranslation('settings');
  const { t: tAuth } = useTranslation('auth');
  const { t: tRoot } = useTranslation();

  const [themePref, setThemePref] = useState<ThemePreference>(() => getThemePreference());
  const [analyticsEnabled, setAnalyticsEnabled] = useState(() => analytics.hasConsent());
  const [deleting, setDeleting] = useState(false);

  const currentLocale = (i18n.language === 'en' ? 'en' : 'tr') as SupportedLocale;
  const diagnostics = getUpdateDiagnostics();

  const handleThemeChange = (pref: ThemePreference) => {
    setThemePref(pref);
    setThemePreference(pref);
  };

  const handleLocaleChange = async (locale: SupportedLocale) => {
    await setAppLocale(locale);
  };

  const handleAnalyticsToggle = async (granted: boolean) => {
    if (granted && Platform.OS === 'ios') {
      await requestTrackingPermissionsAsync();
    }
    setAnalyticsEnabled(granted);
    await analytics.setConsent(granted);
  };

  const handleDeleteAccount = () => {
    Alert.alert(t('deleteConfirmTitle'), t('deleteConfirmBody'), [
      { text: tRoot('cancel'), style: 'cancel' },
      {
        text: t('confirmDelete'),
        style: 'destructive',
        onPress: async () => {
          setDeleting(true);
          try {
            await authService.deleteAccount('user_requested');
          } finally {
            setDeleting(false);
          }
        },
      },
    ]);
  };

  return (
    <Screen>
      <Header title={t('title')} />

      <Card>
        <Text variant="heading">{t('theme')}</Text>
        <View style={styles.row}>
          {(['system', 'light', 'dark'] as const).map((mode) => (
            <Button
              key={mode}
              variant={themePref === mode ? 'primary' : 'secondary'}
              label={t(
                mode === 'system' ? 'themeSystem' : mode === 'light' ? 'themeLight' : 'themeDark',
              )}
              onPress={() => handleThemeChange(mode)}
            />
          ))}
        </View>
      </Card>

      <Card>
        <Text variant="heading">{t('language')}</Text>
        <View style={styles.row}>
          <Button
            variant={currentLocale === 'tr' ? 'primary' : 'secondary'}
            label="Türkçe"
            onPress={() => void handleLocaleChange('tr')}
          />
          <Button
            variant={currentLocale === 'en' ? 'primary' : 'secondary'}
            label="English"
            onPress={() => void handleLocaleChange('en')}
          />
        </View>
      </Card>

      <Card>
        <View style={styles.switchRow}>
          <Text variant="body">{t('analyticsConsent')}</Text>
          <Switch
            accessibilityLabel={t('analyticsConsent')}
            value={analyticsEnabled}
            onValueChange={(value) => void handleAnalyticsToggle(value)}
          />
        </View>
        <Button
          variant="secondary"
          label={t('notifications')}
          onPress={() => void requestPushPermission()}
        />
      </Card>

      <Card>
        <Button
          variant="ghost"
          label={t('privacyPolicy')}
          onPress={() => void Linking.openURL(PRIVACY_POLICY_URL)}
        />
        <Button
          variant="ghost"
          label={t('termsOfService')}
          onPress={() => void Linking.openURL(TERMS_OF_SERVICE_URL)}
        />
        <Button variant="ghost" label={t('kvkk')} onPress={() => void Linking.openURL(KVKK_URL)} />
      </Card>

      <Card>
        <Text variant="caption" muted>
          v{diagnostics.appVersion} ({diagnostics.buildVersion}) · {diagnostics.channel}
        </Text>
      </Card>

      <Button
        variant="secondary"
        label={tAuth('signOut')}
        onPress={() => void authService.signOut()}
      />
      <Button
        variant="danger"
        label={t('deleteAccount')}
        loading={deleting}
        onPress={handleDeleteAccount}
      />
    </Screen>
  );
}

const styles = StyleSheet.create((theme) => ({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: theme.minTouchTarget,
  },
}));
