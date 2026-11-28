import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, render, renderHook, waitFor } from '@testing-library/react-native';
import React from 'react';
import { I18nextProvider } from 'react-i18next';
import { useAuthStore } from '@/core/auth/auth.store';
import { i18n } from '@/core/i18n';
import { queryKeys } from '@/core/query/query-keys';
import { useProfile, useUpdateProfile } from '@/features/profile';
import { profileRepository } from '@/features/profile/api/profile.repository';
import { ProfileSummaryCard } from '@/features/profile/components/ProfileSummaryCard';

jest.mock('@/features/profile/api/profile.repository', () => ({
  profileRepository: {
    getProfile: jest.fn(),
    subscribeProfile: jest.fn(),
    updateProfile: jest.fn(),
  },
}));

const mockedRepo = jest.mocked(profileRepository);

function createWrapper(client: QueryClient) {
  return function Wrapper({ children }: { children: React.ReactNode }) {
    return (
      <I18nextProvider i18n={i18n}>
        <QueryClientProvider client={client}>{children}</QueryClientProvider>
      </I18nextProvider>
    );
  };
}

describe('profile feature', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useAuthStore.getState().setSession({
      uid: 'u-1',
      email: 'zafer@tulpar.dev',
      displayName: 'Zafer',
      photoURL: null,
      isAnonymous: false,
      emailVerified: true,
    });
  });

  it('renders ProfileSummaryCard with name and email', async () => {
    const { getByText } = await render(
      <ProfileSummaryCard
        profile={{
          uid: 'u-1',
          email: 'zafer@tulpar.dev',
          displayName: 'Zafer Gök',
          photoURL: null,
          locale: 'tr',
          onboardingCompleted: true,
          createdAt: 1,
          updatedAt: 1,
        }}
      />,
    );

    expect(getByText('Zafer Gök')).toBeTruthy();
    expect(getByText('zafer@tulpar.dev')).toBeTruthy();
  });

  it('subscribes to profile via repository and updates optimistically with rollback on error', async () => {
    const qc = new QueryClient({
      defaultOptions: { queries: { retry: false, gcTime: 0 }, mutations: { retry: false } },
    });

    const initialProfile = {
      uid: 'u-1',
      email: 'zafer@tulpar.dev',
      displayName: 'Initial Name',
      photoURL: null,
      locale: 'tr' as const,
      onboardingCompleted: true,
      createdAt: 1,
      updatedAt: 1,
    };

    mockedRepo.subscribeProfile.mockImplementation((_uid, onData) => {
      onData(initialProfile);
      return jest.fn();
    });
    mockedRepo.updateProfile.mockRejectedValueOnce(new Error('Network error'));

    const wrapper = createWrapper(qc);
    const { result: profileHook } = await renderHook(() => useProfile(), { wrapper });

    await waitFor(() => {
      expect(profileHook.current.data?.displayName).toBe('Initial Name');
    });

    const { result: updateHook } = await renderHook(() => useUpdateProfile(), { wrapper });

    await act(async () => {
      await expect(
        updateHook.current.mutateAsync({ displayName: 'Rolled Back Name', locale: 'tr' }),
      ).rejects.toThrow('Network error');
    });

    expect(qc.getQueryData(queryKeys.profile('u-1'))).toEqual(initialProfile);
    qc.clear();
  });
});
