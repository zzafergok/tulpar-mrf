import { useFocusEffect } from 'expo-router';
import { useCallback, useRef } from 'react';

export function useRefreshOnFocus(refetch: () => Promise<unknown> | void): void {
  const firstMount = useRef(true);

  useFocusEffect(
    useCallback(() => {
      if (firstMount.current) {
        firstMount.current = false;
        return;
      }
      void refetch();
    }, [refetch]),
  );
}
