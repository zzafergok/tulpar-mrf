# TULPAR-MRF (Mobile + React Native + Firebase)

**TULPAR-MRF**; **Expo SDK 58 (New Architecture), Expo Router, `@react-native-firebase/*` v27, Cloud Functions v2, Security Rules, TanStack Query, Zustand, Unistyles ve MMKV** üzerine kurulu, production uyumlu React Native + Firebase monorepo şablonudur.

---

## Expo ile Kullanım: Expo Go değil, Development Build!

**Bu proje Expo'nun tam özellikli native geliştirme modeli olan Development Build (`expo-dev-client`) ile çalışır.**

- **Neden Expo Go değil?** `@react-native-firebase/*`, `@notifee/react-native`, `react-native-mmkv`, `react-native-unistyles` ve `react-native-purchases` doğrudan native iOS/Android kodu içerir; Expo Go binary'sinde bu modüller bulunmaz.
- **Nasıl çalışır?**
  1. `npx expo prebuild` veya `eas build --profile development` ile cihazınıza/simülatörünüze bir kez **Development Build** kurulur.
  2. Ardından günlük geliştirme standart Expo deneyimiyle (`pnpm dev` → Fast Refresh, Metro, deep link, OTA) devam eder.
  3. Yalnızca JS/TS/UI/i18n içeren güncellemeler mağaza beklemeden **EAS Update (OTA)** ile dağıtılır (`app.config.ts` içindeki `runtimeVersion: { policy: 'fingerprint' }` sayesinde eski native binary'lerle uyumsuz OTA paketleri otomatik engellenir).

---

## Teknoloji Yığını

- **Monorepo:** `pnpm` workspaces (`apps/mobile`, `packages/shared`, `firebase/functions`, `firebase/rules-tests`)
- **Mobil Framework:** Expo SDK 58 (New Architecture + Hermes), TypeScript strict, Expo Router (typed routes + deep linking), EAS Build / Update / Submit
- **Firebase SDK (Modüler v27):** `@react-native-firebase/{app,auth,firestore,storage,functions,messaging,crashlytics,analytics,remote-config,app-check}`
- **State & Persistence:** TanStack Query (`useFirestoreQuery` realtime listener + MMKV persister), Zustand (sadece UI/session), `react-native-mmkv`, `expo-secure-store`
- **UI, Form & Performans:** Unistyles v3 (token tabanlı light/dark tema), `@shopify/flash-list`, `expo-image`, Reanimated + Worklets, Gesture Handler, `@gorhom/bottom-sheet`, `react-hook-form` + Zod
- **Push, i18n & Abonelik:** RNFirebase Messaging + Notifee (foreground bildirim ve kanallar), `i18next` + `expo-localization` (`tr`/`en`), RevenueCat (`react-native-purchases` + Cloud Function webhook)
- **Backend & Test:** Cloud Functions (`europe-west1`), Jest (`jest-expo`) + RNTL, Vitest, `@firebase/rules-unit-testing`, Maestro E2E

---

## Klasör Yapısı ve `test/` Standardı

> Tüm test dosyaları çalışma alanlarının `test/` klasörlerinde tutulur; `src/` içinde `__tests__/` bulunmaz.

```text
tulpar-mrf/
├── .github/workflows/           # ci.yml, eas-build.yml, eas-update.yml, functions-deploy.yml
├── .husky/                      # pre-commit (lint-staged), commit-msg (commitlint)
├── .maestro/                    # E2E senaryoları (auth-flow.yaml, onboarding.yaml)
├── docs/
│   ├── adr/                     # Mimari karar kayıtları (0001..0003)
│   ├── firestore-data-model.md  # Koleksiyonlar, erişim ve Storage kuralları
│   └── runbooks/release.md      # Store Build vs OTA karar rehberi ve rollback
├── packages/shared/
│   ├── src/                     # Tek kaynak Zod şemaları ve collection sabitleri
│   └── test/                    # Ortak şema unit testleri
├── firebase/
│   ├── firebase.json            # Emulators, rules, indexes ve functions config
│   ├── .firebaserc              # dev / staging / prod proje alias'ları
│   ├── firestore.rules          # Default-deny güvenlik kuralları
│   ├── storage.rules            # Sahip bazlı avatar kuralları (<5MB image/*)
│   ├── rules-tests/test/        # Firestore & Storage Security Rules emulator testleri
│   ├── functions/src/           # Auth triggers, callables, RevenueCat webhook, cleanup cron
│   ├── functions/test/          # Cloud Functions testleri
│   └── seed/seed.ts             # Emulator test kullanıcı & entitlement seed scripti
├── apps/mobile/
│   ├── app/                     # İnce Expo Router dosyaları (sadece screen re-export)
│   ├── src/
│   │   ├── config/              # Zod env doğrulama + sabitler
│   │   ├── core/                # Firebase, Auth, Query, Errors, Logger, Analytics, RC, Push, MMKV, i18n, NetInfo, OTA
│   │   ├── theme/               # Unistyles tokens, light/dark, runtime theme switcher
│   │   ├── components/          # ui/, form/, layout/, feedback/
│   │   ├── features/            # auth/, profile/, onboarding/, settings/, paywall/
│   │   └── providers/           # AppProviders
│   ├── test/                    # Mobil birim ve bileşen testleri (core/ ve features/)
│   ├── firebase/{dev,staging,prod}/ # Ortam bazlı Firebase config dosyaları
│   ├── app.config.ts            # APP_VARIANT dinamik Expo konfigürasyonu
│   └── eas.json                 # development / staging / production profilleri
└── scripts/create-feature.ts    # Feature + test/ scaffold üreticisi
```

---

## Önkoşullar ve Kurulum

- **Node.js `>= 22`**, **`pnpm >= 9`**
- **JDK 21+** (`firebase-tools` v15+ Auth, Firestore ve Storage Emulator Suite için zorunludur)
- **Firebase CLI:** `npm i -g firebase-tools`
- **Native Araçlar:** iOS için Xcode & CocoaPods; Android için Android Studio & Android SDK (veya bulutta `eas build`)

### Adım 1: Bağımlılıkları Yükleyin

```bash
cd tulpar-mrf
pnpm install
cp .env.example .env
```

### Adım 2: 3 Ayrı Firebase Projesi ve Config Dosyaları

1. Firebase Console üzerinde **3 ayrı proje** oluşturun (`dev`, `staging`, `prod`) ve ID'lerini [firebase/.firebaserc](firebase/.firebaserc) içine yazın.
2. Her ortam için Firebase Console'dan indirdiğiniz dosyaları yerleştirin:
   - `apps/mobile/firebase/dev/{GoogleService-Info.plist,google-services.json}` (`com.tulpar.mrf.dev`)
   - `apps/mobile/firebase/staging/{GoogleService-Info.plist,google-services.json}` (`com.tulpar.mrf.staging`)
   - `apps/mobile/firebase/prod/{GoogleService-Info.plist,google-services.json}` (`com.tulpar.mrf`)
3. Her projede Authentication sağlayıcılarını (Email/Password, Google, Apple, Anonymous), Firestore, Storage ve App Check'i aktifleştirin.
4. `.env` dosyasındaki `REVENUECAT_IOS_KEY`, `REVENUECAT_ANDROID_KEY`, `EAS_PROJECT_ID` ve Cloud Functions `REVENUECAT_WEBHOOK_SECRET` değerlerini tanımlayın.

---

## Yerel Geliştirme (Emulator Suite + Expo Dev Build)

```bash
# 1. Firebase Emulator Suite başlat (Auth:9099, Functions:5001, Firestore:8080, Storage:9199, UI:4000)
pnpm emulators

# 2. Demo & Admin kullanıcılarını ve entitlement verisini emulator'a yaz (demo@tulpar.dev / Password123!)
pnpm seed

# 3. Development Build üret ve cihaz/simülatörde çalıştır
APP_VARIANT=development pnpm --filter @tulpar-mrf/mobile exec npx expo prebuild --clean
pnpm ios    # veya pnpm android

# 4. Sonraki günlerde hızlı JS geliştirme (emulator açıkken ayrı terminalde çalıştırın)
pnpm dev    # expo start --dev-client
```

---

## Yeni Feature Üretimi (`pnpm feature:create`)

```bash
pnpm feature:create orders
```

Bu komut `apps/mobile/src/features/orders/` (`api/`, `hooks/`, `screens/`, `components/`, `schemas.ts`, `index.ts`) ve testini doğrudan `apps/mobile/test/features/orders/orders.test.tsx` konumunda oluşturur.

---

## Test ve Kalite Komutları

```bash
pnpm lint             # ESLint flat config + mimari import sınırları (0 warning)
pnpm lint:fix         # ESLint otomatik düzeltme
pnpm format           # Prettier tüm repo formatlama
pnpm format:check     # Prettier biçim kontrolü
pnpm typecheck        # shared build + mobile + functions + rules-tests
pnpm test             # packages/shared/test + apps/mobile/test
pnpm test:rules       # firebase/rules-tests/test (JDK 21+ gerekir)
pnpm test:functions   # firebase/functions/test (JDK 21+ gerekir)
pnpm e2e              # .maestro/ E2E akışları
pnpm ios / android    # Expo dev build yerel çalıştırma
pnpm build:dev        # EAS development build (build:staging / build:prod mevcuttur)
pnpm update:staging   # Staging OTA update (update:prod mevcuttur)
pnpm deploy:rules     # Firestore & Storage kurallarını Firebase'e dağıtır
pnpm deploy:functions # Cloud Functions dağıtır
```

---

## Yayınlama & App Store / Google Play Kontrol Listesi

- **EAS Build & OTA:** [Release Runbook](docs/runbooks/release.md) ve ADR kayıtlarına ([ADR 0001](docs/adr/0001-monorepo-and-feature-architecture.md), [ADR 0002](docs/adr/0002-firebase-security-rules-and-cloud-functions.md), [ADR 0003](docs/adr/0003-state-management-query-zustand-mmkv.md)) bakın.
- **Zorunlu Mağaza Gereksinimleri:**
  - **Hesap Silme:** Ayarlar ekranı → `deleteAccount` callable fonksiyonu ile tam Firestore + Auth temizliği.
  - **Sign in with Apple:** Google Sign-In yanında iOS'ta aktif (`ios.usesAppleSignIn: true`).
  - **Privacy Manifest & ATT:** `app.config.ts` içinde `ios.privacyManifests` tanımlı; Analytics rızası + ATT onayı verilmeden tracking başlatılmaz.
  - **Çevrimdışı & Sürüm Kontrolü:** `OfflineBanner`, Firestore kalıcı önbellek ve Remote Config `min_supported_version` zorunlu güncelleme ekranı hazırdır.

---

## 🚀 CLI Kullanımı ve Sürümleme (Roadmap)

Bu şablon doğrudan klonlanabileceği gibi **`create-tulpar` CLI** üzerinden tekli proje veya full-stack kombinasyon (Backend + Web + Mobil) olarak da başlatılabilir:

```bash
npx create-tulpar my-app --template tulpar-mrf
```

- **Mevcut Durum:** CLI şu aşamada doğrudan `main` dalının en güncel halini çeker.
- **Planlanan Geliştirme (Tag Bazlı Sürümleme):** İleriki geliştirme aşamasında tüm `tulpar-*` repolarında Git tag/release bazlı sürümleme (`v1.0.0` vb.) devreye alınacak; CLI üzerinden belirli bir sürüm etiketine sabitleme desteği eklenecektir.

---

## 📄 Lisans

Bu proje [MIT Lisansı](LICENSE) altında lisanslanmıştır. Ticari veya kişisel tüm projelerinizde serbestçe kullanabilir, değiştirebilir ve dağıtabilirsiniz.
