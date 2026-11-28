import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import React from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import { FormInput } from '@/components/form/FormInput';
import { Header } from '@/components/layout/Header';
import { Screen } from '@/components/layout/Screen';
import { Button } from '@/components/ui/Button';
import { useProfile } from '../hooks/useProfile';
import { useUpdateProfile } from '../hooks/useUpdateProfile';
import { EditProfileFormSchema, type EditProfileFormValues } from '../schemas';

export function EditProfileScreen() {
  const { t } = useTranslation();
  const { t: tAuth } = useTranslation('auth');
  const { t: tSettings } = useTranslation('settings');
  const router = useRouter();
  const { data: profile } = useProfile();
  const updateProfile = useUpdateProfile();

  const { control, handleSubmit } = useForm<EditProfileFormValues>({
    resolver: zodResolver(EditProfileFormSchema),
    values: {
      displayName: profile?.displayName ?? '',
      locale: profile?.locale ?? 'tr',
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    await updateProfile.mutateAsync(values);
    router.back();
  });

  return (
    <Screen>
      <Header title={tSettings('editProfile')} />
      <View style={styles.form}>
        <FormInput control={control} name="displayName" label={tAuth('displayNameLabel')} />
        <Button
          label={t('save')}
          loading={updateProfile.isPending}
          onPress={() => void onSubmit()}
        />
        <Button variant="ghost" label={t('cancel')} onPress={() => router.back()} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create((theme) => ({
  form: {
    gap: theme.spacing.md,
  },
}));
