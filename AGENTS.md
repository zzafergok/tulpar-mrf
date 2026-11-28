# AGENTS.md — TULPAR-MRF (React Native + Expo + Firebase) Mimari & Üretim Kuralları

> **Değişmez Test Konumu Kuralı:** Tüm test dosyaları yalnızca ilgili çalışma alanının `test/` klasöründe tutulur (`apps/mobile/test/`, `packages/shared/test/`, `firebase/functions/test/`, `firebase/rules-tests/test/`). `src/` veya feature klasörleri içinde `__tests__/` klasörü ya da `.test.*` / `.spec.*` dosyası oluşturulamaz.

Bu doküman; `tulpar-mrf` monorepo şablonunda çalışan AI ajanları ve geliştiriciler için mimari sınırları, Expo / React Native standartlarını, Firebase güvenlik ilkelerini, test disiplinini ve store/production yayın kurallarını belirler.

---

## 1. Katı Mimari Sınırlar & Yapının Korunması (ESLint ile Denetlenir)

1. **`apps/mobile/app/` Sadece İnce Route Dosyaları İçerir:**
   - Her route dosyası `src/features/<feature>/screens/` altındaki ekranı re-export eder (`1–3` satır).
   - Route dosyalarında veri çekme, form mantığı, Firebase çağrısı veya business logic yazılamaz.
2. **Firestore / Storage Erişimi Yalnızca Repository Katmanındadır:**
   - Bileşenler, ekranlar ve hook'lar `@react-native-firebase/firestore` veya `@/core/firebase/firestore` import edemez (`eslint.config.mjs` `no-restricted-imports` hatası verir).
   - Veritabanı erişimi sadece `apps/mobile/src/features/<feature>/api/*.repository.ts` ve `apps/mobile/src/core/firebase/` içinde tanımlanır.
3. **Feature İzolasyonu (Barrel Export Zorunluluğu):**
   - Feature'lar birbirlerinin iç dosyalarını (`api/`, `hooks/`, `components/`, `schemas.ts`) import edemez; dışarıya yalnızca `src/features/<feature>/index.ts` üzerinden açılır.
   - `src/core/` altyapı içindir (iş mantığı barındırmaz); `src/components/` feature-bağımsız UI kit'tir.
4. **Durum Yönetimi Ayrımı (Server vs Client vs Storage):**
   - **TanStack Query (`useFirestoreQuery`):** Tüm sunucu verileri, realtime Firestore listener'ları ve Remote Config/RevenueCat sorguları Query cache'inde yaşar; MMKV persister ile çevrimdışı desteklenir.
   - **Zustand (`auth.store.ts`, `Toast.tsx`):** Sadece client/UI/session durumu içindir; Firestore dokümanları Zustand'a kopyalanmaz.
   - **Depolama Ayrımı:** Hassas olmayan ayarlar ve önbellek `react-native-mmkv` içinde; token, gizli anahtar ve hassas kimlik verileri ise mutlaka `expo-secure-store` (Keychain / Keystore) içinde tutulur.
5. **Tek Kaynak Şemalar (`packages/shared`):**
   - Koleksiyon path sabitleri ve Zod şemaları `@tulpar-mrf/shared` (`@shared`) içinde tanımlanır; mobil uygulama, Cloud Functions ve Rules testleri aynı şemaları kullanır.
6. **Security Rules = Backend:**
   - `firebase/firestore.rules` ve `firebase/storage.rules` varsayılan olarak her şeyi reddeder (`allow read, write: if false`).
   - Kullanıcı rolleri Firestore dokümanında değil, **Firebase Auth custom claims** üzerinde tutulur ve yalnızca `setRole` callable fonksiyonu ile değiştirilir.
   - Hesap oluşturma/silme, rol atama, push gönderimi ve abonelik entitlement yazımı yalnızca Cloud Functions (`europe-west1`) tarafından yapılır; client doğrudan entitlement yazamaz.

---

## 2. Dosya Boyutu, Bölme ve Test Klasörü Kuralları (Zorunlu)

- **Maksimum 250 Satır Kuralı:** Üretilen dosyalar dışında `src/` altındaki hiçbir `.ts` / `.tsx` dosyası **250 satırı geçemez**. 200 satıra yaklaşan ekran veya servisler mantıksal alt modüllere (`components/`, `hooks/`, `api/`) ayrılır.
- **Test Klasörü Kuralı:**
  - Mobil birim/bileşen testleri: `apps/mobile/test/core/`, `apps/mobile/test/features/<feature>/`
  - Ortak şema testleri: `packages/shared/test/`
  - Cloud Functions testleri: `firebase/functions/test/`
  - Security Rules testleri: `firebase/rules-tests/test/`
  - E2E akışları: `.maestro/`
- **Yeni Feature Üretimi:** Elle dosya kopyalamak yerine `pnpm feature:create <feature-name>` komutu kullanılmalıdır; üretici kaynak kodunu `apps/mobile/src/features/<name>/` ve testini otomatik olarak `apps/mobile/test/features/<name>/` altına oluşturur.
- **Barrel Dosyaları:** Her feature kökünde kontrollü dışa aktarım sağlayan `index.ts` bulunmalıdır.

---

## 3. React Native & Expo Mühendislik Standartları

### A. Expo Dev Build, Prebuild & Native Modüller

- **Expo Go Kullanılmaz:** Proje `@react-native-firebase/*`, `@notifee/react-native`, `react-native-mmkv`, `react-native-unistyles` ve `react-native-purchases` içerdiğinden yalnızca **Expo Prebuild + Development Build** (`expo-dev-client`) ile çalışır.
- **3 Ayrı Ortam (`APP_VARIANT`):** `development` (`com.tulpar.mrf.dev`), `staging` (`com.tulpar.mrf.staging`) ve `production` (`com.tulpar.mrf`) tamamen ayrı Firebase projelerine (`apps/mobile/firebase/{dev,staging,prod}/`) bağlanır. Dev ortamından prod verisine asla erişilemez.
- **Babel & Metro Disiplini:**
  - `apps/mobile/babel.config.js` içinde `react-native-unistyles/plugin` ve son sırada `react-native-worklets/plugin` korunmalıdır.
  - `apps/mobile/metro.config.js` pnpm monorepo symlink ve `nodeModulesPaths` çözümlemesini bozmamalıdır.
- **New Architecture & Hermes:** React Native 0.88+ New Architecture varsayılan aktiftir; eklenecek her third-party kütüphanenin New Architecture/TurboModule veya Nitro uyumluluğu doğrulanmalıdır.

### B. OTA Güncellemeler (`expo-updates`) & Force Update

- **`runtimeVersion: { policy: 'fingerprint' }`:** Native kodu değişen güncellemelerin eski binary'lere OTA ile inmesini engellemek için fingerprint politikası değiştirilemez.
- **Güvenli OTA Sarmalayıcısı:** `src/core/app-state/ota-updates.ts` (`Updates.isEnabled` guard'ı ile) dev build'lerde çökme olmadan diagnostics ve güncelleme kontrolü sağlar.
- **Zorunlu Güncelleme:** Remote Config `min_supported_version` altındaki sürümler açılışta `app/force-update.tsx` ekranına yönlendirilir.

### C. Performans & Maliyet Kontrolü

- **Liste Render'ı:** Büyük veya büyüyebilir listelerde `ScrollView` / `FlatList` yerine `@shopify/flash-list` (`FlashList`) kullanılmalıdır.
- **Görsel Önbellekleme:** Ağ görselleri `expo-image` (`Image`) ile önbelleklenmelidir; yükleme öncesi görseller `expo-image-manipulator` ile yeniden boyutlandırılır (`src/core/firebase/storage.ts`).
- **Re-render Hijyeni:** Zustand store'larından her zaman atomic selector (`useAuthStore((s) => s.status)`) ile okuma yapılır.
- **Firestore Maliyet Koruması:** Realtime listener'lar ekran/hook unmount olduğunda mutlaka kapatılır; liste sorgularında her zaman `limit` ve cursor pagination uygulanır; canlı gerekmiyorsa `getDocs` tercih edilir.

### D. UI/UX, Tema & Erişilebilirlik (a11y)

- **Tasarım Tokenları (Hardcoded Değer Yasağı):** Bileşenlerde doğrudan hex renk veya keyfi px sayısı yazılamaz; Unistyles `theme.colors`, `theme.spacing`, `theme.radius`, `theme.typography` kullanılmalıdır.
- **Light / Dark Tema:** Sistem teması varsayılan olarak takip edilir; manuel seçim MMKV'da saklanır (`setThemePreference`).
- **Ekran İskeleti & Klavye:** Tüm ekranlar `Screen` (`SafeAreaView` + `KeyboardAvoidingView` + `keyboardShouldPersistTaps="handled"`) kullanır; yükleme (`LoadingState`), boş (`EmptyState`), hata (`ErrorState`) ve çevrimdışı (`OfflineBanner`) durumları eksiksiz ele alınır.
- **Erişilebilirlik (Minimum 44pt):** Tüm tıklanabilir bileşenler en az `44x44 pt` (`theme.minTouchTarget`) dokunma alanına, `accessibilityRole` ve anlamlı `accessibilityLabel` değerine sahip olmalıdır. Dynamic Type ölçeklenmesinde metinler kesilmemeli veya taşmamalıdır.
- **Çoklu Dil (`i18n`):** Kullanıcıya gösterilen tüm metinler `i18next` (`tr` varsayılan, `en` fallback) üzerinden okunur; `tr` ve `en` anahtar eşitliği `apps/mobile/test/core/i18n/i18n-parity.test.ts` ile otomatik test edilir. Firebase hata kodları `toErrorKey` üzerinden çevrilir.

### E. Güvenlik, Gizlilik & Store Gereksinimleri (App Store & Google Play)

- **Hesap Silme (App Store Zorunluluğu):** Kullanıcı Ayarlar ekranından onay diyaloğu ile `deleteAccount` callable fonksiyonunu çağırarak tüm Firestore verisini ve Auth kaydını kalıcı olarak silebilmelidir.
- **Sign in with Apple:** Başka sosyal giriş (`GoogleSignin`) bulunduğu için iOS'ta Apple girişi zorunludur ve `app.config.ts` içinde `usesAppleSignIn: true` aktiftir. Anonymous oturumların Google/Apple/E-posta ile `linkWithCredential` bağlantısı desteklenir.
- **App Check & Webhook Güvenliği:** Staging/production callable fonksiyonlarında `enforceAppCheck` aktiftir; RevenueCat webhook'u bearer secret + idempotent Firestore transaction kullanır.
- **Privacy Manifest, ATT & KVKK:** `app.config.ts` içindeki `ios.privacyManifests` güncel tutulur; Analytics & Crashlytics rıza (`analytics.setConsent`) ve iOS ATT izni (`requestTrackingPermissionsAsync`) olmadan veri toplamaz; Privacy Policy, Terms ve KVKK bağlantıları Ayarlar'da erişilebilirdir.
- **Push Token Yaşam Döngüsü:** FCM token `users/{uid}/devices/{token}` altında tutulur, `signOut` sırasında cihazdan silinir, geçersiz tokenlar `sendPush` fonksiyonunda otomatik temizlenir.

---

## 4. Zorunlu Doğrulama Akışı

Kod değişikliği veya refactoring sonrasında aşağıdaki kontroller **0 hata ve 0 uyarı** ile tamamlanmadan iş bitmiş sayılmaz:

```bash
pnpm lint          # ESLint flat config + mimari sınır kuralları (--max-warnings 0)
pnpm typecheck     # shared build + mobile + functions + rules-tests strict tsc
pnpm test          # shared Vitest + mobile Jest/RNTL (tüm test/ dosyaları)
pnpm test:rules    # Firestore & Storage Security Rules emulator testleri (JDK 21+)
pnpm test:functions # Cloud Functions emulator testleri (JDK 21+)
```
