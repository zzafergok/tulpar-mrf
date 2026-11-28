import { Link } from 'expo-router';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Header } from '@/components/layout/Header';
import { Screen } from '@/components/layout/Screen';
import { Button } from '@/components/ui/Button';

export default function NotFoundScreen() {
  const { t } = useTranslation();

  return (
    <Screen scroll={false}>
      <Header title={t('notFound.title')} />
      <Link href="/" asChild>
        <Button label={t('notFound.backHome')} />
      </Link>
    </Screen>
  );
}
