import { useRouter } from 'expo-router';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { LoadingState } from '@/components/feedback/LoadingState';
import { Header } from '@/components/layout/Header';
import { Screen } from '@/components/layout/Screen';
import { Button } from '@/components/ui/Button';
import { ProfileSummaryCard } from '../components/ProfileSummaryCard';
import { useProfile } from '../hooks/useProfile';

export function ProfileScreen() {
  const { t } = useTranslation();
  const { t: tSettings } = useTranslation('settings');
  const router = useRouter();
  const { data: profile, isLoading, isError, refetch } = useProfile();

  if (isLoading) {
    return <LoadingState />;
  }

  if (isError) {
    return <ErrorState onRetry={() => void refetch()} />;
  }

  return (
    <Screen>
      <Header title={t('tabs.profile')} />
      {profile ? <ProfileSummaryCard profile={profile} /> : <EmptyState />}
      <Button
        label={tSettings('editProfile')}
        onPress={() => router.push('/settings/edit-profile')}
      />
    </Screen>
  );
}
