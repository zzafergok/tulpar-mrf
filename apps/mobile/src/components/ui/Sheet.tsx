import BottomSheet, { BottomSheetView } from '@gorhom/bottom-sheet';
import React from 'react';
import { StyleSheet } from 'react-native-unistyles';

export interface SheetProps {
  sheetRef: React.RefObject<BottomSheet | null>;
  snapPoints?: (string | number)[];
  children: React.ReactNode;
}

export function Sheet({ sheetRef, snapPoints = ['40%', '75%'], children }: SheetProps) {
  return (
    <BottomSheet
      ref={sheetRef}
      index={-1}
      enablePanDownToClose
      snapPoints={snapPoints}
      backgroundStyle={styles.background}
    >
      <BottomSheetView style={styles.content}>{children}</BottomSheetView>
    </BottomSheet>
  );
}

const styles = StyleSheet.create((theme) => ({
  background: {
    backgroundColor: theme.colors.surface,
  },
  content: {
    padding: theme.spacing.lg,
  },
}));
