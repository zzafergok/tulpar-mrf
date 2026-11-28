import { Image } from 'expo-image';
import React from 'react';
import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import { Text } from './Text';

export interface AvatarProps {
  uri?: string | null;
  name?: string | null;
  size?: number;
}

export function Avatar({ uri, name, size = 56 }: AvatarProps) {
  const initials = (name ?? 'T')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  if (uri) {
    return (
      <Image
        source={{ uri }}
        accessibilityLabel={name ?? 'Avatar'}
        style={[styles.image, { width: size, height: size, borderRadius: size / 2 }]}
        contentFit="cover"
      />
    );
  }

  return (
    <View
      accessibilityLabel={name ?? 'Avatar'}
      style={[styles.fallback, { width: size, height: size, borderRadius: size / 2 }]}
    >
      <Text variant="heading">{initials || 'T'}</Text>
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  image: {
    backgroundColor: theme.colors.surfaceElevated,
  },
  fallback: {
    backgroundColor: theme.colors.surfaceElevated,
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
}));
