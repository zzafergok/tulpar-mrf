import React from 'react';
import { View, type ViewProps } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

export interface SkeletonProps extends ViewProps {
  height?: number;
  width?: number | `${number}%`;
}

export function Skeleton({ height = 20, width = '100%', style, ...rest }: SkeletonProps) {
  return <View style={[styles.skeleton, { height, width }, style]} {...rest} />;
}

const styles = StyleSheet.create((theme) => ({
  skeleton: {
    backgroundColor: theme.colors.surfaceElevated,
    borderRadius: theme.radius.sm,
  },
}));
