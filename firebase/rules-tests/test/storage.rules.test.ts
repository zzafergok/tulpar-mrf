import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import { ref, uploadString } from 'firebase/storage';
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';

const __dirname = dirname(fileURLToPath(import.meta.url));
const RULES_PATH = resolve(__dirname, '../../storage.rules');

describe('Cloud Storage Security Rules', () => {
  let testEnv: RulesTestEnvironment;

  beforeAll(async () => {
    testEnv = await initializeTestEnvironment({
      projectId: 'tulpar-mrf-dev',
      storage: {
        rules: readFileSync(RULES_PATH, 'utf8'),
        host: process.env.FIREBASE_EMULATOR_HOST ?? '127.0.0.1',
        port: 9199,
      },
    });
  });

  afterAll(async () => {
    await testEnv.cleanup();
  });

  beforeEach(async () => {
    await testEnv.clearStorage();
  });

  it('allows owner to upload an image avatar under 5MB', async () => {
    const aliceStorage = testEnv.authenticatedContext('alice').storage();
    const avatarRef = ref(aliceStorage, 'users/alice/avatar/profile.png');

    await assertSucceeds(
      uploadString(avatarRef, 'fake-png-bytes', 'raw', {
        contentType: 'image/png',
      }),
    );
  });

  it('denies non-owner uploads and non-image content types', async () => {
    const aliceStorage = testEnv.authenticatedContext('alice').storage();
    const bobStorage = testEnv.authenticatedContext('bob').storage();

    await assertFails(
      uploadString(ref(bobStorage, 'users/alice/avatar/profile.png'), 'hacked', 'raw', {
        contentType: 'image/png',
      }),
    );

    await assertFails(
      uploadString(ref(aliceStorage, 'users/alice/avatar/script.js'), 'alert(1)', 'raw', {
        contentType: 'application/javascript',
      }),
    );
  });
});
