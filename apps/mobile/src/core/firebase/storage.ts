import { getDownloadURL, getStorage, putFile, ref } from '@react-native-firebase/storage';
import * as ImageManipulator from 'expo-image-manipulator';

export interface UploadImageOptions {
  remotePath: string;
  localUri: string;
  maxWidth?: number;
  compress?: number;
  onProgress?: (progress: number) => void;
}

export async function uploadResizedImage({
  remotePath,
  localUri,
  maxWidth = 1024,
  compress = 0.8,
  onProgress,
}: UploadImageOptions): Promise<string> {
  const manipulated = await ImageManipulator.manipulateAsync(
    localUri,
    [{ resize: { width: maxWidth } }],
    { compress, format: ImageManipulator.SaveFormat.JPEG },
  );

  const reference = ref(getStorage(), remotePath);
  const task = putFile(reference, manipulated.uri, {
    contentType: 'image/jpeg',
  });

  if (onProgress) {
    task.on('state_changed', (snapshot) => {
      if (snapshot.totalBytes > 0) {
        onProgress(snapshot.bytesTransferred / snapshot.totalBytes);
      }
    });
  }

  await task;
  return getDownloadURL(reference);
}
