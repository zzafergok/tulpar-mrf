import { EntitlementSchema, type Entitlement } from '@shared';
import { useAuthStore } from '@/core/auth/auth.store';
import { onSnapshot, typedCollection } from '@/core/firebase/firestore';
import { queryKeys } from '@/core/query/query-keys';
import { useFirestoreQuery } from '@/core/query/use-firestore-query';

const DEFAULT_ENTITLEMENT: Entitlement = {
  isActive: false,
  plan: 'free',
  productId: null,
  store: null,
  expiresAtMs: null,
  lastEventId: null,
  updatedAt: 0,
};

export function useEntitlement() {
  const uid = useAuthStore((s) => s.user?.uid ?? null);

  return useFirestoreQuery<Entitlement>(
    queryKeys.entitlements(uid ?? 'anonymous'),
    (onData, onError) => {
      if (!uid) {
        onData(DEFAULT_ENTITLEMENT);
        return () => {};
      }
      const collectionRef = typedCollection(`users/${uid}/private`, EntitlementSchema);
      return onSnapshot(
        collectionRef.doc('entitlements'),
        (snap) => {
          onData(collectionRef.parseSnapshot(snap) ?? DEFAULT_ENTITLEMENT);
        },
        (error) => onError(error),
      );
    },
    Boolean(uid),
  );
}
