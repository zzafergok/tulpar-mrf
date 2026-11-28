import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'expo-router';
import React from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import { FormInput } from '@/components/form/FormInput';
import { Header } from '@/components/layout/Header';
import { Screen } from '@/components/layout/Screen';
import { Button } from '@/components/ui/Button';
import { Text } from '@/components/ui/Text';
import { useSignUp } from '../hooks/useSignIn';
import { SignUpSchema, type SignUpFormValues } from '../schemas';

export function SignUpScreen() {
  const { t } = useTranslation('auth');
  const signUpMutation = useSignUp();
  const { control, handleSubmit } = useForm<SignUpFormValues>({
    resolver: zodResolver(SignUpSchema),
    defaultValues: { displayName: '', email: '', password: '' },
  });

  const onSubmit = handleSubmit((values) => {
    signUpMutation.mutate(values);
  });

  return (
    <Screen>
      <Header title={t('signUpTitle')} />
      <View style={styles.form}>
        <FormInput
          control={control}
          name="displayName"
          label={t('displayNameLabel')}
          autoCapitalize="words"
        />
        <FormInput
          control={control}
          name="email"
          label={t('emailLabel')}
          keyboardType="email-address"
          autoCapitalize="none"
        />
        <FormInput control={control} name="password" label={t('passwordLabel')} secureTextEntry />
        <Button
          label={t('signUpButton')}
          loading={signUpMutation.isPending}
          onPress={() => void onSubmit()}
        />
      </View>

      <Link href="/sign-in" asChild>
        <Text variant="caption" style={styles.linkText}>
          {t('hasAccountLink')}
        </Text>
      </Link>
    </Screen>
  );
}

const styles = StyleSheet.create((theme) => ({
  form: {
    gap: theme.spacing.md,
  },
  linkText: {
    color: theme.colors.primary,
    marginTop: theme.spacing.sm,
  },
}));
