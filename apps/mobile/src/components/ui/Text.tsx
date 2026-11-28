import React from 'react';
import { Text as RNText, type TextProps as RNTextProps } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

export type TextVariant = 'title' | 'heading' | 'body' | 'caption';

export interface TextProps extends RNTextProps {
  variant?: TextVariant;
  muted?: boolean;
}

export function Text({ variant = 'body', muted = false, style, ...rest }: TextProps) {
  return <RNText style={[styles.base, styles[variant], muted && styles.muted, style]} {...rest} />;
}

const styles = StyleSheet.create((theme) => ({
  base: {
    color: theme.colors.text,
  },
  title: theme.typography.title,
  heading: theme.typography.heading,
  body: theme.typography.body,
  caption: theme.typography.caption,
  muted: {
    color: theme.colors.textMuted,
  },
}));
