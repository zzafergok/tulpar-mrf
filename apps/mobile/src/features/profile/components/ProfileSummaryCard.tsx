import type { UserProfile } from '@shared';
import React from 'react';
import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import { Avatar } from '@/components/ui/Avatar';
import { Card } from '@/components/ui/Card';
import { Text } from '@/components/ui/Text';

export interface ProfileSummaryCardProps {
  profile: UserProfile;
}

export function ProfileSummaryCard({ profile }: ProfileSummaryCardProps) {
  return (
    <Card>
      <View style={styles.row}>
        <Avatar uri={profile.photoURL} name={profile.displayName} />
        <View style={styles.info}>
          <Text variant="heading">{profile.displayName}</Text>
          <Text variant="caption" muted>
            {profile.email ?? profile.uid}
          </Text>
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create((theme) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
  },
  info: {
    flex: 1,
    gap: theme.spacing.xs,
  },
}));
