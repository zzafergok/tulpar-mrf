import { FlashList } from '@shopify/flash-list';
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
import { useEntitlement } from '@/core/purchases/use-entitlement';

interface ArchitectureHighlight {
  id: string;
  title: string;
  description: string;
}

const HIGHLIGHTS: ArchitectureHighlight[] = [
  {
    id: '1',
    title: 'Firebase Rules & Functions v2',
    description: 'Default-deny Firestore/Storage rules, custom claims & Zod callables.',
  },
  {
    id: '2',
    title: 'TanStack Query + MMKV',
    description: 'Realtime Firestore listeners synced with persistent query cache.',
  },
  {
    id: '3',
    title: 'Expo Prebuild + EAS OTA',
    description: 'Three environment variants with fingerprint runtimeVersion safety.',
  },
];

export function HomeScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const entitlement = useEntitlement();
  const isPro = entitlement.data?.isActive ?? false;

  return (
    <Screen scroll={false}>
      <Header title={t('home.welcome')} subtitle={t('home.subtitle')} />

      <Card>
        <Text variant="caption" muted>
          {isPro ? t('home.proBadge') : t('home.freeBadge')}
        </Text>
        <Button label={t('home.openPaywall')} onPress={() => router.push('/paywall')} />
      </Card>

      <View style={styles.listContainer}>
        <FlashList
          data={HIGHLIGHTS}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <Card style={styles.itemCard}>
              <Text variant="heading">{item.title}</Text>
              <Text variant="body" muted>
                {item.description}
              </Text>
            </Card>
          )}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create((theme) => ({
  listContainer: {
    flex: 1,
  },
  itemCard: {
    marginBottom: theme.spacing.md,
  },
}));
