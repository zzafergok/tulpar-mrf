import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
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
import { useToastStore } from '@/components/ui/Toast';
import { authService } from '@/core/auth/auth.service';
import { toErrorKey } from '@/core/errors/firebase-error-map';
import { ForgotPasswordSchema, type ForgotPasswordFormValues } from '../schemas';

export function ForgotPasswordScreen() {
  const { t } = useTranslation('auth');
  const { t: tRoot } = useTranslation();
  const router = useRouter();
  const showToast = useToastStore((s) => s.show);

  const resetMutation = useMutation({
    mutationFn: (values: ForgotPasswordFormValues) => authService.sendPasswordReset(values.email),
    onSuccess: () => {
      showToast(t('resetSent'), 'success');
      router.back();
    },
    onError: (error) => {
      showToast(tRoot(toErrorKey(error)), 'error');
    },
  });

  const { control, handleSubmit } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(ForgotPasswordSchema),
    defaultValues: { email: '' },
  });

  return (
    <Screen>
      <Header title={t('forgotTitle')} />
      <View style={styles.form}>
        <FormInput
          control={control}
          name="email"
          label={t('emailLabel')}
          keyboardType="email-address"
          autoCapitalize="none"
        />
        <Button
          label={t('resetButton')}
          loading={resetMutation.isPending}
          onPress={() => void handleSubmit((values) => resetMutation.mutate(values))()}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create((theme) => ({
  form: {
    gap: theme.spacing.md,
  },
}));
