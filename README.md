# Döngü · Sıfır Atık ve İklim Uygulaması

[Yayındaki site](https://dongu-sifir-atik-mcb-31.tangyflag32.chatgpt.site) · Sürüm 10 · Git kaydı `98bf5e140f272b4a49b322359124ef5026849d5d`

## Yerelde çalıştırma

1. ZIP dosyasını çıkar. Terminalde `package.json` dosyasının bulunduğu klasörü aç.
2. Node.js 20 veya daha yeni bir sürüm ve npm yüklüyse `npm start` çalıştır. Bağımlılık kurulumu ya da derleme gerekmez.
3. [Ana sayfayı](http://127.0.0.1:3000/), [Mutfağım](http://127.0.0.1:3000/#bireysel) veya [Kurumsal](http://127.0.0.1:3000/#kurumsal) bölümünü aç. Durdurmak için Ctrl+C kullan.

3000 portu doluysa `npm start -- 3001` çalıştır ve terminaldeki adresi aç.

## Kaynaklar

- `public/` tüm özgün HTML, CSS, JavaScript, görsel, yazı tipi ve lisans dosyalarını içerir. Orijinal statik projenin tek kaynak dizini `dist/` idi. İçeriği aynen korundu. Ayrı bir `src/` dizini yoktu.
- `public/index.html` giriş sayfasıdır. `app.js` arayüzü, `model.js` ilan ve ürün verilerini, `fridge.js` dolabı, `prices.js` fiyat takibini, `budget.js` bütçeyi yönetir.
- `package.json` ve `server.mjs` yerelde çalıştırmak için eklendi. Statik yayın için yalnızca `public/` içeriğini kullan. `.openai/hosting.json` yeni dizine uyarlanmış ve özgün site kimliği çıkarılmıştır.

## Veriler ve gizlilik

Uygulama harici API, ortam değişkeni, API anahtarı veya sunucu veritabanı kullanmaz. Fiyatlar uygulamaya gömülü bir arşivden gelir. `data/` altındaki JSON dosyaları inceleme amaçlıdır. Bu kopyaları değiştirmek uygulamayı etkilemez.

| Dosya | İçerik |
| --- | --- |
| `market-fiyatlari.json` | 12 ürün için tarih, mağaza ve TL fiyatı içeren 128 gözlem ve kaynak adresleri |
| `ornek-kayitlar.json` | 19 Aralık 2026 baz alınarak üretilen 12 örnek ilan, 7 mutfak ürünü ve başlangıç bütçesi. Uygulama ilk açıldığında kimlikleri ve tarihleri yeniden üretir. |
| `ornek-butceler.json` | Kasım ve Aralık 2026 için 43 örnek gider. Satırlardaki `cost` kuruş, plan tutarları ve bekleyen giderler TL cinsindendir. |

Kendi kayıtların yalnızca siteyi kullandığın tarayıcı profilinde `localStorage` içindeki `dongu-cop31-v1` anahtarında tutulur. Bu arşiv kişisel verileri içermez. Yerel adresin kayıtları yayımdaki siteden ayrıdır.

Kişisel kayıtlarını ayrıca yedeklemek için kullandığın tarayıcıda yayımdaki siteyi aç. Chrome veya Edge'de F12 → Application (Uygulama) → Local Storage (Yerel depolama) altında site adresini seç. Varsa `dongu-cop31-v1` satırının **değerini** kopyalayıp `kayitlarim.json` adıyla UTF-8 kaydet. Bu dosyayı paylaşılacak proje klasörünün dışında tut.

## Mobil uygulama (Android / iOS · Capacitor)

`public/` dizini **Capacitor 9** ile yerel **Android** (`android/`) ve **iOS** (`ios/`) projelerine sarılmıştır (`appId: tr.dongu.app`, `appName: Döngü`). Uygulama simgeleri ve açılış ekranları `resources/` kaynağından üretilmiştir.

### Web değişikliklerini mobil projelere aktarma

```bash
npm install
npm run cap:sync
```

### Android derleme (Windows / macOS / Linux)

1. **Android Studio** kur (JDK 21 birlikte gelir).
2. `npm run cap:open:android` komutuyla `android/` klasörünü aç.
3. Gradle senkronizasyonu tamamlandıktan sonra **Run** ile emülatörde/telefonda çalıştır veya **Build → Build App Bundle(s) / APK(s)** ile APK üret.

### iOS derleme (macOS gerekir)

1. macOS üzerinde **Xcode** kur.
2. Windows'ta Developer Mode kapalıysa Swift Package Manager (SPM) sembolik bağlantıları oluşturulamadığı için macOS'ta `npm install && npx cap sync ios` çalıştır.
3. `npm run cap:open:ios` ile Xcode'da açıp cihazda veya simülatörde derle.

*(Not: Rapor indirme düğmeleri web'de `<a download>` + Blob kullanır. Mobil WebView'de yerel dosya kaydetme/paylaşma gerekiyorsa ileride `@capacitor/filesystem` ve `@capacitor/share` eklenebilir.)*
