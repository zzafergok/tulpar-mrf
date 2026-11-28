import { useQuery, useQueryClient, type QueryKey } from '@tanstack/react-query';
import { useEffect } from 'react';

export function useFirestoreQuery<T>(
  key: QueryKey,
  subscribe: (onData: (data: T) => void, onError: (error: Error) => void) => () => void,
  enabled = true,
) {
  const qc = useQueryClient();
  const serializedKey = JSON.stringify(key);

  useEffect(() => {
    if (!enabled) return;

    return subscribe(
      (data) => qc.setQueryData(key, data),
      (error) => {
        qc.setQueryData(key, () => {
          throw error;
        });
      },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, serializedKey, qc]);

  return useQuery<T>({
    queryKey: key,
    queryFn: () => new Promise<T>(() => {}),
    enabled,
    staleTime: Infinity,
  });
}
