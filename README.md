# Döngü · Sıfır Atık ve İklim Uygulaması

[Yayındaki site](https://dongu-sifir-atik-mcb-31.tangyflag32.chatgpt.site) · Sürüm 6 · Git kaydı `ebd157129e345a28390b641528523627c97325d1`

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
