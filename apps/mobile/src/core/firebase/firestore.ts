import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  type DocumentData,
  type DocumentSnapshot,
} from '@react-native-firebase/firestore';
import type { z, ZodTypeAny } from 'zod';
import { logger } from '@/core/logger/logger';

export type TypedDocument<S extends ZodTypeAny> = z.infer<S> & { id: string };

export { deleteDoc, getDoc, getDocs, limit, onSnapshot, query, serverTimestamp, setDoc, updateDoc };

export function typedCollection<S extends ZodTypeAny>(path: string, schema: S) {
  const db = getFirestore();
  const ref = collection(db, path);

  const parseSnapshot = (snap: DocumentSnapshot<DocumentData>): TypedDocument<S> | null => {
    if (!snap.exists()) {
      return null;
    }

    const result = schema.safeParse(snap.data());
    if (!result.success) {
      logger.error(new Error(`Schema mismatch at ${path}/${snap.id}`), {
        issues: result.error.issues,
      });
      return null;
    }

    return {
      ...(result.data as Record<string, unknown>),
      id: snap.id,
    } as TypedDocument<S>;
  };

  return {
    ref,
    doc: (id: string) => doc(ref, id),
    parseSnapshot,
    serverTimestamp,
  };
}
