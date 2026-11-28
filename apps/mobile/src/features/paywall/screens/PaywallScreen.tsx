import { useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import { Header } from '@/components/layout/Header';
import { Screen } from '@/components/layout/Screen';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Text } from '@/components/ui/Text';
import { analytics } from '@/core/analytics/analytics';
import { useFeatureFlag } from '@/core/remote-config/feature-flags';
import { usePaywall } from '../hooks/usePaywall';

export function PaywallScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const newPaywallFlag = useFeatureFlag('new_paywall');
  const { entitlement, packages, isLoadingOfferings, purchaseMutation, restoreMutation } =
    usePaywall();

  useEffect(() => {
    void analytics.track('paywall_viewed', {
      source: newPaywallFlag ? 'variant_v2' : 'default',
    });
  }, [newPaywallFlag]);

  const isPro = entitlement.data?.isActive ?? false;

  return (
    <Screen>
      <Header title={t('paywall.title')} subtitle={t('paywall.subtitle')} />

      {isPro ? (
        <Card>
          <Text variant="heading">{t('paywall.active')}</Text>
        </Card>
      ) : null}

      <View style={styles.list}>
        {packages.length > 0 ? (
          packages.map((pkg) => (
            <Card key={pkg.identifier}>
              <Text variant="heading">{pkg.product.title}</Text>
              <Text variant="body" muted>
                {pkg.product.priceString}
              </Text>
              <Button
                label={t('paywall.purchase')}
                loading={purchaseMutation.isPending}
                onPress={() => purchaseMutation.mutate(pkg)}
              />
            </Card>
          ))
        ) : (
          <Card>
            <Text variant="heading">{t('paywall.monthly')}</Text>
            <Text variant="body" muted>
              {isLoadingOfferings ? t('loading') : t('paywall.subtitle')}
            </Text>
          </Card>
        )}
      </View>

      <Button
        variant="secondary"
        label={t('paywall.restore')}
        loading={restoreMutation.isPending}
        onPress={() => restoreMutation.mutate()}
      />
      <Button variant="ghost" label={t('cancel')} onPress={() => router.back()} />

      <Text variant="caption" muted>
        {t('paywall.termsHint')}
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create((theme) => ({
  list: {
    gap: theme.spacing.md,
  },
}));
