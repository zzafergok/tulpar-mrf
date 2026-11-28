import {
  COLLECTIONS,
  UpdateProfileInputSchema,
  UserProfileSchema,
  type UpdateProfileInput,
  type UserProfile,
} from '@shared';
import { getDoc, onSnapshot, typedCollection, updateDoc } from '@/core/firebase/firestore';

const usersCollection = () => typedCollection(COLLECTIONS.USERS, UserProfileSchema);

export const profileRepository = {
  async getProfile(uid: string): Promise<UserProfile | null> {
    const col = usersCollection();
    const snap = await getDoc(col.doc(uid));
    return col.parseSnapshot(snap);
  },

  subscribeProfile(
    uid: string,
    onData: (profile: UserProfile | null) => void,
    onError: (error: Error) => void,
  ): () => void {
    const col = usersCollection();
    return onSnapshot(
      col.doc(uid),
      (snap) => {
        onData(col.parseSnapshot(snap));
      },
      (error) => onError(error),
    );
  },

  async updateProfile(uid: string, rawInput: UpdateProfileInput): Promise<void> {
    const input = UpdateProfileInputSchema.parse(rawInput);
    const col = usersCollection();
    await updateDoc(col.doc(uid), {
      ...input,
      updatedAt: Date.now(),
    });
  },
};
