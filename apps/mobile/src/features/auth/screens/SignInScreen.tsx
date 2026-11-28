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
import { Divider } from '@/components/ui/Divider';
import { Text } from '@/components/ui/Text';
import { SocialAuthButtons } from '../components/SocialAuthButtons';
import { useSignIn } from '../hooks/useSignIn';
import { SignInSchema, type SignInFormValues } from '../schemas';

export function SignInScreen() {
  const { t } = useTranslation('auth');
  const signInMutation = useSignIn();
  const { control, handleSubmit } = useForm<SignInFormValues>({
    resolver: zodResolver(SignInSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = handleSubmit((values) => {
    signInMutation.mutate(values);
  });

  return (
    <Screen>
      <Header title={t('signInTitle')} />
      <View style={styles.form}>
        <FormInput
          control={control}
          name="email"
          label={t('emailLabel')}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
        />
        <FormInput
          control={control}
          name="password"
          label={t('passwordLabel')}
          secureTextEntry
          autoComplete="password"
        />
        <Button
          label={t('signInButton')}
          loading={signInMutation.isPending}
          onPress={() => void onSubmit()}
        />
      </View>

      <View style={styles.links}>
        <Link href="/forgot-password" asChild>
          <Text variant="caption" style={styles.linkText}>
            {t('forgotPasswordLink')}
          </Text>
        </Link>
        <Link href="/sign-up" asChild>
          <Text variant="caption" style={styles.linkText}>
            {t('noAccountLink')}
          </Text>
        </Link>
      </View>

      <Divider />
      <SocialAuthButtons />
    </Screen>
  );
}

const styles = StyleSheet.create((theme) => ({
  form: {
    gap: theme.spacing.md,
  },
  links: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: theme.spacing.xs,
  },
  linkText: {
    color: theme.colors.primary,
  },
}));
