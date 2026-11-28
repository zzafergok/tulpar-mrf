import fs from 'node:fs';
import path from 'node:path';
import type { ConfigContext, ExpoConfig } from 'expo/config';

type AppVariant = 'development' | 'staging' | 'production';

const VARIANT = (process.env.APP_VARIANT ?? 'development') as AppVariant;

const VARIANT_MAP: Record<
  AppVariant,
  { suffix: string; name: string; fbDir: string; icon: string }
> = {
  development: {
    suffix: '.dev',
    name: 'TULPAR-MRF (Dev)',
    fbDir: 'dev',
    icon: './assets/icons/icon-dev.png',
  },
  staging: {
    suffix: '.staging',
    name: 'TULPAR-MRF (Staging)',
    fbDir: 'staging',
    icon: './assets/icons/icon-staging.png',
  },
  production: {
    suffix: '',
    name: 'TULPAR-MRF',
    fbDir: 'prod',
    icon: './assets/icons/icon-prod.png',
  },
};

export default ({ config }: ConfigContext): ExpoConfig => {
  const active = VARIANT_MAP[VARIANT] ?? VARIANT_MAP.development;
  const easProjectId = process.env.EAS_PROJECT_ID ?? '00000000-0000-0000-0000-000000000000';
  const iosPlistPath = `./firebase/${active.fbDir}/GoogleService-Info.plist`;
  const androidJsonPath = `./firebase/${active.fbDir}/google-services.json`;
  const hasIosFirebase = fs.existsSync(path.resolve(__dirname, iosPlistPath));
  const hasAndroidFirebase = fs.existsSync(path.resolve(__dirname, androidJsonPath));

  return {
    ...config,
    name: active.name,
    slug: 'tulpar-mrf',
    scheme: `tulparmrf${active.fbDir === 'prod' ? '' : `-${active.fbDir}`}`,
    version: '1.0.0',
    orientation: 'portrait',
    icon: active.icon,
    userInterfaceStyle: 'automatic',
    ios: {
      supportsTablet: true,
      bundleIdentifier: `com.tulpar.mrf${active.suffix}`,
      usesAppleSignIn: true,
      ...(hasIosFirebase ? { googleServicesFile: iosPlistPath } : {}),
      infoPlist: {
        ITSAppUsesNonExemptEncryption: false,
      },
      privacyManifests: {
        NSPrivacyAccessedAPITypes: [
          {
            NSPrivacyAccessedAPIType: 'NSPrivacyAccessedAPICategoryUserDefaults',
            NSPrivacyAccessedAPITypeReasons: ['CA92.1'],
          },
          {
            NSPrivacyAccessedAPIType: 'NSPrivacyAccessedAPICategoryFileTimestamp',
            NSPrivacyAccessedAPITypeReasons: ['C617.1'],
          },
          {
            NSPrivacyAccessedAPIType: 'NSPrivacyAccessedAPICategorySystemBootTime',
            NSPrivacyAccessedAPITypeReasons: ['35F9.1'],
          },
          {
            NSPrivacyAccessedAPIType: 'NSPrivacyAccessedAPICategoryDiskSpace',
            NSPrivacyAccessedAPITypeReasons: ['E174.1'],
          },
        ],
      },
    },
    android: {
      package: `com.tulpar.mrf${active.suffix}`,
      adaptiveIcon: {
        foregroundImage: active.icon,
        backgroundColor: '#0B0F17',
      },
      ...(hasAndroidFirebase ? { googleServicesFile: androidJsonPath } : {}),
    },
    plugins: [
      'expo-router',
      [
        'expo-splash-screen',
        {
          image: './assets/images/splash-icon.png',
          imageWidth: 200,
          resizeMode: 'contain',
          backgroundColor: '#0B0F17',
        },
      ],
      'expo-localization',
      'expo-secure-store',
      'expo-apple-authentication',
      ...(hasIosFirebase || hasAndroidFirebase
        ? [
            '@react-native-firebase/app',
            '@react-native-firebase/auth',
            '@react-native-firebase/crashlytics',
          ]
        : []),
      ['expo-build-properties', { ios: { useFrameworks: 'static' } }],
    ],
    experiments: {
      typedRoutes: true,
    },
    updates: {
      url: `https://u.expo.dev/${easProjectId}`,
    },
    runtimeVersion: {
      policy: 'fingerprint',
    },
    extra: {
      appVariant: VARIANT,
      useEmulators: process.env.USE_EMULATORS === 'true',
      emulatorHost: process.env.FIREBASE_EMULATOR_HOST ?? '127.0.0.1',
      firebaseRegion: process.env.FIREBASE_REGION ?? 'europe-west1',
      revenueCatIosKey: process.env.REVENUECAT_IOS_KEY ?? '',
      revenueCatAndroidKey: process.env.REVENUECAT_ANDROID_KEY ?? '',
      eas: {
        projectId: easProjectId,
      },
    },
  };
};
